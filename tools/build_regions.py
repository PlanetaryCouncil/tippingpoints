# Builds ../regions.js. Run from a working folder holding the downloads, not from the site root.
# Needs: numpy scipy shapely rasterio pyshp pillow
#   eco/   RESOLVE Ecoregions 2017      https://storage.googleapis.com/teow2016/Ecoregions2017.zip
#   perm/  Obu et al. 2018, PERZONES    https://doi.org/10.1594/PANGAEA.888600
#   pm/    PEATMAP, one folder per zip  https://archive.researchdata.leeds.ac.uk/251/  (run peat.py first)
#   ne_*.json  Natural Earth geojson    https://github.com/nvkelso/natural-earth-vector
#   (ne_50m_countries.json is ne_50m_admin_0_countries)
#   routes.json  [name, layer, points] for each entry of routes in currents.js
#   reef/  WRI Reefs at Risk Revisited  https://wriorg.s3.amazonaws.com/reefs/reefs_at_risk_revisited_base_data.zip  (run reefs.py first)
import json,base64,numpy as np,shapefile,re
from rasterio import features,warp
from rasterio.transform import from_origin
from scipy import ndimage as nd
from shapely.geometry import shape,Polygon,LineString,MultiPolygon,box
W,H=2048,1024;D=360/W;T=from_origin(-180,90,D,D)
lon=(np.arange(W)+.5)*D-180;lat=90-(np.arange(H)+.5)*D;LON,LAT=np.meshgrid(lon,lat)
Z=np.zeros((H,W),bool)
def ras(g,touch=False):
    g=[x for x in g if x]
    return features.rasterize([(x,1) for x in g],(H,W),transform=T,all_touched=touch,dtype='uint8').astype(bool) if g else Z.copy()
def gj(f):return json.load(open(f))['features']
def poly(*p):return ras([Polygon(p)])
def bx(a,b,c,d):return (LON>=a)&(LON<=c)&(LAT>=b)&(LAT<=d)
def km(mask,r): # grow by r km (latitude aware)
    pad=np.concatenate([mask[:,-200:],mask,mask[:,:200]],1);o=np.zeros_like(pad)
    ky=int(np.ceil(r/111/D))
    out=pad.copy()
    d=nd.distance_transform_edt(~pad,return_distances=False,return_indices=True)
    y,x=np.indices(pad.shape);dy=(y-d[0])*D*111;dx=(x-d[1])*D*111*np.cos(np.radians(LAT[:,:1]))
    return (np.hypot(dx,dy)<=r)[:,200:-200]
land=ras([f['geometry'] for f in gj('ne_50m_land.json')]);sea=~land
# ecoregions
r=shapefile.Reader('eco/Ecoregions2017.shp',encoding='latin-1');by={}
for i,x in enumerate(r.iterRecords()):by.setdefault((int(x['BIOME_NUM']),x['ECO_NAME'].strip()),[]).append(i)
import os,pickle,hashlib
C=pickle.load(open('cache.pkl','rb')) if os.path.exists('cache.pkl') else {}
def cached(k,fn):
    if k not in C:C[k]=fn();pickle.dump(C,open('cache.pkl','wb'))
    return C[k]
def bio(ns,f=lambda n:True,touch=False):
    sel=sorted(k for k in by if k[0] in ns and f(k[1]))
    return cached(hashlib.md5(repr((sel,touch)).encode()).hexdigest(),lambda:_bio(ns,f,touch))
def _bio(ns,f=lambda n:True,touch=False):return ras([r.shape(i).__geo_interface__ for (b,n),v in by.items() if b in ns and f(n) for i in v],touch)
rock=bio([11],lambda n:n=='Rock and Ice')
M={}
gl=gj('ne_10m_glaciated_areas.json')
nm=lambda f:f['properties'].get('name') or ''
greenland=ras([f['geometry'] for f in gl if 'Greenland' in nm(f)])
M['41']=greenland
ant=land&(LAT<-60);shelf=ras([f['geometry'] for f in gj('ne_50m_antarctic_ice_shelves_polys.json')])&(LAT<-60)
ice=ant|shelf
# Transantarctic divide, generalised: Ross side ~ 165E/-78 to pole to Filchner side ~ -40
tam=np.interp(LON,[-180,-170,-150,-120,-90,-65,-50,-40],[-83.6,-84.6,-86,-87,-85.8,-84,-82.8,-81])
west=ice&(((LON<-40)&(LAT>tam))|(shelf&(LON>158)&(LAT<-77)))
M['42']=west
basins=ice&~west&(poly((90,-60),(154,-60),(154,-72),(140,-76.5),(130,-75.5),(120,-74),(112,-71),(98,-70),(90,-68))|poly((-40,-74),(-15,-76.5),(-5,-79),(-8,-83),(-25,-84),(-40,-83.5))|poly((66,-67),(78,-67),(77,-71),(73,-75),(65,-75),(62,-72)))
M['44']=basins;M['43']=ice&~west&~basins
# permafrost, Obu 2018, reproject
def perm():
    p=shapefile.Reader('perm/UiO_PEX_PERZONES_5.0_20181128_2000_2016_NH.shp',encoding='latin-1')
    pt=from_origin(-6100000,4830000,5000,5000);ps=(2060,2730)
    g=[(s.shape.__geo_interface__,1) for s in p.iterShapeRecords() if s.record['EXTENT'] in('Cont','Discon')]
    arr=features.rasterize(g,ps,transform=pt,dtype='uint8')
    dst=np.zeros((H,W),'uint8');warp.reproject(arr,dst,src_transform=pt,src_crs='EPSG:3995',dst_transform=T,dst_crs='EPSG:4326',resampling=warp.Resampling.nearest)
    return dst
dst=cached('perm',perm)
M['45']=(dst>0)&land&~greenland
M['46']=km(ras([f['geometry'] for f in gl if not re.search('Greenland|Antarctic',nm(f))],True)&(LAT>-60)&~km(greenland,60),18)&land
# AMOC corridor from the atlas' own routes
R=json.load(open('routes.json'));M['47']=km(ras([LineString(q) for n,k,q in R if not re.search('Canary|recirc',n)],True),130)&sea
M['48']=poly((-59,54),(-55,60),(-52,63),(-44,60.5),(-40,63.5),(-33,65),(-27,63),(-21,60),(-18,56),(-24,53),(-32,51),(-41,50),(-49,51.5))&sea
M['49']=sea&~shelf&(LAT<-60)
M['50']=land&poly((-19,17),(-10,17.8),(0,17.5),(8,17),(14,15.5),(16.5,12.5),(15.5,9.5),(12.5,7.5),(10,5.5),(9,3),(-10,3),(-19,10))
M['51']=bio([1]);M['52']=bio([2]);M['53']=bio([6]);M['54']=bio([4,5])
M['55']=bio([11],lambda n:n!='Rock and Ice')&(LAT>52)&~greenland
M['56']=bio([7,8,9]);M['57']=bio([13])|bio([7],lambda n:'Sahelian' in n)
M['58']=(np.load('peat.npy')>.18)&land
M['59']=km(np.load('reefs.npy'),14)
M['60']=km(bio([14],touch=True),14)
coast=sea&km(land,45);co=lambda *b:np.any([bx(*x) for x in b],0)
M['61']=coast&co((-140,27,-113,60),(-170,51,-140,61),(-75,41,-52,50),(-10.5,43,-1,60),(4,58,31,71.5),(-82,-56,-66,-14),(-71,-55,-56,-42),(14,-35,20,-22),(114,-44,154,-31.5),(165,-48,179,-36),(138,34,149,46),(126,33,132,40),(-24.8,63,-13,67))
M['62']=coast&co((112,-36,130,-20),(133,-39,141,-31),(142,-20,154,-9),(-83.5,24,-79,31),(-98,18,-83,31),(-85,18,-74,24),(-6,30,36,46),(47,23,57,30.5),(38,-27,50,2),(95,-9,127,8),(-77,34,-69,43),(-18,10,-15,20))&~M['59']
lakes=[f['geometry'] for f in gj('ne_50m_lakes.json')];M['63']=km(ras(lakes,True),9)&land
# fisheries: cod shelf seas, <200 m
deep=ras([f['geometry'] for f in gj('ne_10m_bathymetry_K_200.json')]);sh=sea&~deep
M['64']=sh&co((-71,41,-46,61),(-9,51,9,62),(9,53,24,66),(16,68,56,77),(-26,63,-12,67.5))
dl=[(-90.3,29.8,90),(90,22.8,160),(31,31,95),(106,10,130),(107,20.6,70),(6,5,120),(-61.5,9,120),(4.8,43.6,40),(12.3,45,45),(29.3,45.1,55),(95.2,16.5,120),(68,24.3,110),(121,31.6,90),(118.8,37.6,70),(81.5,16.2,70),(-135,69,90),(127,72.8,120),(36.2,-18.6,70),(-50.5,-.5,130),(-114.8,31.9,45),(48,45.8,90),(113.3,22.7,60),(100.4,13.8,60),(.8,40.7,25)]
dm=Z.copy()
for a,b,c in dl:dm|=np.hypot((LON-a)*np.cos(np.radians(b)),LAT-b)*111<c
M['65']=dm&land
# linking components, not among the 25
M['ice']=sea&((LAT>79)|poly((-180,90),(-180,71),(-156,72),(-128,71.5),(-128,68),(-90,66),(-80,68),(-60,74),(-20,72.5),(-6,77),(10,80.5),(25,79),(45,77),(62,76),(80,72),(110,72.5),(140,71.5),(180,69.5),(180,90)))&~poly((-75,60),(-55,60),(-55,72),(-75,68))
e=np.where(LON<0,LON+360,LON);M['enso']=sea&(e>158)&(e<285)&(np.abs(LAT+.5)<np.interp(e,[158,175,200,250,272,285],[0,3,4.6,6,7,8]))
M['ism']=ras([f['geometry'] for f in gj('ne_50m_countries.json') if f['properties']['ADM0_A3'] in('IND','BGD','NPL','LKA')])&land
keys=[str(i) for i in range(41,66)]+['ice','enso','ism']
def tidy(m):
    m=m.copy();l,n=nd.label(m,np.ones((3,3)));s=nd.sum(m,l,range(1,n+1));s=np.r_[0,s];return m&(s[l]>=3)
out=[]
w=np.cos(np.radians(LAT))
total=w.sum();st={}
for k in keys:
    m=tidy(M[k]) if k not in('63','46') else M[k]
    M[k]=m;st[k]=round(float((m*w).sum()/total*510.1),2)
    f=m.ravel();ch=np.flatnonzero(np.diff(np.r_[0,f.astype('i1'),0]));d=np.diff(np.r_[0,ch])
    b=bytearray()
    for v in d.tolist():
        while v>127:b.append(v&127|128);v>>=7
        b.append(v)
    out.append(base64.b64encode(bytes(b)).decode())
print(st,{k:len(o)//1024 for k,o in zip(keys,out)},sum(map(len,out))//1024)
open('regions.js','w').write('// Generated masks, 2048 x 1024 equirectangular. One string per system: base64 varint run lengths, off first.\n// Order: tipping systems 41-65 of the inventory, then Arctic sea ice, ENSO, Indian summer monsoon.\nconst regionRuns=[\n'+',\n'.join("'"+o+"'" for o in out)+']\nconst regionArea='+json.dumps([st[k] for k in keys])+' // million km²\n')
from PIL import Image,ImageDraw
tiles=[]
base=np.where(land,70,25).astype('uint8')
sheet=Image.new('RGB',(4*620,7*310))
for i,k in enumerate(keys):
    a=np.stack([base]*3,-1);a[M[k]]=(255,140,60);t=Image.fromarray(a).resize((620,310),Image.BOX);ImageDraw.Draw(t).text((8,150),k,fill='white',font_size=26);sheet.paste(t,((i%4)*620,(i//4)*310))
sheet.save('sheet.png')
