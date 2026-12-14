from pathlib import Path
exec(Path('art/shopfront.py').read_text().split("part('Stand')")[0])
part("Can")
C("teal",0,-.054,0,.594,.611,n=40)
for y in [-.353,.244]:C("silver",0,y,0,.615,.023,n=40)
for y in [-.288,.169]:C("ivory",0,y,0,.599,.066,n=40)
C('steel',0,.261,0,.543,.012,n=36)
C('teal',0,.274,0,.506,.015,n=36)
C('ivory',0,-.031,.291,.224,.035,'z',28)
for j in [-1,1]:
 R("teal",j*.037,-.019,.316,.033,.129,.014,.004,-j*.66)
 C("steel",j*.302,.129,0,.063,.042,'x')
 R("silver",j*.321,-.007,0,.014,.276,.016,.006)
for i in range(19):
 a=i*pi/18
 B('steel',.32*cos(a),-.131,.312*sin(a),.016,.015,.062,rot=(a,'Z'))
R("rubber",0,-.131,.311,.166,.03,.032,.012)
finish("paint")
