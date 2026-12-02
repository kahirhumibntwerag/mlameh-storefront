"""
Build the bespoke `Mlameh Geometric` OpenType/WOFF font family directly from the
measured architectural DNA of the official MLAMEH logo (`M L Λ M ≡ H`):
  - Cap height: 700 UPM (out of 1000 UPM)
  - Signature uppercase glyphs:
      * A  : Crossbar-less geometric lambda (Λ) with flat-cut apex
      * E  : Stemless three-bar (≡) with equal horizontal bars and spacing
      * M  : Monumental wide M (1.41x cap height) with deep center V to baseline
      * L  : Sleek architectural rectangular L
      * H  : Geometric H with crossbar aligned to E's middle bar
  - Circular bowls echoing the geometric circular loops of the Arabic `ملامح` logo
  - 3 optical weights: Light (300), Regular (400), Medium (500 = exact 1:1 logo stroke ratio)
"""

from __future__ import annotations

import math
import os
from pathlib import Path
from typing import List, Tuple

from fontTools.fontBuilder import FontBuilder
from fontTools.pens.t2CharStringPen import T2CharStringPen
from fontTools.ttLib import TTFont

UPM = 1000
ASCENDER = 820
DESCENDER = -180
CAP = 700
XHEIGHT = 485
OV = 14        # Round overshoot for caps
OV_LC = 11     # Round overshoot for lowercase
KAPPA = 0.5522847498

OUT_DIR = Path(r"C:\Users\mhesh\.gemini\antigravity\scratch\mlameh-bershka\public\fonts")
SPECIMEN_DIR = Path(r"C:\Users\mhesh\.gemini\antigravity\brain\e0b8c7c4-e3b4-4785-9d38-f3385fb05c77\scratch")


def pt(x: float, y: float) -> Tuple[int, int]:
    return (int(round(x)), int(round(y)))


def draw_poly(pen: T2CharStringPen, pts: List[Tuple[float, float]]) -> None:
    """Draw a closed polygon. Caller ensures winding order (CCW outer, CW inner)."""
    p0 = pt(*pts[0])
    pen.moveTo(p0)
    for x, y in pts[1:]:
        p = pt(x, y)
        if p != p0:
            pen.lineTo(p)
            p0 = p
    pen.closePath()


def draw_rect(pen: T2CharStringPen, x0: float, y0: float, x1: float, y1: float, ccw: bool = True) -> None:
    if ccw:
        draw_poly(pen, [(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
    else:
        draw_poly(pen, [(x0, y0), (x0, y1), (x1, y1), (x1, y0)])


def draw_ellipse(pen: T2CharStringPen, cx: float, cy: float, rx: float, ry: float, ccw: bool = True) -> None:
    kx = rx * KAPPA
    ky = ry * KAPPA
    if ccw:
        pen.moveTo(pt(cx + rx, cy))
        pen.curveTo(pt(cx + rx, cy + ky), pt(cx + kx, cy + ry), pt(cx, cy + ry))
        pen.curveTo(pt(cx - kx, cy + ry), pt(cx - rx, cy + ky), pt(cx - rx, cy))
        pen.curveTo(pt(cx - rx, cy - ky), pt(cx - kx, cy - ry), pt(cx, cy - ry))
        pen.curveTo(pt(cx + kx, cy - ry), pt(cx + rx, cy - ky), pt(cx + rx, cy))
        pen.closePath()
    else:
        pen.moveTo(pt(cx + rx, cy))
        pen.curveTo(pt(cx + rx, cy - ky), pt(cx + kx, cy - ry), pt(cx, cy - ry))
        pen.curveTo(pt(cx - kx, cy - ry), pt(cx - rx, cy - ky), pt(cx - rx, cy))
        pen.curveTo(pt(cx - rx, cy + ky), pt(cx - kx, cy + ry), pt(cx, cy + ry))
        pen.curveTo(pt(cx + kx, cy + ry), pt(cx + rx, cy + ky), pt(cx + rx, cy))
        pen.closePath()


def arc_cubic_segment(cx: float, cy: float, rx: float, ry: float, a0: float, a1: float):
    """Return (c1, c2, end) for an elliptical arc from angle a0 to a1 (radians)."""
    da = a1 - a0
    alpha = (4.0 / 3.0) * math.tan(da / 4.0)
    x0 = cx + rx * math.cos(a0)
    y0 = cy + ry * math.sin(a0)
    x1 = cx + rx * math.cos(a1)
    y1 = cy + ry * math.sin(a1)
    tx0 = -rx * math.sin(a0)
    ty0 = ry * math.cos(a0)
    tx1 = -rx * math.sin(a1)
    ty1 = ry * math.cos(a1)
    c1 = (x0 + alpha * tx0, y0 + alpha * ty0)
    c2 = (x1 - alpha * tx1, y1 - alpha * ty1)
    return c1, c2, (x1, y1)


def emit_arc(pen: T2CharStringPen, cx: float, cy: float, rx: float, ry: float, a0: float, a1: float, steps: int = 0) -> None:
    """Emit cubic curves along an elliptical arc from a0 to a1 (current point already at a0)."""
    da = a1 - a0
    if steps <= 0:
        steps = max(1, int(math.ceil(abs(da) / (math.pi / 2.0 + 1e-6))))
    for i in range(steps):
        t0 = a0 + da * (i / steps)
        t1 = a0 + da * ((i + 1) / steps)
        c1, c2, end = arc_cubic_segment(cx, cy, rx, ry, t0, t1)
        pen.curveTo(pt(*c1), pt(*c2), pt(*end))


def draw_open_ring(
    pen: T2CharStringPen,
    cx: float,
    cy: float,
    rx_out: float,
    ry_out: float,
    rx_in: float,
    ry_in: float,
    a_start: float,
    a_end: float,
) -> None:
    """Draw a CCW open ring (annular arc) from a_start to a_end (a_end > a_start)."""
    ox0 = cx + rx_out * math.cos(a_start)
    oy0 = cy + ry_out * math.sin(a_start)
    ix1 = cx + rx_in * math.cos(a_end)
    iy1 = cy + ry_in * math.sin(a_end)
    pen.moveTo(pt(ox0, oy0))
    emit_arc(pen, cx, cy, rx_out, ry_out, a_start, a_end)
    pen.lineTo(pt(ix1, iy1))
    emit_arc(pen, cx, cy, rx_in, ry_in, a_end, a_start)
    pen.closePath()


def draw_thick_segment(
    pen: T2CharStringPen,
    x0: float,
    y0: float,
    x1: float,
    y1: float,
    thickness: float,
) -> None:
    """Draw a clean CCW parallelogram clipped horizontally at y0 and y1 with exact perpendicular thickness."""
    dx = x1 - x0
    dy = y1 - y0
    length = math.hypot(dx, dy)
    if dy == 0:
        half = thickness / 2.0
        draw_rect(pen, min(x0, x1), y0 - half, max(x0, x1), y0 + half, ccw=True)
        return
    # Horizontal half-width for exact perpendicular thickness
    hw = (thickness * length) / (2.0 * abs(dy))
    if y1 > y0:
        draw_poly(pen, [
            (x0 - hw, y0),
            (x0 + hw, y0),
            (x1 + hw, y1),
            (x1 - hw, y1),
        ])
    else:
        draw_poly(pen, [
            (x1 - hw, y1),
            (x1 + hw, y1),
            (x0 + hw, y0),
            (x0 - hw, y0),
        ])


def draw_d_shape(
    pen: T2CharStringPen,
    x0: float,
    y0: float,
    x1: float,
    y1: float,
    s: float,
    hs: float,
    straight_frac: float = 0.42,
) -> None:
    """Draw a clean architectural D/bowl shape with flat left stem and semicircular right curve."""
    h = y1 - y0
    w = x1 - x0
    ry = h / 2.0
    cy = (y0 + y1) / 2.0
    rx = min(ry, w * (1.0 - straight_frac) + s * 0.15)
    cx = x1 - rx
    if cx < x0 + s:
        cx = x0 + s
        rx = x1 - cx

    # Outer CCW contour
    pen.moveTo(pt(x0, y0))
    pen.lineTo(pt(cx, y0))
    emit_arc(pen, cx, cy, rx, ry, -math.pi / 2.0, math.pi / 2.0, steps=2)
    pen.lineTo(pt(x0, y1))
    pen.closePath()

    # Inner CW counter
    irx = max(10.0, rx - s)
    iry = max(10.0, ry - hs)
    icx = x1 - s - irx
    if icx < x0 + s:
        icx = x0 + s
    pen.moveTo(pt(x0 + s, y0 + hs))
    pen.lineTo(pt(x0 + s, y1 - hs))
    pen.lineTo(pt(icx, y1 - hs))
    emit_arc(pen, icx, cy, irx, iry, math.pi / 2.0, -math.pi / 2.0, steps=2)
    pen.closePath()


def draw_s_glyph(
    pen: T2CharStringPen,
    x0: float,
    y0: float,
    w: float,
    h: float,
    s: float,
    hs: float,
    ov: float,
) -> None:
    """Draw a smooth monolinear geometric S via sampled spine offset + cubic spline fit."""
    # Construct clean architectural S spine from top-right to bottom-left
    # Upper loop slightly narrower than lower loop for optical balance
    y_bot = y0 - ov + hs / 2.0
    y_top = y0 + h + ov - hs / 2.0
    y_mid = y0 + h * 0.52

    r_top_y = (y_top - y_mid) / 2.0
    r_bot_y = (y_mid - y_bot) / 2.0

    # Horizontal centers & radii
    cx = x0 + w / 2.0
    r_top_x = (w - s) * 0.46
    r_bot_x = (w - s) * 0.50

    cy_top = y_mid + r_top_y
    cy_bot = y_mid - r_bot_y

    # Sample spine points from top-right opening -> around top CCW -> through inflection -> around bottom CW -> bottom-left opening
    spine: List[Tuple[float, float]] = []

    # Top arc: angle from +0.18*pi to +1.50*pi (CCW)
    n1 = 20
    a0_t, a1_t = 0.22 * math.pi, 1.50 * math.pi
    for i in range(n1 + 1):
        t = i / n1
        a = a0_t + (a1_t - a0_t) * t
        spine.append((cx + r_top_x * math.cos(a), cy_top + r_top_y * math.sin(a)))

    # Bottom arc: angle from +0.50*pi down to -0.78*pi (CW)
    n2 = 20
    a0_b, a1_b = 0.50 * math.pi, -0.78 * math.pi
    for i in range(1, n2 + 1):
        t = i / n2
        a = a0_b + (a1_b - a0_b) * t
        spine.append((cx + r_bot_x * math.cos(a), cy_bot + r_bot_y * math.sin(a)))

    # Compute smooth normals & offset left/right with slight optical horizontal adjustment
    left_pts = []
    right_pts = []
    m = len(spine)
    for i in range(m):
        p_prev = spine[max(0, i - 1)]
        p_next = spine[min(m - 1, i + 1)]
        tx = p_next[0] - p_prev[0]
        ty = p_next[1] - p_prev[1]
        ln = math.hypot(tx, ty) or 1.0
        tx /= ln
        ty /= ln
        # Normal (-ty, tx)
        nx, ny = -ty, tx
        # Elliptical stroke width (s along x, hs along y)
        half_w = 0.5 * math.hypot(s * nx, hs * ny)
        left_pts.append((spine[i][0] + nx * half_w, spine[i][1] + ny * half_w))
        right_pts.append((spine[i][0] - nx * half_w, spine[i][1] - ny * half_w))

    # Build closed CCW contour: right_pts forward + left_pts reversed (check signed area!)
    poly = right_pts + list(reversed(left_pts))
    area = sum(
        poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1]
        for i in range(len(poly))
    )
    if area < 0:
        poly.reverse()

    # Smooth polygon with Catmull-Rom -> cubic Bézier segments along each side, crisp lines at ends
    def emit_smooth_chain(points: List[Tuple[float, float]]) -> None:
        k = len(points)
        for i in range(k - 1):
            p0 = points[max(0, i - 1)]
            p1 = points[i]
            p2 = points[i + 1]
            p3 = points[min(k - 1, i + 2)]
            c1 = (p1[0] + (p2[0] - p0[0]) / 6.0, p1[1] + (p2[1] - p0[1]) / 6.0)
            c2 = (p2[0] - (p3[0] - p1[0]) / 6.0, p2[1] - (p3[1] - p1[1]) / 6.0)
            pen.curveTo(pt(*c1), pt(*c2), pt(*p2))

    # Determine which orientation gives CCW
    if area >= 0:
        side_a = right_pts
        side_b = list(reversed(left_pts))
    else:
        side_a = left_pts
        side_b = list(reversed(right_pts))

    # Downsample slightly for clean cubic segments
    side_a_s = side_a[::2] if side_a[-1] == side_a[::2][-1] else side_a[::2] + [side_a[-1]]
    side_b_s = side_b[::2] if side_b[-1] == side_b[::2][-1] else side_b[::2] + [side_b[-1]]

    pen.moveTo(pt(*side_a_s[0]))
    emit_smooth_chain(side_a_s)
    pen.lineTo(pt(*side_b_s[0]))
    emit_smooth_chain(side_b_s)
    pen.closePath()


def build_weight(
    style_name: str,
    weight_class: int,
    stroke: int,
    filename_stem: str,
) -> Tuple[Path, Path]:
    S = float(stroke)
    HS = round(S * 0.95)
    S_LC = round(S * 0.90)
    HS_LC = round(S_LC * 0.95)
    SB = 54  # Standard sidebearing

    # Helper to construct a glyph with T2CharStringPen
    charstrings = {}
    metrics = {}
    cmap = {}

    def add_glyph(name: str, advance: float, draw_fn, codepoints: List[int] | None = None):
        adv = int(round(advance))
        pen = T2CharStringPen(adv, None)
        if draw_fn is not None:
            draw_fn(pen)
        charstrings[name] = pen.getCharString()
        metrics[name] = (adv, 0)
        if codepoints:
            for cp in codepoints:
                cmap[cp] = name

    # .notdef (clean empty architectural rectangle frame)
    def g_notdef(pen):
        draw_rect(pen, 60, 0, 440, CAP, ccw=True)
        draw_rect(pen, 60 + S, S, 440 - S, CAP - S, ccw=False)

    add_glyph(".notdef", 500, g_notdef)
    add_glyph("space", 290, None, [0x20, 0xA0])

    # =========================================================================
    # UPPERCASE A-Z (100% MLAMEH LOGO DNA)
    # =========================================================================

    # A — SIGNATURE CROSSBAR-LESS GEOMETRIC LAMBDA (Λ) matching mlameh-en-dark.png 1:1
    def g_A(pen):
        w = 714.0
        x0 = SB - 24
        apex_w = max(S * 1.44, S + 28)
        cx = x0 + w / 2.0
        # Outer legs go from (x0, 0) -> (cx - apex_w/2, CAP) -> (cx + apex_w/2, CAP) -> (x0 + w, 0)
        dx = (w - apex_w) / 2.0
        ln = math.hypot(dx, CAP)
        hw = (S * ln) / CAP  # horizontal foot width for exact perpendicular thickness S
        # Inner peak height
        # Inner left line starts at (x0 + hw, 0) parallel to outer left leg (slope CAP/dx)
        inner_apex_y = CAP * (1.0 - (2.0 * hw - apex_w) / (2.0 * dx))
        # Ensure clean sharp or subtly flat inner peak
        inner_apex_y = min(CAP - HS * 1.15, inner_apex_y)
        draw_poly(pen, [
            (x0, 0),
            (x0 + hw, 0),
            (cx, inner_apex_y),
            (x0 + w - hw, 0),
            (x0 + w, 0),
            (cx + apex_w / 2.0, CAP),
            (cx - apex_w / 2.0, CAP),
        ])

    add_glyph("A", 714 + 2 * (SB - 24), g_A, [ord("A")])

    # B — Architectural double bowl with centered bar aligned to E/H
    def g_B(pen):
        x0 = SB
        w_bot = 575.0
        w_top = 540.0
        ym = CAP / 2.0
        # Top half: y from ym - HS/2 to CAP
        # Bottom half: y from 0 to ym + HS/2
        r_bot = (ym + HS / 2.0) / 2.0
        r_top = (CAP - (ym - HS / 2.0)) / 2.0
        cy_bot = r_bot
        cy_top = ym - HS / 2.0 + r_top
        cx_bot = x0 + w_bot - r_bot
        cx_top = x0 + w_top - r_top

        # Outer CCW contour
        pen.moveTo(pt(x0, 0))
        pen.lineTo(pt(cx_bot, 0))
        emit_arc(pen, cx_bot, cy_bot, r_bot, r_bot, -math.pi / 2.0, math.pi / 2.0, steps=2)
        # Step inward cleanly at waist if top bowl narrower
        waist_x = min(cx_bot, cx_top) + r_top * 0.42
        # Actually meet cleanly at inner waist intersection
        pen.lineTo(pt(cx_top, ym + HS / 2.0))
        pen.lineTo(pt(cx_top, ym - HS / 2.0))
        emit_arc(pen, cx_top, cy_top, r_top, r_top, -math.pi / 2.0, math.pi / 2.0, steps=2)
        pen.lineTo(pt(x0, CAP))
        pen.closePath()

        # Wait: cleaner non-self-intersecting outer contour for B!
        # Let's redraw cleanly: bottom arc stops slightly before top (at y = ym), meets top arc!
    def g_B_clean(pen):
        x0 = SB
        w_bot = 575.0
        w_top = 535.0
        ym = CAP / 2.0
        h_bot = ym + HS / 2.0
        h_top = CAP - (ym - HS / 2.0)
        r_bot = h_bot / 2.0
        r_top = h_top / 2.0
        cy_bot = r_bot
        cy_top = CAP - r_top
        cx_bot = x0 + w_bot - r_bot
        cx_top = x0 + w_top - r_top

        # Bottom outer stops at y = ym (angle a_b), top outer starts at y = ym (angle a_t)
        sin_b = (ym - cy_bot) / r_bot
        a_b = math.asin(max(-0.99, min(0.99, sin_b)))
        sin_t = (ym - cy_top) / r_top
        a_t = math.asin(max(-0.99, min(0.99, sin_t)))

        pen.moveTo(pt(x0, 0))
        pen.lineTo(pt(cx_bot, 0))
        emit_arc(pen, cx_bot, cy_bot, r_bot, r_bot, -math.pi / 2.0, a_b, steps=2)
        pen.lineTo(pt(cx_top + r_top * math.cos(a_t), ym))
        emit_arc(pen, cx_top, cy_top, r_top, r_top, a_t, math.pi / 2.0, steps=2)
        pen.lineTo(pt(x0, CAP))
        pen.closePath()

        # Inner bottom counter (CW)
        y_b0 = HS
        y_b1 = ym - HS / 2.0
        ry_b = (y_b1 - y_b0) / 2.0
        rx_b = max(14.0, r_bot - S)
        icx_b = x0 + w_bot - S - rx_b
        if icx_b < x0 + S:
            icx_b = x0 + S
            rx_b = max(14.0, (x0 + w_bot - S) - icx_b)
        pen.moveTo(pt(x0 + S, y_b0))
        pen.lineTo(pt(x0 + S, y_b1))
        pen.lineTo(pt(icx_b, y_b1))
        emit_arc(pen, icx_b, (y_b0 + y_b1) / 2.0, rx_b, ry_b, math.pi / 2.0, -math.pi / 2.0, steps=2)
        pen.closePath()

        # Inner top counter (CW)
        y_t0 = ym + HS / 2.0
        y_t1 = CAP - HS
        ry_t = (y_t1 - y_t0) / 2.0
        rx_t = max(14.0, r_top - S)
        icx_t = x0 + w_top - S - rx_t
        if icx_t < x0 + S:
            icx_t = x0 + S
            rx_t = max(14.0, (x0 + w_top - S) - icx_t)
        pen.moveTo(pt(x0 + S, y_t0))
        pen.lineTo(pt(x0 + S, y_t1))
        pen.lineTo(pt(icx_t, y_t1))
        emit_arc(pen, icx_t, (y_t0 + y_t1) / 2.0, rx_t, ry_t, math.pi / 2.0, -math.pi / 2.0, steps=2)
        pen.closePath()

    add_glyph("B", 575 + 2 * SB, g_B_clean, [ord("B")])

    # C — Pure geometric circular arc matching م loop DNA
    def g_C(pen):
        r = CAP / 2.0 + OV
        cx = SB + r - 8
        cy = CAP / 2.0
        open_ang = 0.22 * math.pi  # ~40 deg above/below horizontal
        draw_open_ring(pen, cx, cy, r, r, r - S, r - HS, open_ang, 2.0 * math.pi - open_ang)

    r_c = CAP / 2.0 + OV
    w_c = r_c * (1.0 + math.cos(0.22 * math.pi))
    add_glyph("C", w_c + 2 * (SB - 8), g_C, [ord("C")])

    # D — Architectural stem + full semicircular bowl
    def g_D(pen):
        draw_d_shape(pen, SB, 0, SB + 625, CAP, S, HS, straight_frac=0.40)

    add_glyph("D", 625 + 2 * SB, g_D, [ord("D")])

    # E — SIGNATURE STEMLESS THREE-BAR (≡) matching mlameh-en-dark.png 1:1
    def g_E(pen):
        w = 584.0
        x0 = SB
        ym = CAP / 2.0
        draw_rect(pen, x0, 0, x0 + w, S, ccw=True)
        draw_rect(pen, x0, ym - S / 2.0, x0 + w, ym + S / 2.0, ccw=True)
        draw_rect(pen, x0, CAP - S, x0 + w, CAP, ccw=True)

    add_glyph("E", 584 + 2 * SB, g_E, [ord("E")])

    # F — Clean geometric architectural F (vertical stem + top & middle bars aligned to E/H)
    def g_F(pen):
        x0 = SB
        w = 495.0
        w_mid = 435.0
        ym = CAP / 2.0
        y_m0 = ym - S / 2.0
        y_m1 = ym + S / 2.0
        draw_poly(pen, [
            (x0, 0),
            (x0 + S, 0),
            (x0 + S, y_m0),
            (x0 + w_mid, y_m0),
            (x0 + w_mid, y_m1),
            (x0 + S, y_m1),
            (x0 + S, CAP - S),
            (x0 + w, CAP - S),
            (x0 + w, CAP),
            (x0, CAP),
        ])

    add_glyph("F", 495 + 2 * SB - 14, g_F, [ord("F")])

    # G — Pure geometric circular G with architectural horizontal crossbar
    def g_G(pen):
        r = CAP / 2.0 + OV
        cx = SB + r - 8
        cy = CAP / 2.0
        open_top = 0.21 * math.pi
        # Outer arc from open_top CCW to 2*pi (rightmost horizontal edge at cy)
        # Actually stop at y = cy + S/2 on the right so horizontal bar integrates seamlessly!
        # Let's build as ONE clean non-overlapping closed path:
        y_bar_top = cy + S / 2.0
        y_bar_bot = cy - S / 2.0
        # Outer right edge goes from cy + S/2 straight down? Better: circular outer down to -0.02*pi, flat top of bar at y_bar_top
        ang_bar_top = math.asin(min(0.95, (y_bar_top - cy) / r))
        ang_bar_bot_in = math.asin(max(-0.95, (y_bar_bot - cy) / (r - S)))
        x_bar_in = cx + 24.0
        x_outer_right = cx + r * math.cos(ang_bar_top)
        x_inner_right = cx + (r - S) * math.cos(ang_bar_bot_in)

        ox0 = cx + r * math.cos(open_top)
        oy0 = cy + r * math.sin(open_top)
        pen.moveTo(pt(ox0, oy0))
        emit_arc(pen, cx, cy, r, r, open_top, 2.0 * math.pi + ang_bar_top)
        pen.lineTo(pt(x_bar_in, y_bar_top))
        pen.lineTo(pt(x_bar_in, y_bar_bot))
        pen.lineTo(pt(x_inner_right, y_bar_bot))
        emit_arc(pen, cx, cy, r - S, r - HS, 2.0 * math.pi + ang_bar_bot_in, open_top)
        pen.closePath()

    add_glyph("G", (CAP + 2 * OV) + 2 * (SB - 8), g_G, [ord("G")])

    # H — SIGNATURE ARCHITECTURAL H matching mlameh-en-dark.png 1:1
    def g_H(pen):
        x0 = SB
        w = 622.0
        ym = CAP / 2.0
        y_m0 = ym - S / 2.0
        y_m1 = ym + S / 2.0
        draw_poly(pen, [
            (x0, 0),
            (x0 + S, 0),
            (x0 + S, y_m0),
            (x0 + w - S, y_m0),
            (x0 + w - S, 0),
            (x0 + w, 0),
            (x0 + w, CAP),
            (x0 + w - S, CAP),
            (x0 + w - S, y_m1),
            (x0 + S, y_m1),
            (x0 + S, CAP),
            (x0, CAP),
        ])

    add_glyph("H", 622 + 2 * SB, g_H, [ord("H")])

    # I — Crisp vertical pillar
    def g_I(pen):
        x0 = SB + 22
        draw_rect(pen, x0, 0, x0 + S, CAP, ccw=True)

    add_glyph("I", S + 2 * (SB + 22), g_I, [ord("I")])

    # J — Architectural right stem curving cleanly into geometric bottom arc
    def g_J(pen):
        w = 435.0
        x0 = SB
        rx = w / 2.0
        ry = rx * 0.96
        cx = x0 + rx
        cy = ry - OV
        # Open left end at 1.05 * pi (slightly below horizontal left)
        a_end = 1.05 * math.pi
        pen.moveTo(pt(x0 + w, CAP))
        pen.lineTo(pt(x0 + w - S, CAP))
        pen.lineTo(pt(x0 + w - S, cy))
        # Inner arc CW from 0 down to -(pi - 0.05*pi) = -0.95*pi
        emit_arc(pen, cx, cy, rx - S, ry - HS, 0.0, -0.95 * math.pi, steps=2)
        pen.lineTo(pt(cx + rx * math.cos(-0.95 * math.pi), cy + ry * math.sin(-0.95 * math.pi)))
        emit_arc(pen, cx, cy, rx, ry, -0.95 * math.pi, 0.0, steps=2)
        pen.closePath()

    add_glyph("J", 435 + 2 * SB, g_J, [ord("J")])

    # K — Vertical stem + razor-sharp geometric diagonals
    def g_K(pen):
        x0 = SB
        w = 590.0
        y_join = CAP * 0.48
        # Upper diagonal goes from (x0 + S, y_join) to (x0 + w, CAP)
        dx1 = (w - S)
        dy1 = CAP - y_join
        hw1 = (S * math.hypot(dx1, dy1)) / dy1
        # Lower diagonal from (x0 + S + 0.45*hw1, y_join + 0.25*S) to (x0 + w, 0)
        # Clean merged single-contour K:
        y_meet_stem = y_join - S * 0.38
        # Compute intersection of inner-upper diagonal and outer-lower diagonal
        # Upper outer edge: (x0 + S, y_join) -> (x0 + w - hw1, CAP)
        # Upper inner edge: (x0 + S + hw1, y_join) -> (x0 + w, CAP)
        # Actually let's use exact line-line intersections for surgical sharpness!
        # Line U_top: passes (x0 + S, y_join) to (x0 + w - hw1, CAP)
        # Line U_bot: parallel shifted right by hw1
        # Line L_top: passes (x0 + w, 0) upward-left with slope -dy2/dx2
        dx2 = w - S * 1.4
        dy2 = y_join + S * 0.4
        hw2 = (S * math.hypot(dx2, dy2)) / dy2

        # Draw clean stem + diagonals (merged cleanly with exact vertex join)
        # Stem left edge: x0; right edge: x0 + S
        # Notch on stem: from y_top_notch = y_join to y_bot_notch = y_join - S * 0.55
        # Let's compute exact right-side vertex where U_bot meets L_top:
        # U_bot: x = (x0 + S + hw1) + (y - y_join) * (dx1 / dy1)  -> wait, outer is (x0+S, y_join) to (x0+w-hw1, CAP), so slope_inv = (w - S - hw1)/dy1
        slope_u = (w - S - hw1) / dy1
        # U_bot goes from (x0 + S + hw1, y_join) to (x0 + w, CAP)
        # L_top goes from (x0 + w, 0) to (x0 + S + hw2*0.6, y_join + S*0.45)
        x_l_start = x0 + S + hw1 * 0.55
        y_l_start = y_join + S * 0.32
        slope_l = (x0 + w - x_l_start) / (0.0 - y_l_start)  # dx/dy (negative)
        # Intersect U_bot: x = (x0 + w) + (y - CAP) * slope_u
        # and L_top: x = (x0 + w) + y * slope_l
        # => (y - CAP)*slope_u = y*slope_l => y*(slope_u - slope_l) = CAP*slope_u
        y_v = (CAP * slope_u) / (slope_u - slope_l)
        x_v = (x0 + w) + y_v * slope_l
        # L_bot is shifted left by hw2 from L_top: x = (x0 + w - hw2) + y * slope_l
        # Intersect L_bot with stem x = x0 + S:
        y_l_stem = ((x0 + S) - (x0 + w - hw2)) / slope_l
        # Clamp nicely
        y_l_stem = max(S * 0.8, min(y_join - S * 0.35, y_l_stem))

        draw_poly(pen, [
            (x0, 0),
            (x0 + S, 0),
            (x0 + S, y_l_stem),
            (x0 + w - hw2, 0),
            (x0 + w, 0),
            (x_v, y_v),
            (x0 + w, CAP),
            (x0 + w - hw1, CAP),
            (x0 + S, y_join),
            (x0 + S, CAP),
            (x0, CAP),
        ])

    add_glyph("K", 590 + 2 * SB - 10, g_K, [ord("K")])

    # L — SIGNATURE SLEEK GEOMETRIC L matching mlameh-en-dark.png
    def g_L(pen):
        x0 = SB
        w = 375.0
        draw_poly(pen, [
            (x0, 0),
            (x0 + w, 0),
            (x0 + w, S),
            (x0 + S, S),
            (x0 + S, CAP),
            (x0, CAP),
        ])

    add_glyph("L", 375 + 2 * SB - 8, g_L, [ord("L")])

    # M — SIGNATURE MONUMENTAL ARCHITECTURAL M matching mlameh-en-dark.png 1:1
    def g_M(pen):
        w = 986.0
        x0 = SB
        cx = x0 + w / 2.0
        peak_w = S * 1.30
        nadir_w = S * 1.48
        hw = S * 1.12
        for _ in range(5):
            dx_d = (cx - nadir_w / 2.0) - (x0 + peak_w - hw)
            hw = S * math.hypot(dx_d, CAP) / CAP
        dx_d = (cx - nadir_w / 2.0) - (x0 + peak_w - hw)
        y_stem_join = CAP * ((cx - nadir_w / 2.0) - (x0 + S)) / dx_d
        y_stem_join = min(CAP - S * 0.8, max(CAP * 0.55, y_stem_join))
        y_mid_top = CAP * (hw - nadir_w / 2.0) / dx_d
        y_mid_top = max(S * 1.15, y_mid_top)

        draw_poly(pen, [
            (x0, 0),
            (x0 + S, 0),
            (x0 + S, y_stem_join),
            (cx - nadir_w / 2.0, 0),
            (cx + nadir_w / 2.0, 0),
            (x0 + w - S, y_stem_join),
            (x0 + w - S, 0),
            (x0 + w, 0),
            (x0 + w, CAP),
            (x0 + w - peak_w, CAP),
            (cx, y_mid_top),
            (x0 + peak_w, CAP),
            (x0, CAP),
        ])

    add_glyph("M", 986 + 2 * SB, g_M, [ord("M")])

    # N — Architectural N with flat-cut peaks matching M
    def g_N(pen):
        w = 655.0
        x0 = SB
        peak_w = S * 1.40
        hw = S * 1.15
        for _ in range(4):
            dx_d = (x0 + w - peak_w) - (x0 + peak_w - hw)
            hw = S * math.hypot(dx_d, CAP) / CAP
        # Diagonal goes from top-left peak (x0 + peak_w, CAP) to bottom-right inner (x0 + w - S, y_bot_join)
        # Left edge of diagonal: (x0 + peak_w - hw, CAP) to (x0 + w - peak_w, 0)
        dx_d = (x0 + w - peak_w) - (x0 + peak_w - hw)
        # Intersect left edge with left inner stem x = x0 + S:
        y_left_join = CAP * ((x0 + w - peak_w) - (x0 + S)) / dx_d
        y_left_join = min(CAP - S * 0.9, max(CAP * 0.55, y_left_join))
        # Symmetric right inner stem join at x = x0 + w - S:
        y_right_join = CAP - y_left_join

        draw_poly(pen, [
            (x0, 0),
            (x0 + S, 0),
            (x0 + S, y_left_join),
            (x0 + w - peak_w, 0),
            (x0 + w, 0),
            (x0 + w, CAP),
            (x0 + w - S, CAP),
            (x0 + w - S, y_right_join),
            (x0 + peak_w, CAP),
            (x0, CAP),
        ])

    add_glyph("N", 655 + 2 * SB, g_N, [ord("N")])

    # O — Pure architectural circle matching م loop DNA
    def g_O(pen):
        r = CAP / 2.0 + OV
        cx = SB + r - 8
        cy = CAP / 2.0
        draw_ellipse(pen, cx, cy, r, r, ccw=True)
        draw_ellipse(pen, cx, cy, r - S, r - HS, ccw=False)

    add_glyph("O", (CAP + 2 * OV) + 2 * (SB - 8), g_O, [ord("O")])

    # P — Architectural stem + clean circular upper bowl
    def g_P(pen):
        x0 = SB
        w = 560.0
        y_b0 = CAP * 0.44
        h_b = CAP - y_b0
        r = h_b / 2.0
        cy = y_b0 + r
        cx = x0 + w - r

        # Outer CCW
        pen.moveTo(pt(x0, 0))
        pen.lineTo(pt(x0 + S, 0))
        pen.lineTo(pt(x0 + S, y_b0))
        pen.lineTo(pt(cx, y_b0))
        emit_arc(pen, cx, cy, r, r, -math.pi / 2.0, math.pi / 2.0, steps=2)
        pen.lineTo(pt(x0, CAP))
        pen.closePath()

        # Inner CW counter
        iry = max(12.0, r - HS)
        irx = max(12.0, r - S)
        icx = x0 + w - S - irx
        pen.moveTo(pt(x0 + S, y_b0 + HS))
        pen.lineTo(pt(x0 + S, CAP - HS))
        pen.lineTo(pt(icx, CAP - HS))
        emit_arc(pen, icx, cy, irx, iry, math.pi / 2.0, -math.pi / 2.0, steps=2)
        pen.closePath()

    add_glyph("P", 560 + 2 * SB - 10, g_P, [ord("P")])

    # Q — Pure circle O + crisp architectural diagonal tail
    def g_Q(pen):
        r = CAP / 2.0 + OV
        cx = SB + r - 8
        cy = CAP / 2.0
        draw_ellipse(pen, cx, cy, r, r, ccw=True)
        draw_ellipse(pen, cx, cy, r - S, r - HS, ccw=False)
        # Clean architectural diagonal bar cutting bottom-right
        draw_thick_segment(pen, cx + r * 0.32, cy - r * 0.36, cx + r * 0.96, -OV - 36, S * 0.92)

    add_glyph("Q", (CAP + 2 * OV) + 2 * (SB - 8) + 12, g_Q, [ord("Q")])

    # R — Architectural P bowl + clean straight diagonal leg
    def g_R(pen):
        x0 = SB
        w = 595.0
        w_bowl = 560.0
        y_b0 = CAP * 0.44
        h_b = CAP - y_b0
        r = h_b / 2.0
        cy = y_b0 + r
        cx = x0 + w_bowl - r

        # Leg right edge joins lower bowl arc smoothly at ang_join; left edge meets flat y_b0 cleanly
        ang_join = -math.pi / 2.0 + 0.22
        jx = cx + r * math.cos(ang_join)
        jy = cy + r * math.sin(ang_join)
        dx = (x0 + w) - jx
        dy = jy
        hw = (S * math.hypot(dx, dy)) / dy
        # Left edge of leg at y = y_b0:
        x_leg_l_top = (x0 + w - hw) - (y_b0 / dy) * dx

        pen.moveTo(pt(x0, 0))
        pen.lineTo(pt(x0 + S, 0))
        pen.lineTo(pt(x0 + S, y_b0))
        pen.lineTo(pt(x_leg_l_top, y_b0))
        pen.lineTo(pt(x0 + w - hw, 0))
        pen.lineTo(pt(x0 + w, 0))
        pen.lineTo(pt(jx, jy))
        emit_arc(pen, cx, cy, r, r, ang_join, math.pi / 2.0, steps=2)
        pen.lineTo(pt(x0, CAP))
        pen.closePath()

        # Inner CW counter
        iry = max(12.0, r - HS)
        irx = max(12.0, r - S)
        icx = x0 + w_bowl - S - irx
        pen.moveTo(pt(x0 + S, y_b0 + HS))
        pen.lineTo(pt(x0 + S, CAP - HS))
        pen.lineTo(pt(icx, CAP - HS))
        emit_arc(pen, icx, cy, irx, iry, math.pi / 2.0, -math.pi / 2.0, steps=2)
        pen.closePath()

    add_glyph("R", 590 + 2 * SB - 10, g_R, [ord("R")])

    # S — Clean geometric double-arc S
    def g_S(pen):
        draw_s_glyph(pen, SB, 0, 525.0, CAP, S, HS, OV)

    add_glyph("S", 525 + 2 * SB, g_S, [ord("S")])

    # T — Architectural T
    def g_T(pen):
        x0 = SB - 14
        w = 590.0
        cx = x0 + w / 2.0
        draw_poly(pen, [
            (cx - S / 2.0, 0),
            (cx + S / 2.0, 0),
            (cx + S / 2.0, CAP - S),
            (x0 + w, CAP - S),
            (x0 + w, CAP),
            (x0, CAP),
            (x0, CAP - S),
            (cx - S / 2.0, CAP - S),
        ])

    add_glyph("T", 590 + 2 * (SB - 14), g_T, [ord("T")])

    # U — Clean architectural U with circular bottom
    def g_U(pen):
        x0 = SB
        w = 630.0
        rx = w / 2.0
        ry = rx * 0.92
        cx = x0 + rx
        cy = ry - OV

        pen.moveTo(pt(x0, CAP))
        pen.lineTo(pt(x0, cy))
        emit_arc(pen, cx, cy, rx, ry, math.pi, 2.0 * math.pi, steps=2)
        pen.lineTo(pt(x0 + w, CAP))
        pen.lineTo(pt(x0 + w - S, CAP))
        pen.lineTo(pt(x0 + w - S, cy))
        emit_arc(pen, cx, cy, rx - S, ry - HS, 2.0 * math.pi, math.pi, steps=2)
        pen.lineTo(pt(x0 + S, CAP))
        pen.closePath()

    add_glyph("U", 630 + 2 * SB, g_U, [ord("U")])

    # V — Exact inverted mirror of signature A (Λ)
    def g_V(pen):
        w = 714.0
        x0 = SB - 24
        nadir_w = max(S * 1.44, S + 28)
        cx = x0 + w / 2.0
        dx = (w - nadir_w) / 2.0
        ln = math.hypot(dx, CAP)
        hw = (S * ln) / CAP
        inner_y = CAP * ((2.0 * hw - nadir_w) / (2.0 * dx))
        inner_y = max(HS * 1.15, inner_y)
        draw_poly(pen, [
            (cx - nadir_w / 2.0, 0),
            (cx + nadir_w / 2.0, 0),
            (x0 + w, CAP),
            (x0 + w - hw, CAP),
            (cx, inner_y),
            (x0 + hw, CAP),
            (x0, CAP),
        ])

    add_glyph("V", 714 + 2 * (SB - 24), g_V, [ord("V")])

    # W — Monumental architectural double-V echoing M with exact optical stroke S
    def g_W(pen):
        w = 1040.0
        x0 = SB - 22
        cx = x0 + w / 2.0
        nadir_w = S * 1.32
        peak_w = S * 1.32
        x_l = x0 + w * 0.265
        x_r = x0 + w * 0.735
        dx_out = (x_l - nadir_w / 2.0) - x0
        hw_out = (S * 0.94) * math.hypot(dx_out, CAP) / CAP
        dx_in = (cx - peak_w / 2.0) - (x_l + nadir_w / 2.0)
        hw_in = (S * 0.94) * math.hypot(dx_in, CAP) / CAP

        y_nadir_in = CAP * (hw_out + hw_in - nadir_w) / (dx_out + dx_in)
        y_nadir_in = max(S * 1.05, y_nadir_in)
        x_nadir_in_l = (x_l + nadir_w / 2.0 - hw_in) + (y_nadir_in / CAP) * dx_in
        x_nadir_in_r = x0 + w - (x_nadir_in_l - x0)

        y_peak_in = CAP * (1.0 - (2.0 * hw_in - peak_w) / (2.0 * dx_in))
        y_peak_in = min(CAP - S * 1.05, y_peak_in)

        draw_poly(pen, [
            (x_l - nadir_w / 2.0, 0),
            (x_l + nadir_w / 2.0, 0),
            (cx, y_peak_in),
            (x_r - nadir_w / 2.0, 0),
            (x_r + nadir_w / 2.0, 0),
            (x0 + w, CAP),
            (x0 + w - hw_out, CAP),
            (x_nadir_in_r, y_nadir_in),
            (cx + peak_w / 2.0, CAP),
            (cx - peak_w / 2.0, CAP),
            (x_nadir_in_l, y_nadir_in),
            (x0 + hw_out, CAP),
            (x0, CAP),
        ])

    add_glyph("W", 1040 + 2 * (SB - 22), g_W, [ord("W")])

    # X — Surgical merged geometric diagonal cross
    def g_X(pen):
        w = 640.0
        x0 = SB - 16
        cx = x0 + w / 2.0
        cy = CAP / 2.0
        hw = S * 1.25
        for _ in range(4):
            dx = w - hw
            hw = S * math.hypot(dx, CAP) / CAP
        dx = w - hw
        # Diagonal slope dx/CAP; inner notches at x = cx ± dx_notch, y = cy ± dy_notch
        dy_notch = CAP * (hw / (2.0 * dx))
        dx_notch = hw / 2.0
        draw_poly(pen, [
            (x0, 0),
            (x0 + hw, 0),
            (cx, cy - dy_notch),
            (x0 + w - hw, 0),
            (x0 + w, 0),
            (cx + dx_notch, cy),
            (x0 + w, CAP),
            (x0 + w - hw, CAP),
            (cx, cy + dy_notch),
            (x0 + hw, CAP),
            (x0, CAP),
            (cx - dx_notch, cy),
        ])

    add_glyph("X", 640 + 2 * (SB - 16), g_X, [ord("X")])

    # Y — Architectural upper V meeting crisp vertical stem
    def g_Y(pen):
        w = 650.0
        x0 = SB - 20
        cx = x0 + w / 2.0
        y_split = CAP * 0.44
        dy = CAP - y_split
        hw = S * 1.2
        for _ in range(4):
            dx = (w / 2.0) - S / 2.0
            hw = S * math.hypot(dx, dy) / dy
        dx = (w / 2.0) - S / 2.0
        # Inner V peak y:
        y_inner = y_split + dy * (hw - S / 2.0) / dx
        y_inner = max(y_split + S * 0.75, y_inner)

        draw_poly(pen, [
            (cx - S / 2.0, 0),
            (cx + S / 2.0, 0),
            (cx + S / 2.0, y_split),
            (x0 + w, CAP),
            (x0 + w - hw, CAP),
            (cx, y_inner),
            (x0 + hw, CAP),
            (x0, CAP),
            (cx - S / 2.0, y_split),
        ])

    add_glyph("Y", 650 + 2 * (SB - 20), g_Y, [ord("Y")])

    # Z — Crisp architectural Z
    def g_Z(pen):
        w = 590.0
        x0 = SB
        dy = CAP - 2.0 * S
        hw = S * 1.25
        for _ in range(4):
            dx = w - hw
            hw = S * math.hypot(dx, CAP) / CAP
        # Diagonal from (x0 + w, CAP) down to (x0, 0) with horizontal thickness hw
        # Top inner corner where diag left edge meets y = CAP - S:
        # Left edge of diag: x(y) = x0 + (y / CAP) * (w - hw)
        # Right edge of diag: x(y) = (x0 + hw) + (y / CAP) * (w - hw)
        dx = w - hw
        x_top_in = x0 + ((CAP - S) / CAP) * dx
        x_bot_in = (x0 + hw) + (S / CAP) * dx

        draw_poly(pen, [
            (x0, 0),
            (x0 + w, 0),
            (x0 + w, S),
            (x_bot_in, S),
            (x0 + w, CAP - S * 0.0),
            (x0 + w, CAP),
            (x0, CAP),
            (x0, CAP - S),
            (x_top_in, CAP - S),
            (x0, 0),
        ])
        # Wait: (x0, 0) duplicated at end -> clean up exact polygon!

    def g_Z_clean(pen):
        w = 590.0
        x0 = SB
        # Diagonal spans vertically from y = S (at x0) to y = CAP - S (at x0 + w)
        # Let diagonal left edge run (x0, S) -> (x0 + w - hw, CAP - S)
        # and diagonal right edge run (x0 + hw, S) -> (x0 + w, CAP - S)
        dy = CAP - 2.0 * S
        hw = S * 1.25
        for _ in range(5):
            dx = w - hw
            hw = S * math.hypot(dx, dy) / dy
        draw_poly(pen, [
            (x0, 0),
            (x0 + w, 0),
            (x0 + w, S),
            (x0 + hw, S),
            (x0 + w, CAP - S),
            (x0 + w, CAP),
            (x0, CAP),
            (x0, CAP - S),
            (x0 + w - hw, CAP - S),
            (x0, S),
        ])

    add_glyph("Z", 590 + 2 * SB, g_Z_clean, [ord("Z")])

    # =========================================================================
    # LOWERCASE a-z (Bauhaus / Futura Circular Geometric matching MLAMEH & ملامح)
    # =========================================================================
    R_LC = XHEIGHT / 2.0 + OV_LC  # 253.5
    CY_LC = XHEIGHT / 2.0         # 242.5
    SB_LC = 44

    # o
    def g_o(pen):
        cx = SB_LC + R_LC
        draw_ellipse(pen, cx, CY_LC, R_LC, R_LC, ccw=True)
        draw_ellipse(pen, cx, CY_LC, R_LC - S_LC, R_LC - HS_LC, ccw=False)

    add_glyph("o", 2 * R_LC + 2 * SB_LC, g_o, [ord("o")])

    # a — Pure geometric single-story circular bowl + right vertical stem (Futura/Jost DNA!)
    def g_a(pen):
        cx = SB_LC + R_LC
        # Bowl circle + vertical right stem seamlessly aligned to outer right edge!
        x_r = cx + R_LC
        # Outer: left circle arc + straight right stem from y=0 to y=XHEIGHT
        # Wait: compute exact join where circle outer touches stem inner (x_r - S_LC)
        # Or draw bowl + right stem cleanly merged:
        # Left outer arc goes from top-right tangency (a = pi/2) around left to bottom-right tangency (a = 3*pi/2)
        # Let's join smoothly at x = x_r - S_LC on top and bottom!
        dx_j = (x_r - S_LC) - cx
        # Angle on outer circle where x = x_r - S_LC? Wait: if x_r - S_LC < cx + R_LC, cos(a) = (R_LC - S_LC)/R_LC
        cos_a = max(-0.95, min(0.95, (R_LC - S_LC) / R_LC))
        ang = math.acos(cos_a)
        y_top_j = CY_LC + R_LC * math.sin(ang)
        y_bot_j = CY_LC - R_LC * math.sin(ang)

        pen.moveTo(pt(x_r, 0))
        pen.lineTo(pt(x_r, XHEIGHT))
        pen.lineTo(pt(x_r - S_LC, XHEIGHT))
        pen.lineTo(pt(x_r - S_LC, y_top_j))
        emit_arc(pen, cx, CY_LC, R_LC, R_LC, ang, 2.0 * math.pi - ang, steps=3)
        pen.lineTo(pt(x_r - S_LC, 0))
        pen.closePath()

        # Inner counter (CW)
        draw_ellipse(pen, cx, CY_LC, R_LC - S_LC, R_LC - HS_LC, ccw=False)

    add_glyph("a", 2 * R_LC + 2 * SB_LC, g_a, [ord("a")])

    # b — Ascender stem + circular bowl
    def g_b(pen):
        x0 = SB_LC
        cx = x0 + R_LC
        cos_a = max(-0.95, min(0.95, (R_LC - S_LC) / R_LC))
        ang = math.acos(cos_a)
        y_top_j = CY_LC + R_LC * math.sin(ang)
        y_bot_j = CY_LC - R_LC * math.sin(ang)

        pen.moveTo(pt(x0, 0))
        pen.lineTo(pt(x0 + S_LC, 0))
        pen.lineTo(pt(x0 + S_LC, y_bot_j))
        emit_arc(pen, cx, CY_LC, R_LC, R_LC, -(math.pi - ang), math.pi - ang, steps=3)
        pen.lineTo(pt(x0 + S_LC, CAP + 25))
        pen.lineTo(pt(x0, CAP + 25))
        pen.closePath()

        draw_ellipse(pen, cx, CY_LC, R_LC - S_LC, R_LC - HS_LC, ccw=False)

    add_glyph("b", 2 * R_LC + 2 * SB_LC, g_b, [ord("b")])

    # d — Circular bowl + ascender stem on right
    def g_d(pen):
        cx = SB_LC + R_LC
        x_r = cx + R_LC
        cos_a = max(-0.95, min(0.95, (R_LC - S_LC) / R_LC))
        ang = math.acos(cos_a)
        y_top_j = CY_LC + R_LC * math.sin(ang)

        pen.moveTo(pt(x_r, 0))
        pen.lineTo(pt(x_r, CAP + 25))
        pen.lineTo(pt(x_r - S_LC, CAP + 25))
        pen.lineTo(pt(x_r - S_LC, y_top_j))
        emit_arc(pen, cx, CY_LC, R_LC, R_LC, ang, 2.0 * math.pi - ang, steps=3)
        pen.lineTo(pt(x_r - S_LC, 0))
        pen.closePath()

        draw_ellipse(pen, cx, CY_LC, R_LC - S_LC, R_LC - HS_LC, ccw=False)

    add_glyph("d", 2 * R_LC + 2 * SB_LC, g_d, [ord("d")])

    # p — Descender stem + circular bowl
    def g_p(pen):
        x0 = SB_LC
        cx = x0 + R_LC
        cos_a = max(-0.95, min(0.95, (R_LC - S_LC) / R_LC))
        ang = math.acos(cos_a)
        y_bot_j = CY_LC - R_LC * math.sin(ang)

        pen.moveTo(pt(x0, DESCENDER))
        pen.lineTo(pt(x0 + S_LC, DESCENDER))
        pen.lineTo(pt(x0 + S_LC, y_bot_j))
        emit_arc(pen, cx, CY_LC, R_LC, R_LC, -(math.pi - ang), math.pi - ang, steps=3)
        pen.lineTo(pt(x0 + S_LC, XHEIGHT))
        pen.lineTo(pt(x0, XHEIGHT))
        pen.closePath()

        draw_ellipse(pen, cx, CY_LC, R_LC - S_LC, R_LC - HS_LC, ccw=False)

    add_glyph("p", 2 * R_LC + 2 * SB_LC, g_p, [ord("p")])

    # q — Circular bowl + descender stem on right
    def g_q(pen):
        cx = SB_LC + R_LC
        x_r = cx + R_LC
        cos_a = max(-0.95, min(0.95, (R_LC - S_LC) / R_LC))
        ang = math.acos(cos_a)
        y_top_j = CY_LC + R_LC * math.sin(ang)

        pen.moveTo(pt(x_r, DESCENDER))
        pen.lineTo(pt(x_r, XHEIGHT))
        pen.lineTo(pt(x_r - S_LC, XHEIGHT))
        pen.lineTo(pt(x_r - S_LC, y_top_j))
        emit_arc(pen, cx, CY_LC, R_LC, R_LC, ang, 2.0 * math.pi - ang, steps=3)
        pen.lineTo(pt(x_r - S_LC, DESCENDER))
        pen.closePath()

        draw_ellipse(pen, cx, CY_LC, R_LC - S_LC, R_LC - HS_LC, ccw=False)

    add_glyph("q", 2 * R_LC + 2 * SB_LC, g_q, [ord("q")])

    # g — Circular bowl + architectural curved descender hook
    def g_g(pen):
        cx = SB_LC + R_LC
        x_r = cx + R_LC
        cos_a = max(-0.95, min(0.95, (R_LC - S_LC) / R_LC))
        ang = math.acos(cos_a)
        y_top_j = CY_LC + R_LC * math.sin(ang)
        # Bottom hook center
        r_h = R_LC * 0.90
        cy_h = DESCENDER + r_h - 8
        cx_h = x_r - r_h

        pen.moveTo(pt(x_r, cy_h))
        pen.lineTo(pt(x_r, XHEIGHT))
        pen.lineTo(pt(x_r - S_LC, XHEIGHT))
        pen.lineTo(pt(x_r - S_LC, y_top_j))
        emit_arc(pen, cx, CY_LC, R_LC, R_LC, ang, 2.0 * math.pi - ang, steps=3)
        pen.lineTo(pt(x_r - S_LC, cy_h))
        emit_arc(pen, cx_h, cy_h, r_h - S_LC, r_h - HS_LC, 0.0, -0.82 * math.pi, steps=2)
        pen.lineTo(pt(cx_h + r_h * math.cos(-0.82 * math.pi), cy_h + r_h * math.sin(-0.82 * math.pi)))
        emit_arc(pen, cx_h, cy_h, r_h, r_h, -0.82 * math.pi, 0.0, steps=2)
        pen.closePath()

        draw_ellipse(pen, cx, CY_LC, R_LC - S_LC, R_LC - HS_LC, ccw=False)

    add_glyph("g", 2 * R_LC + 2 * SB_LC, g_g, [ord("g")])

    # c — Open geometric circle
    def g_c(pen):
        cx = SB_LC + R_LC
        open_a = 0.23 * math.pi
        draw_open_ring(pen, cx, CY_LC, R_LC, R_LC, R_LC - S_LC, R_LC - HS_LC, open_a, 2.0 * math.pi - open_a)

    w_cl = R_LC * (1.0 + math.cos(0.23 * math.pi))
    add_glyph("c", w_cl + 2 * SB_LC, g_c, [ord("c")])

    # e — Pure geometric circular e with horizontal crossbar
    def g_e(pen):
        cx = SB_LC + R_LC
        y_bar_bot = CY_LC - HS_LC * 0.20
        y_bar_top = y_bar_bot + HS_LC
        open_bot = -0.20 * math.pi
        # Outer: from open_bot CW? Wait: CCW from bar_bot-right around top to open_bot!
        ang_bar_bot = math.asin(max(-0.9, min(0.9, (y_bar_bot - CY_LC) / R_LC)))
        # Start on outer right at y = y_bar_bot, go CCW around top to 2*pi + open_bot
        ox0 = cx + R_LC * math.cos(ang_bar_bot)
        oy0 = y_bar_bot
        pen.moveTo(pt(ox0, oy0))
        emit_arc(pen, cx, CY_LC, R_LC, R_LC, ang_bar_bot, 2.0 * math.pi + open_bot, steps=4)
        ix_end = cx + (R_LC - S_LC) * math.cos(open_bot)
        iy_end = CY_LC + (R_LC - HS_LC) * math.sin(open_bot)
        pen.lineTo(pt(ix_end, iy_end))
        # Inner bottom arc CW back to left side at y_bar_bot
        ang_in_l = math.pi - math.asin(max(-0.9, min(0.9, (y_bar_bot - CY_LC) / (R_LC - HS_LC))))
        emit_arc(pen, cx, CY_LC, R_LC - S_LC, R_LC - HS_LC, 2.0 * math.pi + open_bot, ang_in_l, steps=2)
        pen.closePath()

        # Inner upper eye counter (CW: left -> around top clockwise to right -> back left along top of crossbar)
        ang_eye_r = math.asin(max(-0.9, min(0.9, (y_bar_top - CY_LC) / (R_LC - HS_LC))))
        ang_eye_l = math.pi - ang_eye_r
        pen.moveTo(pt(cx + (R_LC - S_LC) * math.cos(ang_eye_l), y_bar_top))
        emit_arc(pen, cx, CY_LC, R_LC - S_LC, R_LC - HS_LC, ang_eye_l, ang_eye_r, steps=2)
        pen.lineTo(pt(cx + (R_LC - S_LC) * math.cos(ang_eye_l), y_bar_top))
        pen.closePath()

    add_glyph("e", 2 * R_LC + 2 * SB_LC, g_e, [ord("e")])

    # f — Clean architectural f with top arch & crossbar
    def g_f(pen):
        x0 = SB_LC
        stem_x = x0 + 75.0
        r_top = 125.0
        cx = stem_x + r_top
        cy = CAP + 25 - r_top
        bar_l = x0
        bar_r = stem_x + S_LC + 115.0
        y_bar_top = XHEIGHT
        y_bar_bot = XHEIGHT - HS_LC

        pen.moveTo(pt(stem_x, 0))
        pen.lineTo(pt(stem_x + S_LC, 0))
        pen.lineTo(pt(stem_x + S_LC, y_bar_bot))
        pen.lineTo(pt(bar_r, y_bar_bot))
        pen.lineTo(pt(bar_r, y_bar_top))
        pen.lineTo(pt(stem_x + S_LC, y_bar_top))
        pen.lineTo(pt(stem_x + S_LC, cy))
        emit_arc(pen, cx, cy, r_top - S_LC, r_top - HS_LC, math.pi, 0.50 * math.pi, steps=1)
        pen.lineTo(pt(cx + 35, CAP + 25 - HS_LC))
        pen.lineTo(pt(cx + 35, CAP + 25))
        pen.lineTo(pt(cx, CAP + 25))
        emit_arc(pen, cx, cy, r_top, r_top, 0.50 * math.pi, math.pi, steps=1)
        pen.lineTo(pt(stem_x, y_bar_top))
        pen.lineTo(pt(bar_l, y_bar_top))
        pen.lineTo(pt(bar_l, y_bar_bot))
        pen.lineTo(pt(stem_x, y_bar_bot))
        pen.closePath()

    add_glyph("f", 75 + S_LC + 135 + 2 * SB_LC, g_f, [ord("f")])

    # Helper for n / h / u arches
    def draw_arch_n(pen, x0: float, w: float, left_top: float):
        rx = (w - S_LC) / 2.0 + S_LC / 2.0
        # Outer right half-arch radius from inner left stem to outer right edge
        r_out = (w - S_LC * 0.45) / 2.0
        cx = x0 + w - r_out
        cy = XHEIGHT + OV_LC - r_out
        r_in = max(12.0, r_out - S_LC)
        # Where outer arch meets stem right edge x = x0 + S_LC:
        dx_o = (x0 + S_LC) - cx
        ang_o = math.acos(max(-0.98, min(0.98, dx_o / r_out)))
        y_o = cy + r_out * math.sin(ang_o)

        pen.moveTo(pt(x0, 0))
        pen.lineTo(pt(x0 + S_LC, 0))
        pen.lineTo(pt(x0 + S_LC, cy))
        emit_arc(pen, x0 + w - S_LC - r_in, cy, r_in, r_out - HS_LC, math.pi, 0.0, steps=2)
        pen.lineTo(pt(x0 + w - S_LC, 0))
        pen.lineTo(pt(x0 + w, 0))
        pen.lineTo(pt(x0 + w, cy))
        emit_arc(pen, cx, cy, r_out, r_out, 0.0, ang_o, steps=2)
        pen.lineTo(pt(x0 + S_LC, left_top))
        pen.lineTo(pt(x0, left_top))
        pen.closePath()

    # h
    def g_h(pen):
        draw_arch_n(pen, SB_LC, 465.0, CAP + 25)

    add_glyph("h", 465 + 2 * SB_LC, g_h, [ord("h")])

    # n
    def g_n(pen):
        draw_arch_n(pen, SB_LC, 465.0, XHEIGHT)

    add_glyph("n", 465 + 2 * SB_LC, g_n, [ord("n")])

    # m — Clean double architectural arch
    def g_m(pen):
        x0 = SB_LC
        w_one = 430.0
        w_tot = 2 * w_one - S_LC
        r_out = (w_one - S_LC * 0.45) / 2.0
        cy = XHEIGHT + OV_LC - r_out
        r_in = max(12.0, r_out - S_LC)

        cx1 = x0 + w_one - r_out
        cx2 = x0 + w_tot - r_out
        ang_o = math.acos(max(-0.98, min(0.98, ((x0 + S_LC) - cx1) / r_out)))

        pen.moveTo(pt(x0, 0))
        pen.lineTo(pt(x0 + S_LC, 0))
        pen.lineTo(pt(x0 + S_LC, cy))
        emit_arc(pen, x0 + w_one - S_LC - r_in, cy, r_in, r_out - HS_LC, math.pi, 0.0, steps=2)
        pen.lineTo(pt(x0 + w_one - S_LC, 0))
        pen.lineTo(pt(x0 + w_one, 0))
        pen.lineTo(pt(x0 + w_one, cy))
        emit_arc(pen, x0 + w_tot - S_LC - r_in, cy, r_in, r_out - HS_LC, math.pi, 0.0, steps=2)
        pen.lineTo(pt(x0 + w_tot - S_LC, 0))
        pen.lineTo(pt(x0 + w_tot, 0))
        pen.lineTo(pt(x0 + w_tot, cy))
        emit_arc(pen, cx2, cy, r_out, r_out, 0.0, ang_o, steps=2)
        pen.lineTo(pt(x0 + w_one, cy))
        emit_arc(pen, cx1, cy, r_out, r_out, 0.0, ang_o, steps=2)
        pen.lineTo(pt(x0 + S_LC, XHEIGHT))
        pen.lineTo(pt(x0, XHEIGHT))
        pen.closePath()

    add_glyph("m", (2 * 430 - S_LC) + 2 * SB_LC, g_m, [ord("m")])

    # i — Crisp vertical + geometric circular dot
    def g_i(pen):
        x0 = SB_LC + 20
        draw_rect(pen, x0, 0, x0 + S_LC, XHEIGHT, ccw=True)
        dot_r = S_LC * 0.62
        draw_ellipse(pen, x0 + S_LC / 2.0, XHEIGHT + 135, dot_r, dot_r, ccw=True)

    add_glyph("i", S_LC + 2 * (SB_LC + 20), g_i, [ord("i")])

    # j — Vertical stem + subtle architectural descender curve + circular dot
    def g_j(pen):
        x0 = SB_LC + 85
        r_h = 110.0
        cx = x0 + S_LC - r_h
        cy = DESCENDER + r_h
        pen.moveTo(pt(x0 + S_LC, XHEIGHT))
        pen.lineTo(pt(x0, XHEIGHT))
        pen.lineTo(pt(x0, cy))
        emit_arc(pen, cx, cy, r_h - S_LC, r_h - HS_LC, 0.0, -0.58 * math.pi, steps=1)
        pen.lineTo(pt(cx + r_h * math.cos(-0.58 * math.pi), cy + r_h * math.sin(-0.58 * math.pi)))
        emit_arc(pen, cx, cy, r_h, r_h, -0.58 * math.pi, 0.0, steps=1)
        pen.closePath()
        dot_r = S_LC * 0.62
        draw_ellipse(pen, x0 + S_LC / 2.0, XHEIGHT + 135, dot_r, dot_r, ccw=True)

    add_glyph("j", 85 + S_LC + 2 * SB_LC, g_j, [ord("j")])

    # k — Architectural lowercase k
    def g_k(pen):
        x0 = SB_LC
        w = 435.0
        y_join = XHEIGHT * 0.44
        dy1 = XHEIGHT - y_join
        hw1 = S_LC * 1.25
        for _ in range(3):
            hw1 = S_LC * math.hypot(w - S_LC - hw1, dy1) / dy1
        slope_u = (w - S_LC - hw1) / dy1
        x_l_start = x0 + S_LC + hw1 * 0.48
        y_l_start = y_join + S_LC * 0.28
        slope_l = (x0 + w - x_l_start) / (-y_l_start)
        y_v = (XHEIGHT * slope_u) / (slope_u - slope_l)
        x_v = (x0 + w) + y_v * slope_l
        hw2 = S_LC * math.hypot(x0 + w - x_l_start, y_l_start) / y_l_start
        y_l_stem = ((x0 + S_LC) - (x0 + w - hw2)) / slope_l
        y_l_stem = max(S_LC * 0.6, min(y_join - S_LC * 0.3, y_l_stem))

        draw_poly(pen, [
            (x0, 0),
            (x0 + S_LC, 0),
            (x0 + S_LC, y_l_stem),
            (x0 + w - hw2, 0),
            (x0 + w, 0),
            (x_v, y_v),
            (x0 + w, XHEIGHT),
            (x0 + w - hw1, XHEIGHT),
            (x0 + S_LC, y_join),
            (x0 + S_LC, CAP + 25),
            (x0, CAP + 25),
        ])

    add_glyph("k", 435 + 2 * SB_LC - 8, g_k, [ord("k")])

    # l — Clean ascender vertical
    def g_l(pen):
        x0 = SB_LC + 20
        draw_rect(pen, x0, 0, x0 + S_LC, CAP + 25, ccw=True)

    add_glyph("l", S_LC + 2 * (SB_LC + 20), g_l, [ord("l")])

    # r — Architectural vertical + clean curving shoulder
    def g_r(pen):
        x0 = SB_LC
        w = 295.0
        r_out = 185.0
        cx = x0 + S_LC + r_out - S_LC * 0.55
        cy = XHEIGHT + OV_LC - r_out
        ang_o = math.acos(max(-0.98, min(0.98, ((x0 + S_LC) - cx) / r_out)))
        ang_end = 0.40 * math.pi
        pen.moveTo(pt(x0, 0))
        pen.lineTo(pt(x0 + S_LC, 0))
        pen.lineTo(pt(x0 + S_LC, cy))
        emit_arc(pen, cx, cy, r_out - S_LC, r_out - HS_LC, math.pi, ang_end, steps=1)
        pen.lineTo(pt(cx + r_out * math.cos(ang_end), cy + r_out * math.sin(ang_end)))
        emit_arc(pen, cx, cy, r_out, r_out, ang_end, ang_o, steps=1)
        pen.lineTo(pt(x0 + S_LC, XHEIGHT))
        pen.lineTo(pt(x0, XHEIGHT))
        pen.closePath()

    add_glyph("r", 295 + 2 * SB_LC - 14, g_r, [ord("r")])

    # s — Geometric lowercase s
    def g_s(pen):
        draw_s_glyph(pen, SB_LC, 0, 390.0, XHEIGHT, S_LC, HS_LC, OV_LC)

    add_glyph("s", 390 + 2 * SB_LC, g_s, [ord("s")])

    # t — Clean architectural Futura/Bauhaus t (flat cross + crisp vertical)
    def g_t(pen):
        x0 = SB_LC - 14
        stem_x = x0 + 60.0
        w = 245.0
        y_b0 = XHEIGHT - HS_LC
        draw_poly(pen, [
            (stem_x, 0),
            (stem_x + S_LC, 0),
            (stem_x + S_LC, y_b0),
            (x0 + w, y_b0),
            (x0 + w, XHEIGHT),
            (stem_x + S_LC, XHEIGHT),
            (stem_x + S_LC, CAP - 55),
            (stem_x, CAP - 55),
            (stem_x, XHEIGHT),
            (x0, XHEIGHT),
            (x0, y_b0),
            (stem_x, y_b0),
        ])

    add_glyph("t", 245 + 2 * (SB_LC - 14), g_t, [ord("t")])

    # u — Inverted architectural arch + right stem
    def g_u(pen):
        x0 = SB_LC
        w = 465.0
        r_out = (w - S_LC * 0.45) / 2.0
        cx = x0 + r_out
        cy = -OV_LC + r_out
        r_in = max(12.0, r_out - S_LC)
        dx_o = (x0 + w - S_LC) - cx
        ang_o = -math.acos(max(-0.98, min(0.98, dx_o / r_out)))

        pen.moveTo(pt(x0, XHEIGHT))
        pen.lineTo(pt(x0, cy))
        emit_arc(pen, cx, cy, r_out, r_out, -math.pi, ang_o, steps=2)
        pen.lineTo(pt(x0 + w - S_LC, 0))
        pen.lineTo(pt(x0 + w, 0))
        pen.lineTo(pt(x0 + w, XHEIGHT))
        pen.lineTo(pt(x0 + w - S_LC, XHEIGHT))
        pen.lineTo(pt(x0 + w - S_LC, cy))
        emit_arc(pen, x0 + S_LC + r_in, cy, r_in, r_out - HS_LC, 0.0, -math.pi, steps=2)
        pen.lineTo(pt(x0 + S_LC, XHEIGHT))
        pen.closePath()

    add_glyph("u", 465 + 2 * SB_LC, g_u, [ord("u")])

    # v — Flat-cut nadir echoing V/A
    def g_v(pen):
        w = 475.0
        x0 = SB_LC - 18
        nadir_w = max(S_LC * 1.40, S_LC + 22)
        cx = x0 + w / 2.0
        dx = (w - nadir_w) / 2.0
        hw = S_LC * math.hypot(dx, XHEIGHT) / XHEIGHT
        inner_y = max(HS_LC * 1.15, XHEIGHT * (2.0 * hw - nadir_w) / (2.0 * dx))
        draw_poly(pen, [
            (cx - nadir_w / 2.0, 0),
            (cx + nadir_w / 2.0, 0),
            (x0 + w, XHEIGHT),
            (x0 + w - hw, XHEIGHT),
            (cx, inner_y),
            (x0 + hw, XHEIGHT),
            (x0, XHEIGHT),
        ])

    add_glyph("v", 475 + 2 * (SB_LC - 18), g_v, [ord("v")])

    # w — Architectural lowercase double-v with balanced stroke
    def g_w(pen):
        w = 735.0
        x0 = SB_LC - 16
        cx = x0 + w / 2.0
        nadir_w = S_LC * 1.28
        peak_w = S_LC * 1.28
        x_l = x0 + w * 0.265
        x_r = x0 + w * 0.735
        dx_out = (x_l - nadir_w / 2.0) - x0
        hw_out = (S_LC * 0.94) * math.hypot(dx_out, XHEIGHT) / XHEIGHT
        dx_in = (cx - peak_w / 2.0) - (x_l + nadir_w / 2.0)
        hw_in = (S_LC * 0.94) * math.hypot(dx_in, XHEIGHT) / XHEIGHT
        y_nadir_in = max(S_LC * 1.05, XHEIGHT * (hw_out + hw_in - nadir_w) / (dx_out + dx_in))
        x_nadir_in_l = (x_l + nadir_w / 2.0 - hw_in) + (y_nadir_in / XHEIGHT) * dx_in
        x_nadir_in_r = x0 + w - (x_nadir_in_l - x0)
        y_peak_in = min(XHEIGHT - S_LC * 1.05, XHEIGHT * (1.0 - (2.0 * hw_in - peak_w) / (2.0 * dx_in)))

        draw_poly(pen, [
            (x_l - nadir_w / 2.0, 0),
            (x_l + nadir_w / 2.0, 0),
            (cx, y_peak_in),
            (x_r - nadir_w / 2.0, 0),
            (x_r + nadir_w / 2.0, 0),
            (x0 + w, XHEIGHT),
            (x0 + w - hw_out, XHEIGHT),
            (x_nadir_in_r, y_nadir_in),
            (cx + peak_w / 2.0, XHEIGHT),
            (cx - peak_w / 2.0, XHEIGHT),
            (x_nadir_in_l, y_nadir_in),
            (x0 + hw_out, XHEIGHT),
            (x0, XHEIGHT),
        ])

    add_glyph("w", 735 + 2 * (SB_LC - 16), g_w, [ord("w")])

    # x — Merged architectural cross
    def g_x(pen):
        w = 450.0
        x0 = SB_LC - 12
        cx = x0 + w / 2.0
        cy = XHEIGHT / 2.0
        hw = S_LC * 1.25
        for _ in range(4):
            dx = w - hw
            hw = S_LC * math.hypot(dx, XHEIGHT) / XHEIGHT
        dx = w - hw
        dy_n = XHEIGHT * (hw / (2.0 * dx))
        dx_n = hw / 2.0
        draw_poly(pen, [
            (x0, 0),
            (x0 + hw, 0),
            (cx, cy - dy_n),
            (x0 + w - hw, 0),
            (x0 + w, 0),
            (cx + dx_n, cy),
            (x0 + w, XHEIGHT),
            (x0 + w - hw, XHEIGHT),
            (cx, cy + dy_n),
            (x0 + hw, XHEIGHT),
            (x0, XHEIGHT),
            (cx - dx_n, cy),
        ])

    add_glyph("x", 450 + 2 * (SB_LC - 12), g_x, [ord("x")])

    # y — Architectural diagonal v + straight descender
    def g_y(pen):
        w = 475.0
        x0 = SB_LC - 18
        # Right diagonal runs straight from (x0 + w, XHEIGHT) down to (x0 + 95, DESCENDER)
        dx_r = (x0 + w) - (x0 + 95.0)
        dy_r = XHEIGHT - DESCENDER
        hw_r = S_LC * math.hypot(dx_r, dy_r) / dy_r
        # Where right diagonal crosses y = 0:
        x_mid_r = (x0 + 95.0) + (-DESCENDER / dy_r) * dx_r
        # Left diagonal runs from (x0, XHEIGHT) to meet right diagonal cleanly near y = 0
        dx_l = x_mid_r - x0
        hw_l = S_LC * math.hypot(dx_l, XHEIGHT) / XHEIGHT
        # Inner V meeting point:
        # Left inner: x = (x0 + hw_l) + (XHEIGHT - y)*(dx_l/XHEIGHT)
        # Right inner: x = (x0 + w - hw_r) - (XHEIGHT - y)*(dx_r/dy_r)
        s_l = dx_l / XHEIGHT
        s_r = dx_r / dy_r
        dy_in = ((x0 + w - hw_r) - (x0 + hw_l)) / (s_l + s_r)
        y_in = XHEIGHT - dy_in
        x_in = (x0 + hw_l) + dy_in * s_l
        # Outer left meets right inner edge at y_bot_j:
        # Left outer: x = x0 + (XHEIGHT - y)*s_l
        # Right inner: x = (x0 + w - hw_r) - (XHEIGHT - y)*s_r
        dy_out = ((x0 + w - hw_r) - x0) / (s_l + s_r)
        y_out = XHEIGHT - dy_out
        x_out = x0 + dy_out * s_l

        draw_poly(pen, [
            (x0 + 95.0 - hw_r, DESCENDER),
            (x0 + 95.0, DESCENDER),
            (x0 + w, XHEIGHT),
            (x0 + w - hw_r, XHEIGHT),
            (x_in, y_in),
            (x0 + hw_l, XHEIGHT),
            (x0, XHEIGHT),
            (x_out, y_out),
        ])

    add_glyph("y", 475 + 2 * (SB_LC - 18), g_y, [ord("y")])

    # z — Crisp architectural lowercase z
    def g_z(pen):
        w = 435.0
        x0 = SB_LC
        dy = XHEIGHT - 2.0 * HS_LC
        hw = S_LC * 1.25
        for _ in range(5):
            dx = w - hw
            hw = S_LC * math.hypot(dx, dy) / dy
        draw_poly(pen, [
            (x0, 0),
            (x0 + w, 0),
            (x0 + w, HS_LC),
            (x0 + hw, HS_LC),
            (x0 + w, XHEIGHT - HS_LC),
            (x0 + w, XHEIGHT),
            (x0, XHEIGHT),
            (x0, XHEIGHT - HS_LC),
            (x0 + w - hw, XHEIGHT - HS_LC),
            (x0, HS_LC),
        ])

    add_glyph("z", 435 + 2 * SB_LC, g_z, [ord("z")])

    # =========================================================================
    # ARCHITECTURAL LINING NUMERALS 0-9 (Cap Height 700, Monospace-friendly width)
    # =========================================================================
    NUM_W = 540.0
    NUM_ADV = 640.0

    # 0 — Sleek tall architectural oval
    def g_0(pen):
        cx = NUM_ADV / 2.0
        cy = CAP / 2.0
        rx = 268.0
        ry = CAP / 2.0 + OV
        draw_ellipse(pen, cx, cy, rx, ry, ccw=True)
        draw_ellipse(pen, cx, cy, rx - S, ry - HS, ccw=False)

    add_glyph("zero", NUM_ADV, g_0, [ord("0")])

    # 1 — Crisp architectural 1 with clean top horizontal serif-bar
    def g_1(pen):
        cx = NUM_ADV / 2.0 + 25.0
        x_r = cx + S / 2.0
        x_l = cx - S / 2.0
        flag = 135.0
        draw_poly(pen, [
            (x_l, 0),
            (x_r, 0),
            (x_r, CAP),
            (x_l - flag, CAP),
            (x_l - flag, CAP - S),
            (x_l, CAP - S),
        ])

    add_glyph("one", NUM_ADV * 0.72, g_1, [ord("1")])

    # 2 — Geometric circular arch + crisp diagonal + flat base
    def g_2(pen):
        x0 = (NUM_ADV - NUM_W) / 2.0
        x1 = x0 + NUM_W
        r = 232.0
        cx = (x0 + x1) / 2.0 + 8.0
        cy = CAP + OV - r
        a_start = 0.96 * math.pi
        a_diag = -0.16 * math.pi
        px_out = cx + r * math.cos(a_diag)
        py_out = cy + r * math.sin(a_diag)
        dx = px_out - x0
        dy = py_out
        hw = S * math.hypot(dx, dy) / dy
        x_diag_in_bot = x0 + hw + (S / dy) * dx

        pen.moveTo(pt(x0, 0))
        pen.lineTo(pt(x1, 0))
        pen.lineTo(pt(x1, S))
        pen.lineTo(pt(x_diag_in_bot, S))
        pen.lineTo(pt(px_out, py_out))
        emit_arc(pen, cx, cy, r, r, a_diag, a_start, steps=2)
        pen.lineTo(pt(cx + (r - S) * math.cos(a_start), cy + (r - HS) * math.sin(a_start)))
        emit_arc(pen, cx, cy, r - S, r - HS, a_start, a_diag, steps=2)
        pen.lineTo(pt(x0, S))
        pen.closePath()

    add_glyph("two", NUM_ADV, g_2, [ord("2")])

    # 3 — Clean geometric double-arc 3
    def g_3(pen):
        x0 = (NUM_ADV - NUM_W) / 2.0
        x1 = x0 + NUM_W
        ym = CAP * 0.52
        r_bot = (ym + OV + HS / 2.0) / 2.0
        r_top = (CAP + OV - (ym - HS / 2.0)) / 2.0
        cy_bot = -OV + r_bot
        cy_top = CAP + OV - r_top
        cx_bot = x1 - r_bot
        cx_top = x1 - 14 - r_top
        a_top_s = 0.85 * math.pi
        a_bot_e = -0.85 * math.pi

        sin_t = (ym - cy_top) / r_top
        a_t_m = math.asin(max(-0.98, min(0.98, sin_t)))
        sin_b = (ym - cy_bot) / r_bot
        a_b_m = math.asin(max(-0.98, min(0.98, sin_b)))

        # Draw outer CCW starting from bottom-left end
        pen.moveTo(pt(cx_bot + r_bot * math.cos(a_bot_e), cy_bot + r_bot * math.sin(a_bot_e)))
        emit_arc(pen, cx_bot, cy_bot, r_bot, r_bot, a_bot_e, a_b_m, steps=2)
        pen.lineTo(pt(cx_top + r_top * math.cos(a_t_m), ym))
        emit_arc(pen, cx_top, cy_top, r_top, r_top, a_t_m, a_top_s, steps=2)
        # Inner top
        ir_t = max(12.0, r_top - S)
        ir_ty = max(12.0, r_top - HS)
        pen.lineTo(pt(cx_top + ir_t * math.cos(a_top_s), cy_top + ir_ty * math.sin(a_top_s)))
        emit_arc(pen, cx_top, cy_top, ir_t, ir_ty, a_top_s, -math.pi / 2.0, steps=2)
        pen.lineTo(pt(cx_bot - 45, ym + HS / 2.0))
        pen.lineTo(pt(cx_bot - 45, ym - HS / 2.0))
        ir_b = max(12.0, r_bot - S)
        ir_by = max(12.0, r_bot - HS)
        pen.lineTo(pt(cx_bot, ym - HS / 2.0))
        emit_arc(pen, cx_bot, cy_bot, ir_b, ir_by, math.pi / 2.0, a_bot_e, steps=2)
        pen.closePath()

    add_glyph("three", NUM_ADV, g_3, [ord("3")])

    # 4 — Sharp architectural geometric 4
    def g_4(pen):
        x0 = (NUM_ADV - NUM_W) / 2.0 - 20
        x1 = x0 + NUM_W + 40
        stem_r = x1 - 75.0
        stem_l = stem_r - S
        y_bar_bot = 165.0
        y_bar_top = y_bar_bot + S
        dx = stem_l - x0
        dy = CAP - y_bar_bot
        hw = S * math.hypot(dx, dy) / dy

        # Outer CCW
        draw_poly(pen, [
            (stem_l, 0),
            (stem_r, 0),
            (stem_r, y_bar_bot),
            (x1, y_bar_bot),
            (x1, y_bar_top),
            (stem_r, y_bar_top),
            (stem_r, CAP),
            (stem_l - hw * 0.25, CAP),
            (x0, y_bar_bot),
            (stem_l, y_bar_bot),
        ])
        x_top_left = stem_l - hw * 0.25
        dx_d = x_top_left - x0
        x_in_l = (x0 + hw) + (S / dy) * dx_d
        y_in_top = y_bar_bot + ((stem_l - (x0 + hw)) / dx_d) * dy
        if stem_l > x_in_l + 6 and y_in_top > y_bar_top + 6:
            draw_poly(pen, [
                (x_in_l, y_bar_top),
                (stem_l, y_in_top),
                (stem_l, y_bar_top),
            ])

    add_glyph("four", NUM_ADV, g_4, [ord("4")])

    # 5 — Crisp geometric top bar + vertical stem + circular belly
    def g_5(pen):
        x0 = (NUM_ADV - NUM_W) / 2.0 + 10
        x1 = x0 + NUM_W - 10
        w = x1 - x0
        r_b = 228.0
        cy = -OV + r_b
        cx = x1 - r_b
        y_top_b = cy + r_b
        a_end = -0.86 * math.pi
        # Stem descends from (x0 + 22, CAP) down to y_top_b - HS
        xs = x0 + 24.0
        pen.moveTo(pt(cx + r_b * math.cos(a_end), cy + r_b * math.sin(a_end)))
        emit_arc(pen, cx, cy, r_b, r_b, a_end, math.pi / 2.0, steps=3)
        pen.lineTo(pt(xs + S, y_top_b))
        pen.lineTo(pt(xs + S, CAP - S))
        pen.lineTo(pt(x1 - 24, CAP - S))
        pen.lineTo(pt(x1 - 24, CAP))
        pen.lineTo(pt(xs, CAP))
        pen.lineTo(pt(xs, y_top_b - HS))
        pen.lineTo(pt(cx, y_top_b - HS))
        emit_arc(pen, cx, cy, r_b - S, r_b - HS, math.pi / 2.0, a_end, steps=3)
        pen.closePath()

    add_glyph("five", NUM_ADV, g_5, [ord("5")])

    # 6 — Circular bottom bowl + crisp geometric diagonal/arch top
    def g_6(pen):
        x0 = (NUM_ADV - NUM_W) / 2.0
        cx = NUM_ADV / 2.0
        r = 240.0
        cy = r - OV
        # Draw clean closed 6: outer loop from top apex down left around bottom bowl
        # Simpler & super clean: circular bowl + tangent diagonal up to (cx + 125, CAP)
        # Tangency angle on left-top of bowl: 0.85 * pi
        a_t = 0.82 * math.pi
        tx = cx + r * math.cos(a_t)
        ty = cy + r * math.sin(a_t)
        x_top = cx + 95.0
        dx = x_top - tx
        dy = CAP - ty
        hw = S * math.hypot(dx, dy) / dy
        # Outer CCW: start at top-left of diagonal, down to tangency, full arc around bottom/right/top back to diag right edge
        # Find where right edge of diagonal meets bowl outer circle
        # Right edge of diagonal goes from (x_top + hw, CAP) parallel down-left
        # Better: start arc at angle a_join = 0.56*pi on top of bowl!
        a_j = 0.56 * math.pi
        jx = cx + r * math.cos(a_j)
        jy = cy + r * math.sin(a_j)

        pen.moveTo(pt(x_top - hw * 0.5, CAP))
        pen.lineTo(pt(tx, ty))
        emit_arc(pen, cx, cy, r, r, a_t, 2.0 * math.pi + a_j, steps=4)
        pen.lineTo(pt(x_top + hw * 0.5, CAP))
        pen.closePath()

        draw_ellipse(pen, cx, cy, r - S, r - HS, ccw=False)

    add_glyph("six", NUM_ADV, g_6, [ord("6")])

    # 7 — Razor-sharp geometric 7
    def g_7(pen):
        x0 = (NUM_ADV - NUM_W) / 2.0
        x1 = x0 + NUM_W
        x_bot = x0 + 135.0
        dx = x1 - x_bot
        hw = S * math.hypot(dx, CAP) / CAP
        x_top_in = (x1 - hw) - (S / CAP) * dx
        draw_poly(pen, [
            (x_bot - hw, 0),
            (x_bot, 0),
            (x1, CAP - S),
            (x1, CAP),
            (x0, CAP),
            (x0, CAP - S),
            (x_top_in, CAP - S),
        ])

    add_glyph("seven", NUM_ADV, g_7, [ord("7")])

    # 8 — Stacked architectural twin circles
    def g_8(pen):
        cx = NUM_ADV / 2.0
        ym = CAP * 0.52
        r_bot = (ym + OV + HS / 2.0) / 2.0
        r_top = (CAP + OV - (ym - HS / 2.0)) / 2.0
        cy_bot = -OV + r_bot
        cy_top = CAP + OV - r_top
        rx_bot = r_bot * 1.12
        rx_top = r_top * 1.06

        # Outer merged figure-8 CCW (no overlap!)
        sin_b = (ym - cy_bot) / r_bot
        a_b = math.asin(max(-0.98, min(0.98, sin_b)))
        sin_t = (ym - cy_top) / r_top
        a_t = math.asin(max(-0.98, min(0.98, sin_t)))

        pen.moveTo(pt(cx + rx_bot * math.cos(a_b), ym))
        pen.lineTo(pt(cx + rx_top * math.cos(a_t), ym))
        emit_arc(pen, cx, cy_top, rx_top, r_top, a_t, math.pi - a_t, steps=2)
        pen.lineTo(pt(cx - rx_bot * math.cos(a_b), ym))
        emit_arc(pen, cx, cy_bot, rx_bot, r_bot, math.pi - a_b, 2.0 * math.pi + a_b, steps=2)
        pen.closePath()

        # Inner counters CW
        draw_ellipse(pen, cx, cy_bot, rx_bot - S, r_bot - HS, ccw=False)
        draw_ellipse(pen, cx, cy_top, rx_top - S, r_top - HS, ccw=False)

    add_glyph("eight", NUM_ADV, g_8, [ord("8")])

    # 9 — Exact 180-degree rotation of 6
    def g_9(pen):
        cx = NUM_ADV / 2.0
        r = 240.0
        cy = CAP + OV - r
        a_t = -0.18 * math.pi
        tx = cx + r * math.cos(a_t)
        ty = cy + r * math.sin(a_t)
        x_bot = cx - 95.0
        dx = tx - x_bot
        dy = ty
        hw = S * math.hypot(dx, dy) / dy
        a_j = -0.44 * math.pi

        pen.moveTo(pt(x_bot + hw * 0.5, 0))
        pen.lineTo(pt(tx, ty))
        emit_arc(pen, cx, cy, r, r, a_t, 2.0 * math.pi + a_j, steps=4)
        pen.lineTo(pt(x_bot - hw * 0.5, 0))
        pen.closePath()

        draw_ellipse(pen, cx, cy, r - S, r - HS, ccw=False)

    add_glyph("nine", NUM_ADV, g_9, [ord("9")])

    # =========================================================================
    # PUNCTUATION & TYPOGRAPHIC SYMBOLS
    # =========================================================================
    dot_w = max(S * 1.15, 76.0)

    # . (period — crisp square/circle architectural dot)
    def g_period(pen):
        x0 = 75.0
        draw_rect(pen, x0, 0, x0 + dot_w, dot_w, ccw=True)

    add_glyph("period", dot_w + 150, g_period, [ord(".")])

    # , (comma)
    def g_comma(pen):
        x0 = 75.0
        draw_poly(pen, [
            (x0 + dot_w * 0.10, -110),
            (x0 + dot_w * 0.70, -110),
            (x0 + dot_w, 0),
            (x0 + dot_w, dot_w),
            (x0, dot_w),
            (x0, 0),
            (x0 + dot_w * 0.35, 0),
        ])

    add_glyph("comma", dot_w + 150, g_comma, [ord(",")])

    # · (middle dot — used in CAIRO · القاهرة)
    def g_middot(pen):
        cx = 160.0
        cy = CAP * 0.48
        r = max(S * 0.56, 40.0)
        draw_ellipse(pen, cx, cy, r, r, ccw=True)

    add_glyph("periodcentered", 320, g_middot, [0x00B7, 0x2022])

    # : (colon)
    def g_colon(pen):
        x0 = 75.0
        draw_rect(pen, x0, 0, x0 + dot_w, dot_w, ccw=True)
        draw_rect(pen, x0, XHEIGHT - dot_w, x0 + dot_w, XHEIGHT, ccw=True)

    add_glyph("colon", dot_w + 150, g_colon, [ord(":")])

    # ; (semicolon)
    def g_semi(pen):
        g_comma(pen)
        draw_rect(pen, 75.0, XHEIGHT - dot_w, 75.0 + dot_w, XHEIGHT, ccw=True)

    add_glyph("semicolon", dot_w + 150, g_semi, [ord(";")])

    # ! (exclam)
    def g_exclam(pen):
        cx = 135.0
        draw_rect(pen, cx - S / 2.0, dot_w + 80, cx + S / 2.0, CAP, ccw=True)
        draw_rect(pen, cx - dot_w / 2.0, 0, cx + dot_w / 2.0, dot_w, ccw=True)

    add_glyph("exclam", 270, g_exclam, [ord("!")])

    # ? (question)
    def g_question(pen):
        cx = 265.0
        r = 185.0
        cy = CAP + OV - r
        a_s = 0.92 * math.pi
        a_e = -0.35 * math.pi
        pen.moveTo(pt(cx - S / 2.0, dot_w + 80))
        pen.lineTo(pt(cx + S / 2.0, dot_w + 80))
        pen.lineTo(pt(cx + S / 2.0, cy - r * 0.42))
        pen.lineTo(pt(cx + r * math.cos(a_e), cy + r * math.sin(a_e)))
        emit_arc(pen, cx, cy, r, r, a_e, a_s, steps=2)
        pen.lineTo(pt(cx + (r - S) * math.cos(a_s), cy + (r - HS) * math.sin(a_s)))
        emit_arc(pen, cx, cy, r - S, r - HS, a_s, a_e, steps=2)
        pen.lineTo(pt(cx - S / 2.0, cy - r * 0.42 + 20))
        pen.closePath()
        draw_rect(pen, cx - dot_w / 2.0, 0, cx + dot_w / 2.0, dot_w, ccw=True)

    add_glyph("question", 530, g_question, [ord("?")])

    # - / – / — (hyphen, en-dash, em-dash)
    def make_dash(w_bar: float, adv: float):
        def fn(pen):
            x0 = (adv - w_bar) / 2.0
            cy = CAP * 0.46
            draw_rect(pen, x0, cy - HS / 2.0, x0 + w_bar, cy + HS / 2.0, ccw=True)
        return fn

    add_glyph("hyphen", 380, make_dash(260, 380), [ord("-"), 0x2010, 0x2011])
    add_glyph("endash", 580, make_dash(450, 580), [0x2013])
    add_glyph("emdash", 880, make_dash(740, 880), [0x2014])

    # ' / ’ / ‘ (quotes — crisp architectural wedge matching WINTER ’27!)
    def g_quote(pen):
        x0 = 75.0
        w_q = max(S * 0.92, 62.0)
        draw_poly(pen, [
            (x0 + w_q * 0.10, CAP - 195),
            (x0 + w_q * 0.68, CAP - 195),
            (x0 + w_q, CAP - 85),
            (x0 + w_q, CAP),
            (x0, CAP),
            (x0, CAP - 85),
            (x0 + w_q * 0.35, CAP - 85),
        ])

    add_glyph("quotesingle", 220, g_quote, [ord("'"), 0x2018, 0x2019])

    def g_quotedbl(pen):
        w_q = max(S * 0.85, 58.0)
        for dx in (65.0, 65.0 + w_q + 55.0):
            draw_poly(pen, [
                (dx + w_q * 0.10, CAP - 195),
                (dx + w_q * 0.68, CAP - 195),
                (dx + w_q, CAP - 85),
                (dx + w_q, CAP),
                (dx, CAP),
                (dx, CAP - 85),
                (dx + w_q * 0.35, CAP - 85),
            ])

    add_glyph("quotedbl", 360, g_quotedbl, [ord('"'), 0x201C, 0x201D])

    # + (plus — used in 1,560+!)
    def g_plus(pen):
        cx = 290.0
        cy = CAP * 0.46
        arm = 215.0
        draw_poly(pen, [
            (cx - S / 2.0, cy - arm),
            (cx + S / 2.0, cy - arm),
            (cx + S / 2.0, cy - HS / 2.0),
            (cx + arm, cy - HS / 2.0),
            (cx + arm, cy + HS / 2.0),
            (cx + S / 2.0, cy + HS / 2.0),
            (cx + S / 2.0, cy + arm),
            (cx - S / 2.0, cy + arm),
            (cx - S / 2.0, cy + HS / 2.0),
            (cx - arm, cy + HS / 2.0),
            (cx - arm, cy - HS / 2.0),
            (cx - S / 2.0, cy - HS / 2.0),
        ])

    add_glyph("plus", 580, g_plus, [ord("+")])

    # = (equal)
    def g_equal(pen):
        x0 = 75.0
        x1 = 505.0
        cy = CAP * 0.46
        gap = 85.0
        draw_rect(pen, x0, cy + gap / 2.0, x1, cy + gap / 2.0 + HS, ccw=True)
        draw_rect(pen, x0, cy - gap / 2.0 - HS, x1, cy - gap / 2.0, ccw=True)

    add_glyph("equal", 580, g_equal, [ord("=")])

    # / (slash)
    def g_slash(pen):
        draw_thick_segment(pen, 95, -60, 395, CAP + 30, S * 0.92)

    add_glyph("slash", 490, g_slash, [ord("/")])

    # ( and )
    def g_parenleft(pen):
        r = 560.0
        cx = 120.0 + r
        cy = CAP * 0.46
        a0 = math.pi - 0.28 * math.pi
        a1 = math.pi + 0.28 * math.pi
        draw_open_ring(pen, cx, cy, r, r, r - S * 0.92, r - S * 0.92, a0, a1)

    add_glyph("parenleft", 340, g_parenleft, [ord("(")])

    def g_parenright(pen):
        r = 560.0
        cx = 220.0 - r
        cy = CAP * 0.46
        a0 = -0.28 * math.pi
        a1 = 0.28 * math.pi
        draw_open_ring(pen, cx, cy, r, r, r - S * 0.92, r - S * 0.92, a0, a1)

    add_glyph("parenright", 340, g_parenright, [ord(")")])

    # & (architectural ampersand — clean geometric double-loop with crisp diagonal)
    def g_ampersand(pen):
        # Clean modernist architectural ampersand
        cx_b = 275.0
        r_b = 205.0
        cy_b = r_b - OV
        cx_t = 290.0
        r_t = 148.0
        cy_t = CAP + OV - r_t
        # Draw lower bowl open on right + upper bowl + diagonal crossing
        draw_open_ring(pen, cx_b, cy_b, r_b, r_b, r_b - S, r_b - HS, 0.35 * math.pi, 1.92 * math.pi)
        draw_open_ring(pen, cx_t, cy_t, r_t, r_t, r_t - S, r_t - HS, -0.35 * math.pi, 1.45 * math.pi)
        draw_thick_segment(pen, cx_t - r_t * 0.48, cy_t - r_t * 0.62, 575, 0, S * 0.96)
        draw_thick_segment(pen, 545, 290, cx_b + r_b * 0.55, cy_b - r_b * 0.60, S * 0.90)

    add_glyph("ampersand", 660, g_ampersand, [ord("&")])

    # % (percent)
    def g_percent(pen):
        draw_thick_segment(pen, 150, 0, 520, CAP, S * 0.88)
        r = 128.0
        draw_ellipse(pen, 175, CAP - r, r, r, ccw=True)
        draw_ellipse(pen, 175, CAP - r, r - S * 0.85, r - HS * 0.85, ccw=False)
        draw_ellipse(pen, 495, r, r, r, ccw=True)
        draw_ellipse(pen, 495, r, r - S * 0.85, r - HS * 0.85, ccw=False)

    add_glyph("percent", 670, g_percent, [ord("%")])

    # _ (underscore)
    def g_underscore(pen):
        draw_rect(pen, 40, -110, 520, -110 + HS, ccw=True)

    add_glyph("underscore", 560, g_underscore, [ord("_")])

    # | (bar)
    def g_bar(pen):
        draw_rect(pen, 120, -120, 120 + S * 0.8, CAP + 60, ccw=True)

    add_glyph("bar", 240 + S * 0.8, g_bar, [ord("|")])

    # =========================================================================
    # KERNING TABLE (Precision optical spacing for diagonals & MLAMEH signature pairs)
    # =========================================================================
    kern_pairs = {
        ("M", "L"): -10,
        ("L", "A"): -55,
        ("A", "M"): -30,
        ("M", "E"): -8,
        ("E", "H"): -8,
        ("A", "V"): -95,
        ("V", "A"): -95,
        ("A", "W"): -80,
        ("W", "A"): -80,
        ("A", "T"): -85,
        ("T", "A"): -85,
        ("A", "Y"): -90,
        ("Y", "A"): -90,
        ("F", "A"): -75,
        ("P", "A"): -75,
        ("L", "T"): -75,
        ("L", "V"): -85,
        ("L", "W"): -70,
        ("L", "Y"): -85,
        ("T", "O"): -45,
        ("O", "T"): -45,
        ("V", "O"): -55,
        ("O", "V"): -55,
        ("W", "O"): -45,
        ("O", "W"): -45,
        ("Y", "O"): -55,
        ("A", "C"): -35,
        ("A", "G"): -35,
        ("A", "O"): -35,
        ("A", "Q"): -35,
        ("C", "A"): -30,
        ("O", "A"): -35,
        ("T", "a"): -60,
        ("T", "e"): -60,
        ("T", "o"): -60,
        ("T", "r"): -50,
        ("T", "u"): -50,
        ("V", "a"): -55,
        ("V", "e"): -55,
        ("V", "o"): -55,
        ("W", "a"): -45,
        ("W", "e"): -45,
        ("W", "o"): -45,
        ("Y", "a"): -60,
        ("Y", "e"): -60,
        ("Y", "o"): -60,
        ("A", "t"): -45,
        ("A", "v"): -45,
        ("A", "w"): -40,
        ("A", "y"): -45,
        ("P", "a"): -30,
        ("P", "o"): -25,
        ("F", "a"): -35,
        ("F", "o"): -35,
        ("r", "a"): -18,
        ("r", "o"): -15,
        ("r", "e"): -15,
        ("v", "a"): -22,
        ("v", "o"): -20,
        ("w", "a"): -20,
        ("y", "a"): -22,
        ("y", "o"): -20,
        ("one", "one"): -40,
        ("seven", "period"): -70,
    }

    glyph_order = list(charstrings.keys())
    fb = FontBuilder(UPM, isTTF=False)
    fb.setupGlyphOrder(glyph_order)
    fb.setupCharacterMap(cmap)
    fb.setupCFF(
        psName=f"MlamehGeometric-{style_name}",
        fontInfo={
            "FullName": f"Mlameh Geometric {style_name}",
            "FamilyName": "Mlameh Geometric",
            "Weight": style_name,
        },
        charStringsDict=charstrings,
        privateDict={
            "defaultWidthX": 0,
            "nominalWidthX": 0,
        },
    )
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=ASCENDER, descent=DESCENDER)
    fb.setupNameTable(
        {
            "familyName": "Mlameh Geometric",
            "styleName": style_name,
            "uniqueFontIdentifier": f"MlamehGeometric-{style_name}-1.0",
            "fullName": f"Mlameh Geometric {style_name}",
            "psName": f"MlamehGeometric-{style_name}",
            "version": "Version 1.000",
            "copyright": "Bespoke Maison MLAMEH Cairo Typeface",
        }
    )
    fb.setupOS2(
        sTypoAscender=ASCENDER,
        sTypoDescender=DESCENDER,
        sTypoLineGap=0,
        usWinAscent=ASCENDER + 40,
        usWinDescent=abs(DESCENDER) + 40,
        sxHeight=XHEIGHT,
        sCapHeight=CAP,
        usWeightClass=weight_class,
        fsSelection=0x0040 if weight_class == 400 else 0x0000,
    )
    fb.setupPost()

    # Add OpenType GPOS kerning feature (universally supported in all modern browsers)
    valid_kern = {
        (a, b): v for (a, b), v in kern_pairs.items() if a in charstrings and b in charstrings
    }
    if valid_kern:
        fea_lines = ["feature kern {"]
        for (a, b), v in valid_kern.items():
            fea_lines.append(f"  pos {a} {b} {v};")
        fea_lines.append("} kern;")
        fb.addOpenTypeFeatures("\n".join(fea_lines))

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    otf_path = OUT_DIR / f"{filename_stem}.otf"
    woff_path = OUT_DIR / f"{filename_stem}.woff"

    fb.font.save(str(otf_path))

    # Also save WOFF (zlib compressed, universally supported in all browsers)
    tt = TTFont(str(otf_path))
    tt.flavor = "woff"
    tt.save(str(woff_path))
    tt.close()

    return otf_path, woff_path


def main():
    weights = [
        ("Light", 300, 56, "MlamehGeometric-Light"),
        ("Regular", 400, 78, "MlamehGeometric-Regular"),
        ("Medium", 500, 104, "MlamehGeometric-Medium"),
    ]
    for style_name, w_class, stroke, stem in weights:
        otf_path, woff_path = build_weight(style_name, w_class, stroke, stem)
        print(f"Built {style_name} (S={stroke}): {otf_path.name} ({otf_path.stat().st_size}B), {woff_path.name} ({woff_path.stat().st_size}B)")


if __name__ == "__main__":
    main()
