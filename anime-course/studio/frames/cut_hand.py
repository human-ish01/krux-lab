import cv2,numpy as np
im=cv2.imread('/mnt/project-files/anime-course/frames/frame-02.png');im=cv2.resize(im,(1920,1080),interpolation=cv2.INTER_AREA)
k=2.5 # preview px -> 1920
x0,y0,x1,y1=[int(v*k) for v in(535,0,768,290)]
c=im[y0:y1,x0:x1];h,w=c.shape[:2]
m=np.full((h,w),cv2.GC_PR_BGD,np.uint8)
def P(p,v):cv2.fillPoly(m,[np.array([[int(a*k)-x0,int(b*k)-y0] for a,b in p])],v)
P([(600,0),(768,0),(768,65),(745,65),(700,65),(668,190),(640,248),(618,245),(612,275),(570,280),(550,215),(562,145),(610,75)],cv2.GC_PR_FGD)
P([(625,5),(740,5),(738,30),(700,55),(620,38)],cv2.GC_FGD)
P([(640,60),(680,60),(660,140),(630,190),(590,230),(575,240),(565,200),(572,160),(610,115)],cv2.GC_FGD)
P([(712,62),(768,62),(768,205),(708,205)],cv2.GC_BGD)
P([(535,0),(595,0),(595,60),(545,140),(540,290),(535,290)],cv2.GC_BGD)
P([(690,80),(708,80),(708,290),(650,290),(650,240),(680,150)],cv2.GC_BGD)
cv2.grabCut(c,m,None,np.zeros((1,65)),np.zeros((1,65)),6,cv2.GC_INIT_WITH_MASK)
a=((m==1)|(m==3)).astype(np.uint8)*255
n,l,s,_=cv2.connectedComponentsWithStats(a);a=(l==1+s[1:,4].argmax()).astype(np.uint8)*255
Y,X=np.mgrid[:h,:w];a[(Y>(672+(X-15)*.19)-2)|((Y>668)&(X>136))]=0
hole=np.zeros_like(a);cv2.fillPoly(hole,[np.array([[205,430],[243,426],[238,470],[214,540],[208,590],[196,606],[172,575],[160,540],[162,505],[178,462]])],255)
g=c.astype(int);a[(hole>0)&(g[...,2]-g[...,0]<22)]=0
soft=cv2.GaussianBlur(a,(0,0),1.1)
cv2.imwrite('hand.png',np.dstack([c,soft]))
d=cv2.dilate(a,np.ones((11,11)));M=np.zeros(im.shape[:2],np.uint8);d[(Y>(672+(X-15)*.19)-3)]=0;M[y0:y1,x0:x1]=d
bg=im.astype(np.float32).copy()
for y in range(y1):
    xs=np.where(M[y])[0]
    if not len(xs):continue
    a_,b_=xs[0],xs[-1]+1
    L=bg[y,max(0,a_-14):a_-2].mean(0);R=bg[y,b_+2:b_+14].mean(0) if b_<1890 else L
    if y<175 : R=L
    t=np.linspace(0,1,b_-a_)[:,None];bg[y,a_:b_]=np.where(M[y,a_:b_,None]>0,L*(1-t)+R*t,bg[y,a_:b_])
bg=bg.clip(0,255).astype(np.uint8)
sm=cv2.GaussianBlur(bg,(0,0),3);bg=np.where(M[...,None]>0,sm,bg)
# fingertips over the plate rim: fill properly there

cv2.imwrite('bg2.jpg',bg,[1,93])
f=cv2.imread('/mnt/project-files/anime-course/frames/frame-01.png');cv2.imwrite('f1.jpg',cv2.resize(f,(1920,1080),interpolation=cv2.INTER_AREA),[1,93])
mg=np.full((h,w,3),(180,60,180),np.uint8);al=soft[...,None]/255.;v=(c*al+mg*(1-al)).astype(np.uint8)
cv2.imwrite('look.jpg',cv2.hconcat([v,bg[y0:y1,x0:x1]]));print(x0/1.875,y0/1.875,w/1.875,h/1.875)
