"""Internal catalog-only photo ranking for the Vercel try-on route."""

import hmac
import json
import logging
import os
import re
import time
from functools import lru_cache
from http.server import BaseHTTPRequestHandler
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path


MAX_BODY_BYTES = 16_384
MAX_TIMESTAMP_SKEW = 60
SCORER_PATH = Path(__file__).resolve().parents[1] / 'scripts' / 'review-try-on-photos.py'
MODEL_DIRECTORY = SCORER_PATH.parent / 'try-on-models'


@lru_cache(maxsize=1)
def load_scorer():
    spec = spec_from_file_location('mlameh_catalog_photo_scorer', SCORER_PATH)
    if spec is None or spec.loader is None:
        raise ImportError('Catalog photo scorer is unavailable')
    scorer = module_from_spec(spec)
    spec.loader.exec_module(scorer)
    return scorer


def valid_request(payload, scorer):
    if not isinstance(payload, dict) or set(payload) != {'category', 'length', 'sleeves', 'candidates'}:
        return False
    category, length, sleeves = (payload[key] for key in ('category', 'length', 'sleeves'))
    candidates = payload['candidates']
    return (
        all(isinstance(value, str) for value in (category, length, sleeves))
        and (category in scorer.SUPPORTED or category == 'accessories')
        and length in {'short', 'long', 'regular'}
        and sleeves in {'none', 'short', 'regular'}
        and isinstance(candidates, list)
        and len(candidates) <= scorer.MAX_CANDIDATES
        and all(isinstance(candidate, dict) and set(candidate) == {'url'}
                and scorer.trusted_image_url(candidate['url']) for candidate in candidates)
    )


class handler(BaseHTTPRequestHandler):
    def send_json(self, status, payload, *, allow=None):
        response = json.dumps(payload, separators=(',', ':')).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(response)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        if allow:
            self.send_header('Allow', allow)
        self.end_headers()
        self.wfile.write(response)

    def do_GET(self):
        self.send_json(405, {'error': 'Method not allowed'}, allow='POST')

    def do_POST(self):
        secret = os.environ.get('FASHN_API_KEY', '').strip()
        if not secret:
            self.send_json(503, {'error': 'Catalog photo review unavailable'})
            return

        timestamp = self.headers.get('X-Try-On-Timestamp', '')
        signature = self.headers.get('X-Try-On-Signature', '')
        if (not re.fullmatch(r'[0-9]{1,12}', timestamp)
                or abs(int(time.time()) - int(timestamp)) > MAX_TIMESTAMP_SKEW
                or not re.fullmatch(r'[0-9a-f]{64}', signature)):
            self.send_json(401, {'error': 'Invalid catalog review signature'})
            return

        content_type = self.headers.get('Content-Type', '').split(';', 1)[0].strip().lower()
        if content_type != 'application/json':
            self.send_json(415, {'error': 'Expected application/json'})
            return
        length = self.headers.get('Content-Length', '')
        if not re.fullmatch(r'[0-9]{1,12}', length) or int(length) == 0:
            self.send_json(400, {'error': 'Invalid request length'})
            return
        size = int(length)
        if size > MAX_BODY_BYTES:
            self.send_json(413, {'error': 'Catalog review request is too large'})
            return

        body = self.rfile.read(size)
        if len(body) != size:
            self.send_json(400, {'error': 'Invalid request length'})
            return
        signed = timestamp.encode('ascii') + b'\n' + body
        expected = hmac.new(secret.encode('utf-8'), signed, 'sha256').hexdigest()
        if not hmac.compare_digest(signature, expected):
            self.send_json(401, {'error': 'Invalid catalog review signature'})
            return

        try:
            payload = json.loads(body.decode('utf-8'))
        except (UnicodeDecodeError, json.JSONDecodeError, RecursionError):
            self.send_json(400, {'error': 'Invalid catalog review JSON'})
            return

        try:
            scorer = load_scorer()
            if not valid_request(payload, scorer):
                self.send_json(400, {'error': 'Invalid catalog review request'})
                return
            result = scorer.review(payload, model_cache=MODEL_DIRECTORY)
        except Exception:
            logging.exception('Catalog photo review failed')
            self.send_json(503, {'error': 'Catalog photo review unavailable'})
            return
        self.send_json(200, result)
