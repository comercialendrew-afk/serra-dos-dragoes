import sys,subprocess,numpy as np
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageDraw
def load(p): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout,np.float32)
def sheet(out,files,cols=8):
    with ThreadPoolExecutor(4) as ex: A=list(ex.map(load,files))
    w,h=190,120;W=Image.new('RGB',(cols*w,-(-len(files)//cols)*(h+16)));d=ImageDraw.Draw(W)
    for i,(p,a) in enumerate(zip(files,A)):
        N=1024;hop=max(64,(len(a)-N)//(w-4) or 64)
        f=np.array([np.abs(np.fft.rfft(a[k:k+N]*np.hanning(N))) for k in range(0,max(1,len(a)-N),hop)]).T
        db=np.clip((20*np.log10(f+1e-4)+45)/85,0,1);r=np.geomspace(1.5,480,h).astype(int)
        im=Image.fromarray((db[r][::-1]*255).astype(np.uint8)).resize((w-4,h));x,y=i%cols*w,i//cols*(h+16)
        W.paste(im,(x,y+14));d.text((x+2,y+1),f"{p.split('/')[-1][:-4]} {len(a)/44100:.1f}s",fill='yellow')
    W.save(out)
if __name__=='__main__':
    B='game-sound-effects/package/public/sounds/'
    import glob,re
    def g(*n): return [f for x in n for f in sorted(glob.glob(B+x))]
    sheet('c1.png',g('opengameart/roar-*','opengameart/zombie-*','opengameart/scream*','opengameart/breath*','opengameart/wing*','opengameart/hiss*','opengameart/campfire*','opengameart/ice-*','freesound/pig*','freesound/monkey*','freesound/wolf*','opengameart/thunder*','freesound/frying*','opengameart/cooking*','opengameart/bubbles*','opengameart/squish*','freesound/gasp*','freesound/burp*'))
    sheet('c2.png',g('opengameart/clang*','opengameart/hammer*','opengameart/wood_chop*','opengameart/chain*','opengameart/ground_slam*','opengameart/twig*','opengameart/wind-*','opengameart/whoosh*','sci-fi-sounds/thruster*','opengameart/spray*','freesound/matchstick*','freesound/trumpet*','opengameart/forest*','opengameart/crickets*','opengameart/frog*','opengameart/magic*','opengameart/spring*','impact-sounds/impactMetal_heavy_00[0-2]*','impact-sounds/impactPlate_heavy_00[0-2]*','impact-sounds/impactGlass_heavy_00[0-2]*','opengameart/drum-*','opengameart/water_flow*','freesound/porcelain*'))
