# Original street groove and single clap, rendered with FluidSynth + TimGM6mb
import ctypes as c,subprocess,base64
lib=c.CDLL('libfluidsynth.so.3')
P=c.c_void_p
lib.new_fluid_settings.restype=lib.new_fluid_synth.restype=P
cfg=P(lib.new_fluid_settings())
s=P(lib.new_fluid_synth(cfg))
lib.fluid_synth_sfload(s,b'/usr/share/sounds/sf2/TimGM6mb.sf2',1)
for ch,inst in enumerate([4,33,26,11]):lib.fluid_synth_program_change(s,ch,inst)
def note(ch,n,v):lib.fluid_synth_noteon(s,ch,n,v)
def render(frames):
 a=c.create_string_buffer(frames*4)
 lib.fluid_synth_write_s16(s,frames,a,0,2,a,1,2)
 return a.raw
def encode(raw):
 r=subprocess.check_output(['ffmpeg','-loglevel','error','-f','s16le','-ar','44100','-ac','2','-i','-','-af','volume=6dB','-ar','24000','-ac','1','-b:a','64k','-f','mp3','-'],input=raw)
 return base64.b64encode(r).decode()
note(9,39,119)
clap=encode(render(20500))
track=b''
for bar in range(8):
 root,chord=[(38,[53,57,60,64]),(43,[53,59,62,69]),(36,[52,55,59,62]),(41,[52,57,60,67])][bar%4]
 for j in range(16):
  for ch in range(4):lib.fluid_synth_all_notes_off(s,ch)
  if j in (0,6,10):note(9,36,110)
  if j in (4,12):note(9,38,94)
  if j%2==0:note(9,42,53+j%4*9)
  if j in (0,3,6,8,10,14):note(1,root+(12 if j in (3,10) else 7 if j==14 else 0),96)
  if j in (0,7,11):
   for n in chord:note(0,n,68)
  if j in (2,6,10,14):
   for n in chord[1:]:note(2,n,49)
  if j in (1,4,7,9,12,15) and (j!=15 or bar%2):note(3,12+chord[(bar+j//3+bar//4)%4],66)
  track+=render(6300 if j%2==0 else 5700)
open('score.js','w').write('stroyTracks.street="'+encode(track)+'";\nstroyTracks.clap="'+clap+'";\n')
