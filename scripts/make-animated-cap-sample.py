# Generates public/samples/animated-cap-sample.glb
# Run: /Applications/Blender.app/Contents/MacOS/Blender -b --python scripts/make-animated-cap-sample.py
import bpy
import math
import os

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "public", "samples", "animated-cap-sample.glb")
FPS = 24
DURATION_FRAMES = 24  # about 1 s

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.unit_settings.system = 'METRIC'
scene.unit_settings.scale_length = 1.0
scene.render.fps = FPS
scene.frame_start = 0
scene.frame_end = DURATION_FRAMES

def material(name, color, metallic, roughness):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = color
    b.inputs["Metallic"].default_value = metallic
    b.inputs["Roughness"].default_value = roughness
    return m

# Bottle: cylinder 0.06 m dia, 0.10 m tall, base at z=0 (Blender Z-up).
bpy.ops.mesh.primitive_cylinder_add(radius=0.03, depth=0.10, vertices=64, location=(0, 0, 0.05))
bottle = bpy.context.object
bottle.name = "Bottle"
bottle.data.materials.append(material("BottleGlass", (0.55, 0.75, 0.85, 1), 0.0, 0.1))

# Neck: narrower cylinder on top of the bottle, 0.02 m dia, 0.02 m tall.
bpy.ops.mesh.primitive_cylinder_add(radius=0.01, depth=0.02, vertices=48, location=(0, 0, 0.11))
neck = bpy.context.object
neck.name = "Neck"
neck.parent = bottle
neck.matrix_parent_inverse = bottle.matrix_world.inverted()
neck.data.materials.append(bottle.data.materials[0])

# Cap: separate node, origin on the cap axis at its base. Open pose sits 0.05 m above the neck.
CAP_H = 0.025
CLOSED_Z = 0.12            # cap base rests on the neck top
OPEN_Z = CLOSED_Z + 0.05
bpy.ops.mesh.primitive_cylinder_add(radius=0.014, depth=CAP_H, vertices=48, location=(0, 0, 0))
cap = bpy.context.object
cap.name = "Cap"
# Move geometry so the object origin is the cap base centre.
for v in cap.data.vertices:
    v.co.z += CAP_H / 2
cap.data.materials.append(material("CapGold", (0.79, 0.64, 0.15, 1), 1.0, 0.3))

cap.location = (0, 0, OPEN_Z)
cap.keyframe_insert(data_path="location", frame=0)
cap.location = (0, 0, CLOSED_Z)
cap.keyframe_insert(data_path="location", frame=DURATION_FRAMES)

action = cap.animation_data.action
action.name = "Close"  # default Bezier interpolation; exported as a single clip named "Close"

os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format='GLB',
    export_animations=True,
    export_animation_mode='ACTIONS',
    export_draco_mesh_compression_enable=False,
    export_apply=True,
    export_yup=True,
)
print("WROTE", os.path.abspath(OUT))
