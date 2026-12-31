"""Run python verify.py with h5py and numpy. Pass a local NOAA file as the first argument to compare it too."""
import sys,json,hashlib
from pathlib import Path
def read(name):
    return json.loads((Path('data') / name).read_text())
manifest=read('manifest.json')
for file in manifest['files']:
    raw=(Path('data')/file['path']).read_bytes()
    assert hashlib.sha256(raw).hexdigest()==file['sha256'],file
    json.loads(raw)
atlas=read('atlas.json')
sources={s['id'] for s in atlas['sources']}
entries={entry['id']:entry for entry in atlas['entries']}
assert len(entries)==66
for group in ['entries','boundaries','locations','tours','currents']:
    for e in atlas[group]:
        assert set(e.get('sourceIds',[e.get('sourceId')]))<=sources
        for r in e.get('related',[]):assert e['id'] in entries[r]['related']
air=read('air.json')
norms=read('normals.json')['locations']
assert len(air['points'])==len(norms)==12
for pt,b in zip(air['points'],norms):
    assert pt['id']==b['id'] and len(b['normal'])==366
    assert pt['normal']==b['normal'][air['date'][5:]]
    assert abs(pt['temperature']-pt['normal']-pt['anomaly'])<.00001
ocean=read('ocean.json')
assert len(ocean['temperature'])==len(ocean['anomaly'])==64800
print('Valid JSON, hashes, references, links, daily air anomalies and grid sizes')
if len(sys.argv)>1:
    import h5py,numpy as np
    with h5py.File(sys.argv[1]) as f:
        assert str(f.attrs['time_coverage_start'].decode())[:10]==ocean['date']
        t,d=[f[k][0,0].astype(float) for k in ['sst','anom']]
        valid=(t>=-300)&(t<=4500)&(d!=-999)&(abs(d)<=1200)
        for k,a in [('temperature',t),('anomaly',d)]:
            cells=np.where(valid,a,0).reshape(180,4,360,4).sum(axis=(1,3))
            counts=valid.reshape(180,4,360,4).sum(axis=(1,3))
            expected=np.floor(cells/np.where(counts,counts,np.nan)+.5)/100
            expected=np.roll(expected[::-1],180,axis=1).ravel()
            np.testing.assert_allclose(expected,np.array(ocean[k],dtype=float),equal_nan=True)
            print(k,expected[64*360+129])
    print('All 64,800 cells match NOAA after aggregation')

areas={a['id']:a for a in atlas['areas']}
assert len(areas)==28 and all(a['sourceId'] is None or a['sourceId'] in sources for a in areas.values())
assert {a['maskIndex'] for a in areas.values()}==set(range(len(areas)))
assert all(site['areaId'] in areas for site in atlas['locations'])
links=atlas['interactions']
assert len({e['id'] for e in links})==len(links)
for e in links:
    assert e['sourceArea'] in areas and e['targetArea'] in areas
    assert e['sourceArea']!=e['targetArea'] and e['mechanism'].strip()
    assert set(e['assessmentSourceIds'])<=sources
    assert isinstance(e['veryLimitedEvidence'],bool)
    assert e['effect'] in ['Pushes towards tipping','Can steady it','Unclear effect']
    b=e['targetBounds']
    if b:
        assert -90<=b['south']<b['north']<=90
        assert -180<=b['west']<b['east']<=180
html=Path('index.html').read_text()
assert html.startswith('<!--\n'+Path('llms.txt').read_text()+'-->\n<!doctype html>')
print(f"Verified {len(areas)} area definitions, {len(links)} directional links and reviewer guide")
