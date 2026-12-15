"""Blender 4.3 headless. Pass the original 0.18 model directory after --.
Keep the original skin, material slots, pivots and animation binary intact.
"""
import bpy, bmesh, sys, json, struct
from pathlib import Path
from mathutils import Vector

def ref(d, i):
    a=d["accessors"][i]
    v=d["bufferViews"][a["bufferView"]]
    return a, v.get("byteOffset",0)+a.get("byteOffset",0), v.get("byteStride",12)

def finish(file):
    source=file.read_bytes()
    buf=bytearray(source)
    length=struct.unpack_from("<I",buf,12)[0]
    d=json.loads(buf[20:20+length])
    offset=28+length
    done=set()
    for mesh in d["meshes"]:
        for prim in mesh["primitives"]:
            attr=prim["attributes"]
            if attr["POSITION"] in done:continue
            done.add(attr["POSITION"])
            name=d["materials"][prim["material"]]["name"]
            actor=file.stem=="foreman"
            a,o,step=ref(d,attr["POSITION"])
            n,no,ns=ref(d,attr["NORMAL"])
            idx,io,_=ref(d,prim["indices"])
            assert idx["componentType"]==5123
            verts=[struct.unpack_from("<3f",buf,offset+o+i*step) for i in range(a["count"])]
            faces=list(struct.iter_unpack("<3H",buf[offset+io:offset+io+2*idx["count"]]))
            bm=bmesh.new()
            vv=[bm.verts.new(p) for p in verts]
            for tri in faces:bm.faces.new([vv[j] for j in tri])
            weld=bmesh.ops.find_doubles(bm,verts=vv,dist=.000001)["targetmap"]
            vv=[weld.get(v,v) for v in vv]
            bmesh.ops.weld_verts(bm,targetmap=weld)
            bm.normal_update()
            organic=actor and name in ("skin","denim","teal","blue","hair","tan","leather")
            amount=.27 if organic else .10 if actor else .055
            pts=[v for v in bm.verts if v.is_manifold and len(v.link_edges)>=3]
            for _ in range(2):
                bmesh.ops.smooth_vert(bm,verts=pts,factor=amount,use_axis_x=True,use_axis_y=True,use_axis_z=True)
            bm.normal_update()
            for i,v in enumerate(vv):
                before=Vector(verts[i])
                pt=before+(v.co-before).to_3d()
                if (pt-before).length>(.009 if actor else .006):
                    pt=before+(pt-before).normalized()*(.009 if actor else .006)
                old=Vector(struct.unpack_from("<3f",source,offset+no+i*ns))
                normal=old.lerp(v.normal,.88 if organic else .56 if actor else .24).normalized()
                struct.pack_into("<3f",buf,offset+o+i*step,*pt)
                struct.pack_into("<3f",buf,offset+no+i*ns,*normal)
            for key,fn in [("min",min),("max",max)]:
                points=list(struct.unpack_from("<3f",buf,offset+o+i*step) for i in range(len(vv)))
                a[key]=[fn(x) for x in zip(*points)]
            bm.free()
    header=json.dumps(d,separators=(",",":")).encode()
    header+=b" "*(-len(header)%4)
    result=buf[:12]+struct.pack("<I",len(header))+b"JSON"+header+buf[offset-8:]
    struct.pack_into("<I",result,8,len(result))
    dest=Path('models')/file.name
    dest.write_bytes(result)
    print(dest,len(done),len(result))

for key in ["foreman","arava","pikap"]:
    finish(Path(sys.argv[-1])/(key+".glb"))
