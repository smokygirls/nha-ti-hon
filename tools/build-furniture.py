"""Run with blender -b -t 1 -P tools/build-furniture.py -- furniture-meshes.bin.gz."""
import gzip
import struct
import json
import math
from array import array
from pathlib import Path
from sys import argv
import bpy

COLORS = ('wood', 'fabric', 'accent', 'ivory', 'metal', 'water', 'deep', 'rose', 'leaf', 'glass')
models = {}
parts = []


def part(obj, material, smooth=False):
    for face in obj.data.polygons:
        face.use_smooth = smooth
    parts.append((obj, COLORS.index(material)))
    return obj


def box(x, y, z, w, d, h, material, radius=.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=(x+w/2, y+d/2, z+h/2))
    obj = bpy.context.object
    obj.scale = (w, d, h)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel = obj.modifiers.new('Rounded edges', 'BEVEL')
    bevel.width = min(radius, min(w, d, h)*.48)
    bevel.segments = 4
    bevel.harden_normals = True
    weighted = obj.modifiers.new('Weighted surface normals', 'WEIGHTED_NORMAL')
    weighted.keep_sharp = True
    return part(obj, material, True)


def ellipsoid(x, y, z, w, d, h, material):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=10, location=(x, y, z))
    obj = bpy.context.object
    obj.scale = (w/2, d/2, h/2)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return part(obj, material, True)


def cylinder(x, y, z, radius, height, material):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=radius, depth=height, location=(x,y,z+height/2))
    obj = bpy.context.object
    bevel = obj.modifiers.new('Rounded rims', 'BEVEL')
    bevel.segments = 3
    bevel.width = min(radius*.24, height*.2)
    bevel.harden_normals = True
    obj.modifiers.new('Weighted normals', 'WEIGHTED_NORMAL')
    return part(obj, material, True)


def feet(w, d, height, margin=.065):
    for x in (margin, w-margin-.075):
        for y in (margin, d-margin-.075):
            box(x,y,0,.075,.075,height,'wood',.019)


def sofa(w, d, h, count, chaise=False):
    deep = .86 if chaise else d
    feet(w,deep,.14)
    box(.028,.028,.12,w-.056,deep-.056,.247,'accent',.08)
    box(.068,.02,.26,w-.136,.245,h-.26,'accent',.10)
    width=(w-.32)/count
    for i in range(count):
        x=.16+i*width
        box(x,.247,.338,width-.012,deep-.255,.112,'fabric',.052)
        box(x+.016,.076,.47,width-.044,.218,h-.48,'fabric',.103)
    for x in (.006,w-.154):
        box(x,.17,.27,.148,deep-.198,.304,'accent',.065)
    if chaise:
        box(w-.81,.66,.115,.81,d-.66,.254,'accent',.084)
        box(w-.79,.672,.338,.767,d-.679,.112,'fabric',.053)
        box(w-.155,d-.22,0,.074,.074,.146,'wood',.018)


def bed(w,d,h,top,count,canopy=False):
    feet(w,d,.13)
    box(.025,.025,.095,w-.05,d-.05,.245,'wood',.065)
    box(.041,.10,.318,w-.082,d-.146,top-.32,'ivory',.085)
    box(.048,.585,top-.072,w-.096,d-.64,.072,'fabric',.034)
    box(.053,d-.49,top-.030,w-.106,.31,.044,'accent',.021)
    for i in range(count):
        width=(w-.22)/count
        box(.11+width*i,.226,top-.017,width-.032,.362,.105,'ivory',.049)
    box(.008,.013,0,w-.016,.104,.92 if canopy else h,'wood',.047)
    if canopy:
        for x in (.02,w-.084):
            for y in (.03,d-.092):
                box(x,y,0,.064,.064,h,'wood',.019)
            box(x,.036,h-.065,.064,d-.08,.056,'wood',.017)
        for y in (.03,d-.092):
            box(.027,y,h-.065,w-.054,.064,.056,'wood',.018)


def bath():
    w,d=1.68,.74
    feet(w,d,.108,.13)
    # Continuous ceramic shell, with a rolled lip and a recessed bowl.
    rings=[(.97,.72,.073),(1,.90,.24),(1,1,.531),(.965,.976,.57),(.873,.818,.558),(.813,.729,.492),(.69,.55,.222),(.52,.40,.196)]
    steps=40
    verts=[]
    for sx,sy,z in rings:
        for i in range(steps):
            angle=math.tau*i/steps
            c,s=math.cos(angle),math.sin(angle)
            verts.append((w/2+math.copysign(abs(c)**.68,c)*w/2*sx,d/2+math.copysign(abs(s)**.68,s)*d/2*sy,z))
    faces=[(j*steps+i,j*steps+(i+1)%steps,(j+1)*steps+(i+1)%steps,(j+1)*steps+i)
           for j in range(len(rings)-1) for i in range(steps)]
    faces.append(tuple(range((len(rings)-1)*steps,len(rings)*steps)))
    mesh=bpy.data.meshes.new('Ceramic shell')
    mesh.from_pydata(verts,[],faces)
    mesh.update()
    obj=bpy.data.objects.new('Ceramic shell',mesh)
    bpy.context.collection.objects.link(obj)
    bpy.context.view_layer.objects.active=obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode='OBJECT')
    part(obj,'ivory',True)
    cylinder(w*.73,d*.5,.197,.033,.012,'metal')
    box(.048,d*.44,.565,.12,.071,.042,'metal',.017)


def counter():
    feet(1.46,.77,.089)
    box(.028,.025,.064,1.404,.720,.81,'wood',.108)
    box(.111,.718,.181,.567,.05,.568,'accent',.025)
    box(.781,.718,.181,.567,.05,.568,'accent',.025)
    for x in (.44,.817):
        box(x,.745,.553,.142,.023,.029,'metal',.011)
    box(0,0,.86,1.46,.77,.07,'ivory',.032)


def rose():
    cylinder(.14,.14,0,.134,.051,'wood')
    cylinder(.14,.14,.05,.016,.24,'leaf')
    ellipsoid(.106,.15,.16,.08,.043,.031,'leaf')
    for i in range(5):
        a=i*math.tau/5
        ellipsoid(.14+math.cos(a)*.035,.14+math.sin(a)*.035,.291,.067,.059,.076,'rose')
    # Narrow raised highlights suggest the bell jar without an opaque volume.
    for x in (.036,.242):
        box(x,.145,.049,.012,.016,.249,'glass',.005)
    ellipsoid(.14,.146,.336,.179,.13,.02,'glass')
    ellipsoid(.14,.146,.361,.040,.04,.037,'glass')


def save_model(name, build):
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete(use_global=False)
    parts.clear()
    build()
    depsgraph=bpy.context.evaluated_depsgraph_get()
    vertices=array('h')
    indices=array('H')
    lookup={}
    for obj,mat in parts:
        evaluated=obj.evaluated_get(depsgraph)
        mesh=evaluated.to_mesh()
        mesh.calc_loop_triangles()
        for tri in mesh.loop_triangles:
            for loop in tri.loops:
                v=evaluated.matrix_world @ mesh.vertices[mesh.loops[loop].vertex_index].co
                normal=mesh.corner_normals[loop].vector
                row=tuple(round(n*1000) for n in (*v,*normal))+(mat,)
                if row not in lookup:
                    lookup[row]=len(lookup)
                    vertices.extend(row)
                indices.append(lookup[row])
        evaluated.to_mesh_clear()
    models[name]=[buf.tobytes() for buf in (vertices,indices)]
    print(name,len(lookup),len(indices)//3)


for name,builder in {
    'sofa':lambda:sofa(2,.9,.86,2),
    'armchair':lambda:sofa(.91,.89,.88,1),
    'sectional':lambda:sofa(2.55,1.62,.86,3,True),
    'bed':lambda:bed(1.6,2,.93,.64,2),
    'single':lambda:bed(.95,1.95,.76,.58,1),
    'canopyBed':lambda:bed(1.76,2.1,2.16,.60,2,True),
    'bathtub':bath,
    'roundIsland':counter,
    'roseDome':rose,
}.items():
    save_model(name,builder)

target=Path(argv[argv.index('--')+1])
header=json.dumps([(name,len(v),len(i)) for name,(v,i) in models.items()],separators=(',',':')).encode()
payload=struct.pack('<I',len(header))+header+b''.join(stream for pair in models.values() for stream in pair)
target.write_bytes(gzip.compress(payload,mtime=0))
