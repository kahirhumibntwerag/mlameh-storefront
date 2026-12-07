"""Rank exact-color catalog photos locally with the Google MediaPipe pose landmarker.

Read one JSON request from stdin and write the two ranked URL lists to stdout.
Install MediaPipe and Pillow for the Python interpreter running this script.
"""

import hashlib
import io
import json
import math
import os
import re
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from contextlib import ExitStack
from pathlib import Path
from urllib.parse import unquote, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener

import numpy as np
from PIL import Image, ImageOps


MODEL_NAME = 'pose_landmarker_lite.task'
MODEL_URL = ('https://storage.googleapis.com/mediapipe-models/pose_landmarker/'
             f'pose_landmarker_lite/float16/1/{MODEL_NAME}')
MODEL_DIGEST = '59929e1d1ee95287735ddd833b19cf4ac46d29bc7afddbbf6753c459690d574a'
SEGMENTER_NAME = 'selfie_multiclass_256x256.tflite'
SEGMENTER_URL = ('https://storage.googleapis.com/mediapipe-models/image_segmenter/'
                 f'selfie_multiclass_256x256/float32/1/{SEGMENTER_NAME}')
SEGMENTER_DIGEST = 'c6748b1253a99067ef71f7e26ca71096cd449baefa8f101900ea23016507e0e0'
CLOTHES_LABEL = 4
SHOPIFY_PATH = '/s/files/1/0625/8996/0280/files/'
MAX_CANDIDATES = 12
MAX_PIXELS = 24_000_000
TOPS = {'tops', 'shirts', 'blouses', 'jackets', 'blazers', 'cardigans', 'vests'}
WHOLE_BODY = {'dresses', 'abayas', 'kimonos'}
BOTTOMS = {'pants', 'skirts'}
SUPPORTED = TOPS | WHOLE_BODY | BOTTOMS | {'coats'}
SHOULDERS, ELBOWS, WRISTS, HIPS, KNEES, ANKLES = (
    (11, 12), (13, 14), (15, 16), (23, 24), (25, 26), (27, 28)
)


class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def download(url, limit, timeout):
    request = Request(url, headers={'User-Agent': 'MlamehCatalogPhotoReview/1.0'})
    with build_opener(NoRedirect()).open(request, timeout=timeout) as response:
        size = response.headers.get('Content-Length')
        if size and int(size) > limit:
            raise ValueError('Remote file is too large')
        payload = response.read(limit + 1)
    if not payload or len(payload) > limit:
        raise ValueError('Unexpected remote file size')
    return payload


def model_bytes(name, url, size, digest, cache_dir=None):
    scripts = Path(__file__).parent
    bundled = scripts / 'try-on-models'
    model_path = (cache_dir or (bundled if bundled.is_dir() else scripts / '.models')) / name
    if model_path.is_file() and model_path.stat().st_size == size:
        data = model_path.read_bytes()
        if hashlib.sha256(data).hexdigest() == digest:
            return data
    if cache_dir is not None or model_path.parent == bundled:
        raise ValueError(f'Bundled model failed verification: {name}')
    data = download(url, size, 10)
    if len(data) != size or hashlib.sha256(data).hexdigest() != digest:
        raise ValueError('Unexpected MediaPipe model checksum')
    model_path.parent.mkdir(exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=model_path.parent, delete=False) as cache_file:
        cache_file.write(data)
    temporary = Path(cache_file.name)
    try:
        temporary.replace(model_path)
    finally:
        temporary.unlink(missing_ok=True)
    return data


def trusted_image_url(url):
    if not isinstance(url, str) or len(url) > 1024 or any(ord(char) < 33 for char in url):
        return False
    try:
        parsed = urlsplit(url)
    except ValueError:
        return False
    if parsed.scheme != 'https' or parsed.netloc != 'cdn.shopify.com' or parsed.fragment:
        return False
    if not parsed.path.startswith(SHOPIFY_PATH):
        return False
    filename = unquote(parsed.path[len(SHOPIFY_PATH):])
    return re.fullmatch(r'[^/\\\x00-\x1f]+\.(?:jpe?g|png|webp)', filename, re.I) is not None


def read_image(url):
    try:
        with Image.open(io.BytesIO(download(url, 4_000_000, 4))) as decoded:
            if decoded.width * decoded.height > MAX_PIXELS or min(decoded.size) < 160:
                return None
            image = ImageOps.exif_transpose(decoded).convert('RGB')
            image.thumbnail((960, 960))
            return image
    except (OSError, ValueError, Image.DecompressionBombError):
        return None


def point_quality(point):
    scores = (point.visibility, point.presence)
    return min(score if score is not None and math.isfinite(score) else 0 for score in scores)


def visible(point, confidence=0.46):
    return point_quality(point) >= confidence and 0.035 <= point.x <= 0.965 and 0.025 <= point.y <= 0.965


def mean_y(points, indices):
    return sum(points[index].y for index in indices) / len(indices)


def arm_overlap_penalty(points, shoulder_y, torso_height):
    # A bent arm projected across the chest or waist can hide the garment front.
    shoulder_center = (points[11].x + points[12].x) / 2
    hip_center = (points[23].x + points[24].x) / 2
    center_half_width = abs(points[11].x - points[12].x) * 0.28

    def in_garment_center(x, y):
        relative_y = (y - shoulder_y) / torso_height
        center_x = shoulder_center + relative_y * (hip_center - shoulder_center)
        return 0.23 <= relative_y <= 1.02 and abs(x - center_x) < center_half_width

    blocked = 0
    for elbow, wrist in zip(ELBOWS, WRISTS):
        elbow, wrist = points[elbow], points[wrist]
        if not (visible(elbow) and visible(wrist)):
            continue
        for fraction in (0, 0.25, 0.5, 0.75, 1):
            x = elbow.x + fraction * (wrist.x - elbow.x)
            y = elbow.y + fraction * (wrist.y - elbow.y)
            blocked += in_garment_center(x, y)
    return blocked * 0.065


def clothing_near_hem(mask, points):
    width = mask.shape[1]
    hips = [points[index].x for index in HIPS]
    knees = [points[index].x for index in KNEES]
    center = sum(knees) / len(knees)
    half_width = max(0.12, abs(hips[0] - hips[1]))
    left = max(0, int((center - half_width) * width))
    right = min(width, math.ceil((center + half_width) * width))
    return (mask[:, left:right] == CLOTHES_LABEL).mean(axis=1) if left < right else np.array([])


def hem_edge_penalty(clothing):
    # This mask labels all clothing together, including garments under the item.
    height = len(clothing)
    if not height:
        return 0
    band = max(2, height // 70)
    coverage = min(clothing[-band:].mean(), clothing[-3 * band:-band].mean())
    return coverage * 0.55 if coverage >= 0.32 else 0


def covered_hem_visible(clothing, points):
    rows = np.flatnonzero(clothing >= 0.35)
    if not len(rows):
        return False
    last_row = rows[-1] / len(clothing)
    ankle_y = mean_y(points, ANKLES)
    return ankle_y - 0.12 <= last_row <= min(ankle_y + 0.12, 0.975)


def pose_score(points, aspect, category, length, sleeves='regular'):
    if len(points) < 29:
        return None
    is_top = category in TOPS
    is_bottom = category in BOTTOMS
    long_hem = (length == 'long' and not is_top) or (
        length != 'short' and (category in WHOLE_BODY or is_bottom)
    )
    knee_hem = not long_hem and (is_bottom or category in WHOLE_BODY or
                                (category == 'coats' and length != 'short') or (is_top and length == 'long'))
    required = HIPS if is_bottom else SHOULDERS + HIPS
    if not is_bottom and category != 'vests' and sleeves != 'none':
        required += ELBOWS
        if sleeves != 'short':
            required += WRISTS
    if knee_hem or long_hem:
        required += KNEES
    if long_hem:
        required += ANKLES
    covered_joints = KNEES + ANKLES if category in WHOLE_BODY and long_hem else ()
    if not all(visible(points[index], 0.32 if index in covered_joints else 0.46) for index in required):
        return None

    shoulder_y = mean_y(points, SHOULDERS)
    hip_y = mean_y(points, HIPS)
    knee_y = mean_y(points, KNEES)
    ankle_y = mean_y(points, ANKLES)
    torso = hip_y - shoulder_y
    # Keep lower-body crops that omit the face or torso. For upper garments, avoid strong profiles.
    if not is_bottom:
        shoulder_width = abs(points[11].x - points[12].x) * aspect
        if torso < 0.08 or shoulder_width < 0.38 * torso:
            return None
        if shoulder_y > 0.56 * torso + 0.05 and not any(visible(points[i], 0.46) for i in (0, 2, 5)):
            return None
    thigh = knee_y - hip_y
    if (knee_hem or long_hem) and thigh < 0.08:
        return None
    if long_hem and ankle_y - knee_y < 0.07:
        return None
    if long_hem:
        hem = ankle_y + 0.09 * (ankle_y - knee_y)
    elif knee_hem:
        hem = knee_y + 0.13 * thigh
    else:
        hem = hip_y + (0.08 if length == 'short' else 0.2) * torso
    if hem > 0.97:
        return None
    confidence = sum(point_quality(points[index]) for index in required) / len(required)
    coverage = hem - (hip_y if is_bottom else shoulder_y)
    horizontal_padding = min(min(points[index].x, 1 - points[index].x) for index in required)
    overlap = 0 if is_bottom else arm_overlap_penalty(points, shoulder_y, torso)
    if overlap >= 0.39:
        return None
    return 2 * confidence + min(coverage, 0.8) + min(horizontal_padding, 0.15) - overlap


def isolated_garment_score(image):
    # Only use a body-free candidate when the object has a clean studio border on all sides.
    preview = image.copy()
    preview.thumbnail((128, 128))
    pixels = np.asarray(preview, dtype=np.int16)
    image_height, image_width = pixels.shape[:2]
    margin = max(3, min(image_height, image_width) // 25)
    border = np.concatenate((pixels[:margin].reshape(-1, 3), pixels[-margin:].reshape(-1, 3),
                             pixels[:, :margin].reshape(-1, 3), pixels[:, -margin:].reshape(-1, 3)))
    background = np.median(border, axis=0)
    if background.min() < 204 or background.max() - background.min() > 19:
        return None
    if (np.max(np.abs(border - background), axis=1) < 19).mean() < 0.993:
        return None
    mask = np.max(np.abs(pixels - background), axis=2) > 33
    y, x = np.where(mask)
    if not 0.12 <= mask.mean() <= 0.62 or not len(x):
        return None
    x0, x1 = np.percentile(x, [0.4, 99.6])
    y0, y1 = np.percentile(y, [0.4, 99.6])
    if (min(x0, y0, image_width - 1 - x1, image_height - 1 - y1) < margin
            or x1 - x0 < 0.25 * image_width or y1 - y0 < 0.43 * image_height):
        return None
    return mask.mean() + (y1 - y0) / image_height


def review(request, *, model_cache=None):
    ranked = {'modeled': [], 'garmentOnly': []}
    category = request.get('category')
    length = request.get('length', 'regular')
    sleeves = request.get('sleeves', 'regular')
    if (category not in SUPPORTED or length not in {'short', 'long', 'regular'}
            or sleeves not in {'none', 'short', 'regular'}):
        return ranked
    candidates = request.get('candidates', [])
    urls = list(dict.fromkeys(candidate['url'] for candidate in candidates[:MAX_CANDIDATES]
                              if isinstance(candidate, dict) and trusted_image_url(candidate.get('url'))))
    if not urls:
        return ranked

    os.environ.setdefault('TF_CPP_MIN_LOG_LEVEL', '2')
    import mediapipe as mp
    from mediapipe.tasks.python import BaseOptions, vision

    pose_model = model_bytes(MODEL_NAME, MODEL_URL, 5_777_746, MODEL_DIGEST, model_cache)
    options = vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_buffer=pose_model),
                                            num_poses=2, min_pose_detection_confidence=0.5,
                                            min_pose_presence_confidence=0.45)
    check_hem = length != 'short' and category in WHOLE_BODY | BOTTOMS | {'coats'}
    with ExitStack() as stack:
        pool = stack.enter_context(ThreadPoolExecutor(max_workers=4))
        scorer = stack.enter_context(vision.PoseLandmarker.create_from_options(options))
        segmenter = None
        for url, image in zip(urls, pool.map(read_image, urls)):
            if image is None:
                continue
            frame = mp.Image(image_format=mp.ImageFormat.SRGB, data=np.asarray(image))
            poses = scorer.detect(frame).pose_landmarks
            if len(poses) == 1:
                score = pose_score(poses[0], image.width / image.height, category, length, sleeves)
                if score is not None:
                    needs_hem_evidence = category in WHOLE_BODY and length != 'short' and any(
                        not visible(poses[0][index]) for index in KNEES + ANKLES)
                    has_hem_evidence = False
                    if check_hem and segmenter is None:
                        try:
                            model = model_bytes(SEGMENTER_NAME, SEGMENTER_URL, 16_371_837, SEGMENTER_DIGEST, model_cache)
                            settings = vision.ImageSegmenterOptions(base_options=BaseOptions(model_asset_buffer=model),
                                                                    output_category_mask=True,
                                                                    output_confidence_masks=False)
                            segmenter = stack.enter_context(vision.ImageSegmenter.create_from_options(settings))
                        except (OSError, RuntimeError, ValueError) as error:
                            print(f'Clothing-edge check unavailable: {error}', file=sys.stderr)
                            check_hem = False
                    if segmenter is not None:
                        try:
                            category_mask = segmenter.segment(frame).category_mask
                            if category_mask is not None:
                                clothing = clothing_near_hem(category_mask.numpy_view(), poses[0])
                                edge = hem_edge_penalty(clothing)
                                if edge >= 0.40 and category in WHOLE_BODY | BOTTOMS:
                                    continue
                                has_hem_evidence = covered_hem_visible(clothing, poses[0])
                                score -= edge
                        except (RuntimeError, ValueError) as error:
                            print(f'Clothing-edge check unavailable: {error}', file=sys.stderr)
                            check_hem = False
                            segmenter = None
                    if not needs_hem_evidence or has_hem_evidence:
                        ranked['modeled'].append((score, url))
            elif not poses:
                score = isolated_garment_score(image)
                if score is not None:
                    ranked['garmentOnly'].append((score, url))
    return {role: [url for _, url in sorted(photos, key=lambda photo: photo[0], reverse=True)]
            for role, photos in ranked.items()}


if __name__ == '__main__':
    try:
        request = json.loads(sys.stdin.read(48_000))
        print(json.dumps(review(request)))
    except (ImportError, OSError, TypeError, ValueError, AttributeError) as error:
        print(f'Catalog photo review failed: {error}', file=sys.stderr)
        sys.exit(1)
