import sys,numpy as np
from PIL import Image
def go(src,dst,cx,cy,feather,r_out,guard):
    im=np.asarray(Image.open(src).convert('RGB')).copy()
    x0,x1,y0,y1=int(cx-guard),int(cx+guard),int(cy-guard),int(cy+guard)
    x0=max(x0,0);y0=max(y0,0)
    p=im[y0:y1,x0:x1].astype(np.float32);Y,X=np.mgrid[y0:y1,x0:x1].astype(np.float32)
    d=np.hypot(X-cx,Y-cy);u=(X-cx)/guard;v=(Y-cy)/guard
    A=np.stack([np.ones_like(u),u,v,u*v,u*u,v*v],-1)
    base=np.median(p[(d>r_out)],0)
    ok=(d>r_out)&(np.abs(p-base).max(-1)<14)
    fit=np.stack([A@np.linalg.lstsq(A[ok],p[ok][:,c],rcond=None)[0] for c in range(3)],-1)
    res=(p-fit)[ok]; rng=np.random.default_rng(1)
    fill=fit+rng.normal(0,min(res.std(),1.2),p.shape[:2]+(1,))
    a=np.clip((r_out-d)/feather,0,1)[...,None]
    im[y0:y1,x0:x1]=np.clip(p*(1-a)+fill*a,0,255).astype(np.uint8)
    Image.fromarray(im).save(dst); print(ok.mean(),res.std())
go('06.png','06b.png',388,524,90,300,385)
go('05.png','05b.png',309,378,26,140,200)
