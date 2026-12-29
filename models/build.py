import bpy, math, sys
sys.path.append("/usr/lib/python3/dist-packages")
from pathlib import Path
root = Path(__file__).resolve().parents[1]
(root / "public").mkdir(exist_ok=True)
bpy.ops.object.select_all(action="SELECT")
bpy.ops.object.delete()
def metal(name, rgb):
    mat = bpy.data.materials.new(name)
    mat.diffuse_color = (*rgb, 1)
    mat.use_nodes = True
    mat.node_tree.nodes.get("Principled BSDF").inputs["Base Color"].default_value = (*rgb,1)
    return mat
brass = metal("Ochre enamel", (.95,.39,.03))
steel = metal("Iron", (.035,.065,.08))
aqua = metal("Gauge", (.12,.85,.92))
def pipe(location,radius,length,mat,angle=0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=16,radius=radius,depth=length,location=location,rotation=(0,angle,0))
    bpy.context.object.data.materials.append(mat)
pipe((0,0,.8),.33,1.6,brass)
for z in (.12,.4,1.45,1.61):
    pipe((0,0,z),.38,.085,steel)
pipe((0,0,1.74),.18,.35,steel)
pipe((.32,0,1.9),.15,.92,brass,math.pi/2)
pipe((.72,0,1.76),.16,.42,steel)
pipe((0,0,2.16),.08,.48,steel)
pipe((0,0,2.42),.4,.08,brass)
for i in range(5):
    pipe((0,.33,.6+i*.14),.055,.08,aqua)
bpy.ops.wm.save_as_mainfile(filepath=str(root/'models/pump.blend'))
bpy.ops.export_scene.gltf(filepath=str(root/'public/pump.glb'),export_format='GLB')
