import glob,os,numpy as np,shapefile
from multiprocessing import Pool
from rasterio import features,warp
from rasterio.transform import from_origin
P=2500;w,h=16040,5090
pt=from_origin(-20050000,6362500,P,P);T=from_origin(-180,90,360/2048,360/2048)
def one(f):
    r=shapefile.Reader(f,encoding='latin-1');a=np.zeros((h,w),'uint8')
    out,hole=[],[]
    for s in r.iterShapes():
        if not s.shapeType:continue
        q=np.asarray(s.points)[:,:2];ps=list(s.parts)+[len(q)]
        for i,j in zip(ps,ps[1:]):
            c=q[i:j]
            if j-i<4:continue
            o=c-c[0];ar=(o[:-1,0]*o[1:,1]-o[1:,0]*o[:-1,1]).sum()/2
            if abs(ar)>1e6:(hole if ar>0 else out).append({'type':'Polygon','coordinates':[c.tolist()]})
    if out:features.rasterize(((g,1) for g in out),out=a,transform=pt)
    if hole:features.rasterize(((g,0) for g in hole),out=a,transform=pt)
    d=np.zeros((1024,2048),'float32')
    warp.reproject(a.astype('float32'),d,src_transform=pt,src_crs=open(f[:-3]+'prj').read(),dst_transform=T,dst_crs='EPSG:4326',resampling=warp.Resampling.average)
    return f,d
if __name__=='__main__':
    fs=sorted(glob.glob('pm/*/*/*.shp'),key=os.path.getsize,reverse=True)
    t=0
    with Pool(min(4,os.cpu_count())) as p:
        for f,d in p.imap_unordered(one,fs,chunksize=1):print(f,round(float(d.sum()),1),flush=True);t=t+np.nan_to_num(d)
    np.save('peat.npy',np.clip(t,0,1))
