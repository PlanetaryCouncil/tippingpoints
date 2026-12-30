# reefs.npy: WRI Reefs at Risk Revisited polygons, any cell touched
import glob,numpy as np,shapefile
from rasterio import features,warp
from rasterio.transform import from_origin
f=glob.glob('reef/Base_Data/Reefs/reef_500_poly.shp')[0];crs=open(f[:-3]+'prj').read();r=shapefile.Reader(f,encoding='latin-1')
o=np.zeros((1024,2048),bool);P=np.concatenate([np.asarray(s.points)[:,:2] for s in r.iterShapes() if s.shapeType])
x,y=warp.transform(crs,'EPSG:4326',P[:,0],P[:,1]);x=np.array(x);y=np.array(y);x=(x+180)%360-180
o[np.clip(((90-y)*2048/360).astype(int),0,1023),((x+180)*2048/360).astype(int)%2048]=True
np.save('reefs.npy',o);print(len(P),o.sum(),y.min(),y.max())
