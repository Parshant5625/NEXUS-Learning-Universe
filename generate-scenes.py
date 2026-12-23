from PIL import Image, ImageDraw
import imageio.v2 as io
import math, random
from pathlib import Path
root=Path(__file__).parent/'assets'
W,H=960,540
for name,sky,glow in [('ocean',(14,45,76),(255,178,112)),('ember',(70,25,45),(255,193,103)),('spirit',(31,22,72),(169,205,255))]:
    rng=random.Random(42)
    im=Image.new('RGB',(W,H)); d=ImageDraw.Draw(im)
    for y in range(H):
        a=y/H; d.line((0,y,W,y),fill=tuple(int(c*(1-a)+g*a*.48) for c,g in zip(sky,glow)))
    d.ellipse((650,45,830,225),fill=glow)
    for layer in range(4):
        base=280+layer*42; pts=[(x,base-rng.randint(0,100-layer*15)) for x in range(-30,W+60,45)]
        d.polygon(pts+[(W,H),(0,H)],fill=tuple(max(8,int(c*(.9-layer*.17))) for c in sky))
    # Original cel-shaded traveler, scarf, hair and coat.
    d.polygon([(690,540),(716,350),(760,315),(800,350),(850,540)],fill=(12,15,29))
    d.polygon([(760,325),(790,350),(808,540),(765,540)],fill=sky)
    d.polygon([(716,350),(690,440),(714,454),(749,367)],fill=(24,30,48))
    d.ellipse((735,250,797,326),fill=(219,167,139))
    d.polygon([(727,285),(730,251),(746,235),(756,247),(775,230),(797,247),(812,269),(790,264),(785,291),(772,270),(754,291),(745,274)],fill=(14,16,30))
    d.line((758,290,769,288),fill=(30,25,40),width=3)
    d.polygon([(735,318),(797,318),(805,336),(768,347),(697,329),(655,350),(675,320)],fill=glow)
    for i in range(110):
        x,y=rng.randrange(W),rng.randrange(260); d.ellipse((x,y,x+2,y+2),fill=glow)
    im.save(root/(name+'-cinematic.jpg'),quality=88)
    with io.get_writer(root/(name+'.mp4'),fps=24,codec='libx264',quality=6,macro_block_size=2,pixelformat='yuv420p') as writer:
        import numpy as np
        for f in range(96):
            a=2*math.pi*f/96; zoom=1.035+.015*math.sin(a); cw,ch=int(W/zoom),int(H/zoom); x=int((W-cw)*(.5+.35*math.cos(a))); y=(H-ch)//2
            frame=im.crop((x,y,x+cw,y+ch)).resize((W,H),Image.Resampling.BICUBIC); fd=ImageDraw.Draw(frame)
            for j in range(24):
                px=(j*137+f*3)%W; py=(j*73+int(12*math.sin(a+j)))%H; fd.ellipse((px,py,px+2,py+2),fill=glow)
            writer.append_data(np.asarray(frame))
    print(name, (root/(name+'.mp4')).stat().st_size,flush=True)
