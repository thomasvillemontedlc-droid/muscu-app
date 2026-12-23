"""Rend le camp en 3D (île, bâtiments, trouvailles) avec Blender.

    pip install bpy
    python scripts/camp/render.py <dossier de sortie> [nom ...]

Puis node scripts/camp/vers-webp.mjs <dossier> pour écrire public/camp/.
Même caméra et même lumière partout : les images se posent les unes sur les
autres (voir src/components/CampScene.jsx, qui utilise la même projection).
"""
import math
import random
import sys

import bpy

ELEVATION = 40  # degrés, repris dans CampScene.jsx
SPRITE = 4.4  # largeur d'une image de bâtiment, en unités de la scène
LOOT = 2.2
ISLAND = 13.8

MATS = {}


def mat(color, rough=0.75, metal=0.0, glow=0.0):
    key = (color, rough, metal, glow)
    if key in MATS:
        return MATS[key]
    rgb = [int(color[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    rgb = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in rgb] + [1]
    m = bpy.data.materials.new(color)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = rgb
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if glow:
        b.inputs['Emission Color'].default_value = rgb
        b.inputs['Emission Strength'].default_value = glow
    MATS[key] = m
    return m


def done(color, bevel=0.03, smooth=False, rot=None, **kw):
    o = bpy.context.object
    o.data.materials.append(mat(color, **kw))
    if rot:
        o.rotation_euler = [math.radians(a) for a in rot]
    if bevel:
        b = o.modifiers.new('b', 'BEVEL')
        b.width = bevel
        b.segments = 2
    if smooth:
        bpy.ops.object.shade_smooth()
    return o


def box(x, y, z, w, d, h, color, bevel=0.03, rot=None, **kw):
    """Pavé posé à la hauteur z (z = dessous)."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x, y, z + h / 2))
    bpy.context.object.scale = (w, d, h)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return done(color, bevel, rot=rot, **kw)


def cyl(x, y, z, r, h, color, r2=None, n=24, bevel=0.02, rot=None, **kw):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r, radius2=r if r2 is None else r2, depth=h, location=(x, y, z + h / 2))
    return done(color, bevel, rot=rot, **kw)


def ball(x, y, z, r, color, scale=(1, 1, 1), low=False, rot=None, **kw):
    if low:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r, location=(x, y, z))
    else:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=r, location=(x, y, z))
    bpy.context.object.scale = scale
    return done(color, 0, smooth=not low, rot=rot, **kw)


def ring(x, y, z, r, thick, color, rot=None, **kw):
    bpy.ops.mesh.primitive_torus_add(major_radius=r, minor_radius=thick, location=(x, y, z))
    return done(color, 0, smooth=True, rot=rot, **kw)


def mesh(verts, faces, color, **kw):
    m = bpy.data.meshes.new('m')
    m.from_pydata(verts, [], faces)
    o = bpy.data.objects.new('m', m)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.objects.active = o
    return done(color, 0.02, **kw)


def gable(x, y, z, w, d, h, color, axis='x'):
    """Toit à deux pans, faîte le long de l'axe donné."""
    a, b = w / 2, d / 2
    if axis == 'x':
        v = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (-a, 0, h), (a, 0, h)]
        f = [(0, 1, 5, 4), (2, 3, 4, 5), (1, 2, 5), (3, 0, 4), (3, 2, 1, 0)]
    else:
        v = [(-a, -b, 0), (a, -b, 0), (a, b, 0), (-a, b, 0), (0, -b, h), (0, b, h)]
        f = [(1, 2, 5, 4), (3, 0, 4, 5), (0, 1, 4), (2, 3, 5), (3, 2, 1, 0)]
    return mesh([(x + p[0], y + p[1], z + p[2]) for p in v], f, color)


def window(x, y, z, side, w=0.26, h=0.32, color='#ffd873'):
    """Fenêtre éclairée sur la face +x ou +y (les deux visibles)."""
    if side == 'x':
        box(x, y, z, 0.05, w + 0.1, h + 0.1, '#5b3d28', 0.01)
        box(x + 0.02, y, z + 0.05, 0.05, w, h, color, 0.01, glow=1.2)
    else:
        box(x, y, z, w + 0.1, 0.05, h + 0.1, '#5b3d28', 0.01)
        box(x, y + 0.02, z + 0.05, w, 0.05, h, color, 0.01, glow=1.2)


def door(x, y, z, side, w=0.4, h=0.6, color='#6e4427'):
    if side == 'x':
        box(x, y, z, 0.07, w, h, color, 0.02)
        ball(x + 0.05, y + w * 0.3, z + h / 2, 0.03, '#ffc531', metal=0.6, rough=0.3)
    else:
        box(x, y, z, w, 0.07, h, color, 0.02)
        ball(x + w * 0.3, y + 0.05, z + h / 2, 0.03, '#ffc531', metal=0.6, rough=0.3)


def dumbbell(x, y, z, s=1.0, axis='y', color='#33363f', bar='#c4c9d2'):
    rot = (90, 0, 0) if axis == 'y' else (0, 90, 0)
    off = (lambda t: (x, y + t)) if axis == 'y' else (lambda t: (x + t, y))
    L = 0.55 * s
    px, py = off(0)
    cyl(px, py, z - L, 0.05 * s, 2 * L, bar, rot=rot, metal=0.7, rough=0.3)
    for t, r in ((0.32, 0.26), (0.44, 0.2)):
        for k in (-1, 1):
            px, py = off(k * t * s)
            cyl(px, py, z - 0.05 * s, r * s, 0.1 * s, color, rot=rot)


def flag(x, y, z, h, color):
    cyl(x, y, z, 0.025, h, '#e9e4d8', n=10, bevel=0)
    mesh([(x, y, z + h), (x, y + 0.42, z + h - 0.13), (x, y, z + h - 0.27)], [(0, 1, 2)], color)


def tree(x, y, s=1.0, color='#4f9e3c', z=0):
    cyl(x, y, z, 0.07 * s, 0.4 * s, '#7a4e2c', n=8, bevel=0)
    for i, (r, h) in enumerate(((0.38, 0.55), (0.3, 0.5), (0.2, 0.42))):
        cyl(x, y, z + (0.28 + i * 0.28) * s, r * s, h * s, color, r2=0.02, n=8, bevel=0)


def bush(x, y, s=1.0, color='#5fae48', z=0):
    for dx, dy, r in ((0, 0, 0.2), (0.17, 0.05, 0.15), (-0.08, 0.16, 0.14)):
        ball(x + dx * s, y + dy * s, z + r * s * 0.7, r * s, color, low=True)


def rock(x, y, s=1.0, z=0):
    ball(x, y, z + 0.08 * s, 0.2 * s, '#a7abb0', (1, 0.8, 0.65), low=True)


# --- Bâtiments, trois allures : modeste, solide, grandiose ---

WALL, STONE, STONE2, WOOD, WOOD2 = '#efe3c8', '#b9b6ae', '#98958f', '#9a6a3f', '#744a2a'


def plot():
    box(0, 0, 0, 2.3, 2.3, 0.08, '#c9a26a')
    for a, b in ((-1, -1), (1, -1), (1, 1), (-1, 1)):
        cyl(a, b, 0, 0.05, 0.5, WOOD, n=8)
    for k in (-1, 1):
        box(k, 0, 0.36, 0.03, 2, 0.05, '#f2ead6', 0)
        box(0, k, 0.36, 2, 0.03, 0.05, '#f2ead6', 0)
    for i in range(3):
        box(-0.35, -0.3 + i * 0.02, 0.08 + i * 0.12, 0.9, 0.5, 0.11, WOOD if i % 2 else '#b98450')
    for i, (x, y, z) in enumerate(((0.5, 0.35, 0), (0.5, 0.62, 0), (0.24, 0.48, 0), (0.44, 0.48, 0.15))):
        box(x, y, 0.08 + z, 0.24, 0.22, 0.14, '#cf6f4e')


def push(stage):  # La Forge
    r = '#e2503f'
    box(0, 0, 0, 2.2, 2.1, 0.14, STONE2)
    h = 0.75 + stage * 0.12
    box(-0.15, -0.05, 0.14, 1.55, 1.5, h, STONE if stage > 1 else WALL)
    gable(-0.15, -0.05, 0.14 + h, 1.85, 1.8, 0.7, r, 'x')
    box(-0.6, -0.4, 0.14 + h, 0.42, 0.42, 1.0 + stage * 0.12, STONE2)
    box(-0.6, -0.4, 1.14 + h + stage * 0.12, 0.5, 0.5, 0.1, '#6f6c67')
    door(0.63, -0.3, 0.14, 'x', 0.42, 0.58)
    # Le feu de la forge
    box(-0.1, 0.7, 0.14, 0.6, 0.06, 0.5, '#4c3a33')
    box(-0.1, 0.73, 0.18, 0.44, 0.05, 0.34, '#ff8a2b', glow=5)
    # Enclume
    box(0.82, 0.72, 0.14, 0.24, 0.24, 0.2, WOOD2)
    box(0.82, 0.72, 0.34, 0.16, 0.2, 0.08, '#3b3f48', metal=0.6, rough=0.4)
    box(0.82, 0.72, 0.42, 0.2, 0.44, 0.1, '#4a4f5a', metal=0.6, rough=0.4)
    if stage >= 2:
        dumbbell(-0.05, -0.05, 0.14 + h + 0.98, 1.1, 'x')
        window(0.63, 0.32, 0.4, 'x')
        for i in range(3):
            cyl(0.9, -0.85 + i * 0.02, 0.14 + i * 0.09, 0.2, 0.08, '#33363f')
    if stage >= 3:
        box(-0.15, -0.95, 0.14, 1.2, 0.4, 0.55, STONE)
        gable(-0.15, -0.95, 0.69, 1.35, 0.55, 0.3, r, 'x')
        flag(0.55, -0.05, 0.14 + h + 0.55, 0.75, '#ffc531')
        for k in (-0.85, 0.95):
            cyl(0.98, k * 0.98, 0.14, 0.05, 0.62, WOOD2, n=8)
            ball(0.98, k * 0.98, 0.84, 0.11, '#ff9a35', glow=5)


def pull(stage):  # La Tour
    b = '#2f74d6'
    cyl(0, 0, 0, 1.08, 0.14, STONE2, n=32)
    h = 1.15 + stage * 0.27
    cyl(0, 0, 0.14, 0.74, h, WALL if stage == 1 else STONE, r2=0.64, n=20)
    top = 0.14 + h
    cyl(0, 0, top, 0.8, 0.16, STONE2, n=20)
    if stage == 1:
        cyl(0, 0, top + 0.16, 0.86, 0.8, b, r2=0.02, n=20)
    else:
        for i in range(10):
            a = i * math.tau / 10
            box(0.7 * math.cos(a), 0.7 * math.sin(a), top + 0.14, 0.2, 0.2, 0.22, STONE, rot=(0, 0, math.degrees(a)))
        cyl(0, 0, top + 0.1, 0.5, 0.4, STONE, n=16)
        cyl(0, 0, top + 0.5, 0.68, 0.85, b, r2=0.02, n=16)
        flag(0, 0, top + 1.25, 0.55, '#ffc531')
    door(0.72, 0, 0.14, 'x', 0.38, 0.55)
    window(0.68, 0, 0.98, 'x', 0.2, 0.3)
    window(0, 0.68, 0.98, 'y', 0.2, 0.3)
    # Barre de traction
    for k in (-0.38, 0.38):
        cyl(0.98 if k > 0 else 0.98, 0.72 + k * 0.7, 0, 0.045, 1.15, WOOD2, n=8)
    cyl(0.98, 0.72, 1.13 - 0.38, 0.03, 0.76, '#c4c9d2', rot=(90, 0, 0), metal=0.7, rough=0.3)
    if stage >= 3:
        for a in (200, 300):
            x, y = 0.92 * math.cos(math.radians(a)), 0.92 * math.sin(math.radians(a))
            cyl(x, y, 0, 0.32, 1.35, STONE, n=14)
            cyl(x, y, 1.35, 0.42, 0.6, b, r2=0.02, n=14)
        ring(0, 0, top + 0.08, 0.82, 0.05, '#ffc531', metal=0.7, rough=0.3)


def oval(z, rx, ry, h, color, x=0, y=0):
    o = cyl(x, y, z, 1, h, color, n=40, bevel=0)
    o.scale = (rx, ry, 1)
    return o


def legs(stage):  # Le Stade
    o = '#ef7f33'
    if stage >= 2:
        oval(0, 1.28, 1.08, 0.3 + 0.12 * stage, STONE2)
        oval(0.3 + 0.12 * stage, 1.28, 1.08, 0.05, '#f4efe2')
        oval(0.12, 1.1, 0.9, 0.24 + 0.12 * stage, '#d8d2c4')
    base = 0.36 + 0.12 * stage if stage >= 2 else 0
    oval(base, 1.02 if stage > 1 else 1.12, 0.82 if stage > 1 else 0.9, 0.06, o)
    oval(base + 0.02, 0.86, 0.66, 0.06, '#ffffff')
    oval(base + 0.03, 0.83, 0.63, 0.06, o)
    oval(base + 0.04, 0.62, 0.42, 0.07, '#63b344')
    # Haies et poteaux
    for a in (20, 70):
        x, y = 0.86 * math.cos(math.radians(a)), 0.66 * math.sin(math.radians(a))
        box(x, y, base + 0.05, 0.04, 0.26, 0.2, '#ffffff', 0.01, rot=(0, 0, a))
    # Tribune au fond
    for i in range(stage + 1):
        box(-0.95 - i * 0.14, 0, base * 0.6 + i * 0.17, 0.2, 1.1 + 0.15 * stage, 0.2, '#f4efe2' if i % 2 else '#2f74d6')
    top = base * 0.6 + (stage + 1) * 0.17
    if stage >= 2:
        for k in (-0.6, 0.6):
            cyl(-1.35, k, 0.3, 0.04, top + 0.55, STONE, n=8)
        box(-1.15, 0, top + 0.8, 0.75, 1.5, 0.07, o)
    if stage >= 3:
        for x, y in ((0.95, 0.75), (0.95, -0.75), (-0.75, 0.98), (-0.75, -0.98)):
            cyl(x, y, 0, 0.035, 1.6, '#d5d9df', n=8)
            box(x, y, 1.6, 0.1, 0.34, 0.2, '#fff6d0', glow=3, rot=(0, 0, 45))
        cyl(0, 0, base + 0.1, 0.12, 0.05, '#ffc531', metal=0.7, rough=0.3)
        cyl(0, 0, base + 0.15, 0.04, 0.14, '#ffc531', metal=0.7, rough=0.3)
        cyl(0, 0, base + 0.27, 0.05, 0.2, '#ffc531', r2=0.15, metal=0.7, rough=0.3)
    else:
        flag(0.9, -0.7, 0, 0.95, '#ffc531')


def core(stage):  # Le Temple
    p, m = '#8e59d1', '#f3ede0'
    steps = 2 + stage
    for i in range(steps):
        box(0, 0, i * 0.13, 2.3 - i * 0.18, 2.3 - i * 0.18, 0.13, m if i % 2 else '#dcd3c0')
    z = steps * 0.13
    h = 0.8 + 0.1 * stage
    s = 0.58
    box(-0.1, -0.1, z, 0.85, 0.85, h, '#d9cfe8')
    door(0.33, -0.1, z, 'x', 0.36, 0.6, '#5b3a86')
    n = 3 if stage == 1 else 4
    for i in range(n):
        t = -s + 2 * s * i / (n - 1)
        for x, y in ((s, t), (t, s), (-s, t), (t, -s)):
            cyl(x, y, z, 0.085, h, '#ffffff', n=14)
            box(x, y, z + h - 0.06, 0.22, 0.22, 0.08, m, 0.01)
    box(0, 0, z + h, 1.5, 1.5, 0.14, m)
    if stage < 3:
        gable(0, 0, z + h + 0.14, 1.55, 1.6, 0.52, p, 'x')
    else:
        box(0, 0, z + h + 0.14, 1.2, 1.2, 0.16, p)
        cyl(0, 0, z + h + 0.3, 0.5, 0.2, m)
        ball(0, 0, z + h + 0.48, 0.5, p, (1, 1, 0.95))
        cyl(0, 0, z + h + 0.93, 0.05, 0.3, '#ffc531', r2=0.01, metal=0.7, rough=0.3)
    if stage >= 2:
        for x, y in ((0.95, 0.95), (0.95, -0.95), (-0.95, 0.95)):
            cyl(x, y, 0.2, 0.07, 0.35, STONE)
            cyl(x, y, 0.55, 0.08, 0.1, '#ffc531', r2=0.17, metal=0.6, rough=0.3)
            ball(x, y, 0.74, 0.12, '#c58bff', (1, 1, 1.4), glow=4)


def sleep(stage):  # Le Refuge
    r = '#5563d6'
    box(0, 0, 0, 2.1, 2.1, 0.1, '#8a6a4a')
    h = 0.62 + 0.1 * stage
    for i in range(5):
        box(-0.15, -0.1, 0.1 + i * h / 5, 1.45, 1.35, h / 5 - 0.01, WOOD if i % 2 else '#ad7a49', 0.04)
    gable(-0.15, -0.1, 0.1 + h, 1.85, 1.75, 0.95, r, 'y' if stage == 1 else 'x')
    door(0.6, -0.4, 0.1, 'x', 0.36, 0.52, '#3a478f')
    window(0.6, 0.2, 0.32, 'x', 0.3, 0.26)
    window(-0.15, 0.6, 0.32, 'y', 0.34, 0.26)
    box(-0.6, -0.45, 0.1 + h, 0.24, 0.24, 1.0, STONE2)
    # Hamac
    for x, y in ((0.95, 0.25), (0.35, 0.95)):
        cyl(x, y, 0, 0.045, 0.62, WOOD2, n=8)
    ball(0.67, 0.62, 0.36, 0.42, '#f0f2ff', (1, 0.42, 0.24), rot=(0, 0, -49))
    if stage >= 2:
        # Enseigne en croissant de lune, face à la caméra
        out = [(0.32 * math.cos(math.radians(a)), 0.32 * math.sin(math.radians(a))) for a in range(60, 301, 15)]
        inn = [(0.13 + 0.25 * math.cos(math.radians(a)), 0.25 * math.sin(math.radians(a))) for a in range(270, 89, -15)]
        pts = [(0.62 - u * 0.707, -0.1 + u * 0.707, 0.1 + h + 1.2 + v) for u, v in out + inn]
        mesh(pts, [tuple(range(len(pts)))], '#ffe38a', glow=0.6)
        cyl(0.68, -0.16, 0.1 + h + 0.5, 0.03, 0.42, WOOD2, n=8)
        bush(0.85, -0.85, 0.9, '#6f86e0', 0.1)
    if stage >= 3:
        box(-0.15, -0.95, 0.1, 1.1, 0.5, 0.5, '#ad7a49')
        gable(-0.15, -0.95, 0.6, 1.3, 0.7, 0.36, r, 'x')
        box(0.05, 0.42, 0.1 + h + 0.22, 0.5, 0.5, 0.34, '#ad7a49')
        gable(0.05, 0.46, 0.1 + h + 0.56, 0.62, 0.66, 0.32, r, 'y')
        window(0.05, 0.68, 0.1 + h + 0.24, 'y', 0.24, 0.2)
        for i in range(4):
            ball(0.95, -0.55 + i * 0.27, 0.72 + 0.05 * abs(i - 1.5), 0.05, '#ffe38a', glow=6)


def food(stage):  # La Cantine
    g = '#22a884'
    box(0, 0, 0, 2.2, 2.2, 0.1, '#d8c9a8')
    h = 0.8 + 0.12 * stage
    box(-0.3, -0.1, 0.1, 1.25, 1.65, h, WALL)
    if stage == 1:
        gable(-0.3, -0.1, 0.1 + h, 1.5, 1.95, 0.6, g, 'y')
    else:
        gable(-0.3, -0.1, 0.1 + h, 1.5, 1.95, 0.75, g, 'y')
        cyl(-0.55, -0.55, 0.3 + h, 0.12, 0.85, '#d5d9df', n=14)
        cyl(-0.55, -0.55, 1.15 + h, 0.2, 0.14, '#d5d9df', r2=0.05, n=14)
    # Comptoir et auvent rayé
    box(0.55, -0.1, 0.1, 0.3, 1.4, 0.36, WOOD)
    for i in range(7):
        box(0.62, -0.7 + i * 0.2, 0.1 + h * 0.78, 0.72, 0.2, 0.05, g if i % 2 == 0 else '#ffffff', 0.005, rot=(0, 18, 0))
    for y in (-0.76, 0.56):
        cyl(0.92, y, 0.1, 0.03, h * 0.68, WOOD2, n=8)
    window(0.33, -0.1, 0.55, 'x', 0.7, 0.22)
    for i, c in enumerate(('#e2503f', '#ffb52e', '#6cbf45', '#e2503f', '#f08a3e')):
        ball(0.55, -0.6 + i * 0.25, 0.53, 0.08, c)
    # Cagettes
    box(0.25, 0.92, 0.1, 0.42, 0.3, 0.2, '#b98450')
    for i in range(6):
        ball(0.12 + (i % 3) * 0.13, 0.86 + (i // 3) * 0.13, 0.32, 0.075, '#ff8f2e' if i % 2 else '#6cbf45')
    if stage >= 2:
        box(-0.25, 0.95, 0.1, 0.36, 0.28, 0.2, '#b98450')
        for i in range(4):
            ball(-0.34 + (i % 2) * 0.16, 0.89 + (i // 2) * 0.13, 0.33, 0.085, '#e2503f')
        # Enseigne : une pomme géante
        ball(-0.3, 0.45, 1.08 + h, 0.3, '#e2503f', (1, 1, 0.92), rough=0.35)
        cyl(-0.3, 0.45, 1.3 + h, 0.025, 0.18, WOOD2, n=8)
        ball(-0.22, 0.53, 1.44 + h, 0.1, '#6cbf45', (1.3, 0.6, 0.3))
    if stage >= 3:
        for x, y in ((0.95, 0.85), (0.95, -0.98)):
            cyl(x, y, 0.1, 0.03, 0.72, '#ffffff', n=8)
            cyl(x, y, 0.7, 0.36, 0.2, g, r2=0.02, n=10)
            cyl(x, y, 0.38, 0.2, 0.04, WOOD, n=16)
        box(-0.95, -0.1, 0.1, 0.28, 1.5, 0.16, '#7a4e2c')
        for i in range(5):
            bush(-0.95, -0.68 + i * 0.29, 0.55, '#6cbf45', 0.26)


BUILDINGS = {'push': push, 'pull': pull, 'legs': legs, 'core': core, 'sleep': sleep, 'food': food}


# --- Trouvailles des coffres ---

def eyes(x, y, z, gap, r=0.035, side=1):
    """Deux yeux tournés vers la caméra (diagonale +x +y)."""
    for k in (-1, 1):
        dx, dy = -k * gap * 0.7, k * gap * 0.7
        ball(x + dx, y + dy, z, r, '#17181c', rough=0.2)


def lanternes():
    for x, y, h in ((-0.3, 0.3, 0.95), (0.3, -0.3, 0.75)):
        cyl(x, y, 0, 0.04, h, WOOD2, n=8)
        ball(x, y, h, 0.19, '#ff5a3c', (1, 1, 1.15), glow=2.2)
        cyl(x, y, h + 0.18, 0.1, 0.05, '#33363f')


def banc():
    for k in (-0.4, 0.4):
        box(0, k, 0, 0.36, 0.09, 0.26, '#33363f')
    for i in range(3):
        box(-0.13 + i * 0.14, 0, 0.26, 0.12, 1.15, 0.06, '#b98450')
    for i in range(2):
        box(-0.23, 0, 0.4 + i * 0.16, 0.05, 1.15, 0.12, '#b98450')


def feu():
    for i in range(9):
        a = i * math.tau / 9
        ball(0.4 * math.cos(a), 0.4 * math.sin(a), 0.06, 0.11, '#a7abb0', low=True)
    for a in (0, 60, 120):
        cyl(0, 0, -0.18, 0.06, 0.6, WOOD2, n=8, rot=(80, 0, a))
    for x, y, r, h, c in ((0, 0, 0.24, 0.75, '#ff6a1a'), (0.13, -0.08, 0.15, 0.48, '#ff8a2b'), (-0.08, 0.13, 0.15, 0.52, '#ff8a2b'), (0.16, 0.16, 0.14, 0.4, '#ffd23f')):
        cyl(x, y, 0.12, r, h, c, r2=0.01, n=10, bevel=0, glow=0.9)


def tente():
    gable(0, 0, 0, 1.05, 1.15, 0.85, '#ef7f33', 'x')
    mesh([(0.535, -0.24, 0.0), (0.535, 0.24, 0.0), (0.535, 0, 0.62)], [(0, 1, 2)], '#4a2a18')
    cyl(0.53, 0, 0, 0.025, 0.95, WOOD2, n=8)


def cerisier():
    cyl(0, 0, 0, 0.1, 0.6, '#6b4630', r2=0.06, n=10)
    random.seed(3)
    for x, y, z, r in ((0, 0, 0.98, 0.36), (0.27, 0.1, 0.82, 0.25), (-0.24, 0.16, 0.85, 0.26), (0.05, -0.27, 0.84, 0.25), (0.1, 0.25, 0.76, 0.2)):
        ball(x, y, z, r, random.choice(['#ffa6c9', '#ff93bd', '#ffbcd7']), low=True)
    for i in range(7):
        ball(random.uniform(-0.5, 0.5), random.uniform(-0.5, 0.5), 0.02, 0.035, '#ffa6c9')


def fontaine():
    cyl(0, 0, 0, 0.62, 0.2, STONE, n=28)
    cyl(0, 0, 0.17, 0.53, 0.05, '#59b9ee', n=28, rough=0.1)
    cyl(0, 0, 0.2, 0.09, 0.42, STONE, n=14)
    cyl(0, 0, 0.6, 0.12, 0.1, STONE, r2=0.32, n=24)
    cyl(0, 0, 0.68, 0.26, 0.04, '#59b9ee', n=24, rough=0.1)
    ball(0, 0, 0.84, 0.1, '#c5ebff', (1, 1, 1.6), rough=0.1)
    for i in range(6):
        a = i * math.tau / 6
        ball(0.36 * math.cos(a), 0.36 * math.sin(a), 0.42, 0.04, '#c5ebff', (1, 1, 2.6), rough=0.1)


def haltere():
    box(0, 0, 0, 0.6, 0.6, 0.16, STONE2)
    dumbbell(0, 0, 0.56, 1.25, 'y', '#c6ff3d', '#e9edf2')


def head(x, y, z, r, color):
    return ball(x, y, z, r, color)


def renard():
    o, w = '#f0772e', '#fff4e6'
    ball(-0.1, -0.1, 0.34, 0.24, o, (1.25, 1, 0.95), rot=(0, 0, 45))
    for x, y in ((0.1, -0.1), (-0.06, 0.1), (-0.3, -0.14), (-0.16, -0.3)):
        cyl(x, y, 0, 0.05, 0.24, '#5a3322', n=8)
    ball(0.17, 0.17, 0.58, 0.21, o)
    ball(0.33, 0.33, 0.53, 0.09, w, (1.2, 1, 0.8), rot=(0, 0, 45))
    ball(0.42, 0.42, 0.56, 0.035, '#17181c')
    eyes(0.32, 0.32, 0.63, 0.11)
    for k in (-1, 1):
        cyl(0.12 - k * 0.1, 0.12 + k * 0.1, 0.72, 0.08, 0.2, o, r2=0.01, n=8)
    ball(-0.42, -0.36, 0.48, 0.15, o, (1, 1, 1.7), rot=(0, -30, 45))
    ball(-0.5, -0.44, 0.7, 0.09, w, (1, 1, 1.3))


def hibou():
    cyl(0, 0, 0, 0.16, 0.42, WOOD2, n=10)
    b = '#8a6546'
    ball(0, 0, 0.74, 0.3, b, (1, 1, 1.2))
    ball(0.12, 0.12, 0.68, 0.23, '#e8d3b0', (1, 1, 1.15))
    for k in (-1, 1):
        x, y = 0.2 - k * 0.09, 0.2 + k * 0.09
        ball(x, y, 0.92, 0.105, '#fff4e6')
        ball(x + 0.065, y + 0.065, 0.92, 0.05, '#17181c', rough=0.2)
        cyl(-k * 0.15, k * 0.15, 1.02, 0.07, 0.18, b, r2=0.01, n=8)
        ball(-k * 0.23, k * 0.23, 0.7, 0.13, '#6e4e35', (0.6, 0.6, 1.6))
    cyl(0.3, 0.3, 0.8, 0.04, 0.1, '#ffb52e', r2=0.005, n=8, rot=(180, 0, 0))


def gorille():
    g = '#3c404b'
    ball(0, 0, 0.52, 0.36, g, (1, 1.15, 1.05), rot=(0, 0, 45))
    ball(0.13, 0.13, 0.52, 0.26, '#6b707d', (1, 1, 1))
    ball(0.16, 0.16, 0.98, 0.22, g)
    ball(0.27, 0.27, 0.94, 0.14, '#8d8f98', (1, 1, 0.85))
    eyes(0.35, 0.35, 1.0, 0.065, 0.03)
    for k in (-1, 1):
        ball(-k * 0.34, k * 0.34, 0.6, 0.17, g, (1, 1, 1.5))
        ball(-k * 0.34 + 0.1, k * 0.34 + 0.1, 0.22, 0.14, g, (1, 1, 1.3))
        ball(-k * 0.16 + 0.12, k * 0.16 + 0.12, 0.13, 0.14, g)


def couronne():
    cyl(0, 0, 0, 0.42, 0.3, STONE, n=20)
    cyl(0, 0, 0.3, 0.36, 0.12, '#7b2cbf', n=20)
    gold = dict(metal=0.85, rough=0.25)
    cyl(0, 0, 0.42, 0.29, 0.22, '#ffc531', r2=0.33, n=24, **gold)
    for i in range(6):
        a = i * math.tau / 6 + 0.26
        x, y = 0.31 * math.cos(a), 0.31 * math.sin(a)
        cyl(x, y, 0.62, 0.1, 0.26, '#ffc531', r2=0.01, n=8, **gold)
        ball(x * 1.05, y * 1.05, 0.9, 0.045, '#ff4f6d', rough=0.2)


def dragon():
    g, y_ = '#35b36b', '#ffe08a'
    ball(-0.05, -0.05, 0.42, 0.32, g, (1, 1, 1.1))
    ball(0.08, 0.08, 0.38, 0.25, y_)
    ball(0.17, 0.17, 0.92, 0.23, g)
    ball(0.35, 0.35, 0.86, 0.14, g, (1.1, 1, 0.8), rot=(0, 0, 45))
    eyes(0.32, 0.32, 1.0, 0.13, 0.045)
    for k in (-1, 1):
        cyl(0.05 - k * 0.12, 0.05 + k * 0.12, 1.06, 0.05, 0.24, y_, r2=0.01, n=8)
        ball(-k * 0.17 + 0.12, k * 0.17 + 0.12, 0.1, 0.12, g)
        a, b = -k * 0.25, k * 0.25
        mesh([(a * 0.6, b * 0.6, 0.72), (a * 2.5, b * 2.5, 1.2), (a * 2.5, b * 2.5, 0.72), (a * 1.8, b * 1.8, 0.6), (a * 0.8, b * 0.8, 0.36)], [(0, 1, 2, 3, 4)], '#ff8a2b')
    for i in range(4):
        ball(-0.32 - i * 0.12, -0.3 - i * 0.03, 0.2 - i * 0.03, 0.15 - i * 0.03, g)


LOOT_ITEMS = dict(lanternes=lanternes, banc=banc, feu=feu, tente=tente, cerisier=cerisier, fontaine=fontaine,
                  haltere=haltere, renard=renard, hibou=hibou, gorille=gorille, couronne=couronne, dragon=dragon)


def ile():
    """L'île : gx va vers y et gy vers x (voir CampScene.jsx)."""
    e = 9.4
    box(0, 0, -0.35, e, e, 0.35, '#74c24a', 0.18)
    box(0, 0, -0.95, e - 0.25, e - 0.25, 0.62, '#a8713d', 0.2)
    random.seed(8)
    for i in range(26):
        t = random.uniform(-4.2, 4.2)
        z = random.uniform(-0.85, -0.5)
        side = (4.5, t) if i % 2 else (t, 4.5)
        ball(side[0], side[1], z, random.uniform(0.12, 0.26), random.choice(['#8d5a2d', '#bf8850', '#a7abb0']), low=True)
    # Chemins : une place centrale et des allées vers les bâtiments
    # (chaque pavé à une hauteur différente : deux faces confondues font des trous noirs)
    for p, (gx, gy) in enumerate(((-2.9, -0.6), (-0.6, -2.9), (2.7, -1.5), (-1.5, 2.7), (2.6, 2.4))):
        n = 9
        for i in range(3, n):
            k = i / (n - 1)
            x, y = gy * k + random.uniform(-0.08, 0.08), gx * k + random.uniform(-0.08, 0.08)
            o = cyl(x, y, -0.02, random.uniform(0.24, 0.32), 0.04 + (p * 9 + i) * 0.0009, random.choice(['#e4cf9f', '#dcc48f']), n=9, bevel=0.01)
            o.rotation_euler[2] = random.uniform(0, 1)
    cyl(0, 0, -0.02, 1.35, 0.09, '#e4cf9f', n=28)
    # Mare
    o = cyl(0.3, -4.0, -0.01, 0.5, 0.04, '#4fb0e8', n=22, bevel=0, rough=0.1)
    o.scale = (1.3, 0.85, 1)
    for s, x, y in ((1.15, -4.2, -4.2), (0.95, -4.3, -3.3), (0.9, -3.3, -4.3), (0.8, -4.3, 2.9), (0.95, -4.2, 4.2), (0.9, 4.2, -4.2), (0.75, 3.3, -4.3)):
        tree(x, y, s, random.choice(['#4f9e3c', '#5cab43', '#438c36']))
    for x, y in ((4.2, 0.9), (4.3, 3.4), (1.2, 4.3), (-4.3, 0.2), (-1.1, -4.3)):
        bush(x, y, 0.95)
    for x, y in ((4.2, -1.4), (-2.3, 4.2), (1.2, -4.3)):
        rock(x, y, 1.1)
    for i in range(46):
        x, y = random.uniform(-4.4, 4.4), random.uniform(-4.4, 4.4)
        ball(x, y, 0.03, 0.045, random.choice(['#ffffff', '#ffe066', '#ff9ec4', '#8fd968', '#8fd968']), low=True)


def coffre():
    w = '#a8662f'
    box(0, 0, 0, 0.66, 0.95, 0.42, w)
    o = cyl(0, 0, 0.42 - 0.465, 0.33, 0.93, w, n=24, rot=(90, 0, 0))
    o.location.z = 0.44
    for k in (-0.36, 0.36):
        box(0, k, 0, 0.7, 0.1, 0.44, '#ffc531', metal=0.7, rough=0.3)
        o = cyl(0, k, 0, 0.35, 0.1, '#ffc531', n=24, rot=(90, 0, 0), metal=0.7, rough=0.3)
        o.location.z = 0.44
    box(0.34, 0, 0.32, 0.08, 0.2, 0.22, '#ffe38a', glow=1.5)


# --- Rendu ---

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    MATS.clear()
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = 48
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 4
    s.render.film_transparent = True
    s.view_settings.view_transform = 'Standard'
    s.render.image_settings.color_mode = 'RGBA'
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    w.node_tree.nodes['Background'].inputs['Color'].default_value = (0.62, 0.76, 1, 1)
    w.node_tree.nodes['Background'].inputs['Strength'].default_value = 0.75
    sun = bpy.data.lights.new('sun', 'SUN')
    sun.energy = 3.4
    sun.angle = 0.12
    sun.color = (1, 0.93, 0.8)
    so = bpy.data.objects.new('sun', sun)
    so.rotation_euler = (math.radians(42), math.radians(8), math.radians(78 + 90))
    s.collection.objects.link(so)
    return s


def shoot(s, path, width, px, py, aim, catcher=True):
    if catcher:
        bpy.ops.mesh.primitive_plane_add(size=12)
        bpy.context.object.is_shadow_catcher = True
    cam = bpy.data.cameras.new('c')
    cam.type = 'ORTHO'
    cam.ortho_scale = width * max(1, py / px)
    co = bpy.data.objects.new('c', cam)
    el = math.radians(ELEVATION)
    d = 30
    co.location = (d * math.cos(el) * math.sqrt(0.5), d * math.cos(el) * math.sqrt(0.5), aim + d * math.sin(el))
    co.rotation_euler = (math.radians(90 - ELEVATION), 0, math.radians(135))
    s.collection.objects.link(co)
    s.camera = co
    s.render.resolution_x, s.render.resolution_y = px, py
    s.render.filepath = path
    bpy.ops.render.render(write_still=True)


def main():
    argv = sys.argv[1:]
    out, only = argv[0], set(argv[1:])
    jobs = [('ile', ile, ISLAND, 1200, 1000, 0, False), ('chantier', plot, SPRITE, 380, 380, 1.1, True),
            ('coffre', coffre, 1.7, 260, 260, 0.35, True)]
    for name, make in BUILDINGS.items():
        for stage in (1, 2, 3):
            jobs.append((f'{name}-{stage}', lambda m=make, st=stage: m(st), SPRITE, 380, 380, 1.1, True))
    for name, make in LOOT_ITEMS.items():
        jobs.append((name, make, LOOT, 220, 220, 0.5, True))
    for name, make, width, px, py, aim, catcher in jobs:
        if only and name not in only:
            continue
        s = reset()
        make()
        shoot(s, f'{out}/{name}.png', width, px, py, aim, catcher)


main()
