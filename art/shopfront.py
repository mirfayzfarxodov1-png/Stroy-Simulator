# Run from project root with blender -b -P art/shopfront.py.
from pathlib import Path
exec(Path('art/studio.py').read_text().split("part('LegL'")[0].rsplit('for j in [-1,1]:',1)[0])
out=os.path.abspath('models')
def ring(c,x,y,z,r,t,n=32):
 for i in range(n):
  a=i*pi*2/n
  B(c,x+r*sin(a),y+r*cos(a),z,r*2*pi/n*1.02,t,t,rot=a)
part('Stand')
R('teal',0,.065,0,.78,.126,.50,.06)
R('ink',0,.021,0,.795,.045,.506,.022)
R('mint',0,.131,.025,.398,.046,.246,.02)
for i in range(3):C(['red','ivory','gold'][i],(i-1)*.093,.164,.077,.064,.026,n=12)
C('steel',0,.502,-.067,.089,.833)
C('coal',0,.36,-.067,.128,.435)
C('gold',0,.567,-.067,.137,.053)
part('Guard',0,1.23,0)
C('teal',0,1.23,-.129,.438,.351,'z',28)
E('mint',0,1.23,-.3,.42,.42,.187)
ring('teal',0,1.23,0,.584,.056,40)
ring('mint',0,1.23,.109,.579,.028,40)
ring('steel',0,1.23,.154,.411,.014,36)
for i in range(16):
 a=i*pi/8
 B('steel',.321*sin(a),1.23+.321*cos(a),.156,.012,.5,.011,rot=a)
 B('ink',.552*sin(a),1.23+.552*cos(a),.06,.018,.055,.194,rot=a)
C('teal',0,1.23,.164,.268,.063,'z',24)
C('gold',0,1.23,.203,.202,.017,'z',24)
for j in [-1,0,1]:B('ink',j*.044,1.23,.218,.022,.085,.007,rot=.4)
part('Rotor',0,1.23,0);parents['Rotor']='Guard'
for i in range(5):
 a=i*pi*.4
 E('pine' if i%2 else 'gold',.297*sin(a),1.23+.297*cos(a),.041,.25,.51,.079,a+.28,n=16)
finish('fan')
part('Pot')
C('oak',0,.26,0,.684,.48,n=32)
C('pine',0,.476,0,.753,.126,n=32)
C('leather',0,.54,0,.65,.03,n=32)
for y in [.058,.394]:C('honey',0,y,0,.697,.03,n=32)
for j in range(3):
 a=j*2.094;x=.22*cos(a);z=.22*sin(a)
 part('Stem'+str(j),x,.53,z)
 C('teal',x,.788,z,.029,.561,n=8)
 for i in [-1,1]:E('mint',x+i*.091,.817,z,.124,.327,.141,i*.84,n=8)
 for i in range(7):
  k=i*2*pi/7
  E('gold' if j!=1 else 'coral',x+.107*sin(k),1.102+.107*cos(k),z,.101,.176,.082,k,n=8)
 E('hair',x,1.102,z+.042,.151,.151,.078,n=10)
finish('flowers')
