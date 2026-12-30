# Ten of the film's photographs as one strip of faces: black and white, 128 dots wide, every pair of eyes in the same place.
#   python album.py       (run in llm/) -> src/faces/faces.webp
import numpy as np
from PIL import Image, ImageOps, ImageFilter
R='src/eye/pics/'; Z=480
E=dict(cat=(152,268,318,252),fold=(145,233,348,235),kitten=(145,277,292,190),sphynx=(195,207,302,193),jaguar=(356,203,424,200),dog=(152,212,263,180),pug=(176,153,300,153),husky=(192,205,265,207),corgi=(320,180,385,175),fox=(205,306,357,282))
N=128; out=[]
for k,(x0,y0,x1,y1) in E.items():
    im=ImageOps.grayscale(Image.open(R+k+'.webp')).resize((Z,Z),Image.LANCZOS); a=np.asarray(im,float); p=240; a=np.pad(a,p,mode='reflect'); m=np.zeros_like(a); m[p:-p,p:-p]=255; im=Image.fromarray(a.astype(np.uint8)); mk=Image.fromarray(m.astype(np.uint8)).filter(ImageFilter.GaussianBlur(9)); mk=Image.fromarray(np.where(m>0,np.clip((np.asarray(mk,float)-127)*2,0,255),0).astype(np.uint8)); im=Image.composite(im,im.filter(ImageFilter.GaussianBlur(26)),mk)
    s=np.hypot(x1-x0,y1-y0)/(0.32*N*2); th=np.arctan2(y1-y0,x1-x0); c,q=np.cos(th)*s,np.sin(th)*s; X,Y=0.34*N*2,0.40*N*2
    im=im.transform((2*N,2*N),Image.AFFINE,(c,-q,x0+p-c*X+q*Y,q,c,y0+p-q*X-c*Y),Image.BICUBIC).resize((N,N),Image.LANCZOS); out.append(np.asarray(ImageOps.autocontrast(im,1),float))
A=np.stack(out); s=Image.fromarray(np.concatenate(list(A),0).astype(np.uint8)); s.save('src/faces/faces.webp',quality=80,method=6)
