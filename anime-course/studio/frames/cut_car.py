import cv2,numpy as np
k=2.5;im=cv2.imread('04.png').astype(np.float32);st=cv2.imread('street.png').astype(np.float32)
x0,y0,x1,y1=[int(v*k) for v in (430,350,625,482)]
c=im[y0:y1,x0:x1].copy();s=st[y0:y1,x0:x1];a=np.load('car_a.npy');a[78:114,389:]=0
sh=(np.abs(c-np.array([105,80,82])).max(-1)<34).astype(np.uint8);print(c[250,110])
sh[:222]=0;sh[300:]=0;sh[:,432:]=0;sh[:,:40]=0
u=((a>0)|(sh>0)).astype(np.uint8);u=cv2.morphologyEx(u,cv2.MORPH_CLOSE,np.ones((7,7)))
hole=cv2.dilate(u,np.ones((13,13)))
fill=s.copy()
row=np.median(c[:,4:34],1);row=cv2.GaussianBlur(row[:,None],(1,31),8)
H,W=hole.shape;w=np.clip((np.arange(H)-92)/10,0,1)[:,None]*np.clip((345-np.arange(W))/50,0,1)[None]
low=np.clip((np.arange(H)-190)/40,0,1)[:,None]*np.ones(W);w=np.maximum(w,low)[...,None]
fill=fill*(1-w)+row*w
h=cv2.GaussianBlur(hole.astype(np.float32),(0,0),2.5)[...,None];h=np.maximum(h,hole[...,None]*1.)
im[y0:y1,x0:x1]=c*(1-h)+fill*h
D='/root/ac/episodes/s01e01-sharp/pictures/'
cv2.imwrite(D+'street.jpg',im.clip(0,255).astype(np.uint8),[1,90])
al=cv2.GaussianBlur(cv2.erode(u,np.ones((3,3))).astype(np.float32),(0,0),1.0)
cv2.imwrite(D+'street-car.png',np.dstack([c,al*255]).clip(0,255).astype(np.uint8))
print('box',x0/k,y0/k,(x1-x0)/k,(y1-y0)/k)
cv2.imwrite('cc.png',np.hstack([im[y0:y1,x0:x1],c*al[...,None]+np.array([255,0,255])*(1-al[...,None])]))
for n,o in(('05b','breakfast'),('06b','here')):cv2.imwrite(D+o+'.jpg',cv2.resize(cv2.imread(n+'.png'),(1920,1080),interpolation=cv2.INTER_AREA),[1,90])
