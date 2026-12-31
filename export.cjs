// Run with node export.cjs after editing the atlas. Use --check for CI.
const fs=require('node:fs'),assert=require('node:assert/strict')
const read=n=>fs.readFileSync(n,'utf8')
const source=[read('data.js'),read('currents.js').split('routes.forEach')[0],read('inventory.js').split('function item')[0],read('areas.js').split('const bits=')[0]].join('\n')
const {nodes,stories,boundaries,routes,refs,inventory,theme,kind,kinds,neighbours,areaSource,areaName,areaSpot,nodeArea,influence,signText}=Function(source+';return {nodes,stories,boundaries,routes,refs,inventory,theme,kind,kinds,neighbours,areaSource,areaName,areaSpot,nodeArea,influence,signText}')()
const id=i=>i<41?'feedback-'+(i+1):'tipping-'+(i-40)
const src=i=>'source-'+(i+1),site=i=>'site-'+(i+1)
const ripple=[3,4,6,15,16,5,2,7,10,12,13,39,38,31,21,22,23,24,25,26,27,29,30,32,33,34,35,1,14,17,20,28,36,37,8,9,11,18,19,40,41]
assert.equal(new Set(ripple).size,41)
const areaId=i=>i<25?id(41+i):'component-'+(i-24)
const bounds=b=>b?{south:b[0],north:b[1],west:b[2],east:b[3]}:null
const atlas={
 version:1,language:'en',coordinates:'WGS 84. Locations are examples. Current paths use longitude, latitude.',
 interpretation:'Related IDs are editorial cross-links, not predicted cascades. Confidence concerns tipping mechanisms at the stated scale. Inventories overlap.',
 areas:areaSource.map(([basis,ref],k)=>({id:areaId(k),name:areaName(k),lat:areaSpot(k)[0],lon:areaSpot(k)[1],maskIndex:k,basis,sourceId:ref==null?null:src(ref)})),
 interactionNotes:'Direction runs from sourceArea to targetArea. References cover the assessment as a whole. Review individual mechanisms against the original publications. A false veryLimitedEvidence flag does not imply high confidence.',
 interactions:influence.map(([a,b,sign,weak,mechanism,box],k)=>({id:'link-'+(k+1),sourceArea:areaId(a),targetArea:areaId(b),effect:signText[sign],veryLimitedEvidence:Boolean(weak),mechanism,targetBounds:bounds(box),assessmentSourceIds:[src(15),src(16)]})),
 sources:refs.map(([title,url],i)=>({id:src(i),title,url})),
 entries:inventory.map(([name,lat,lon,description,details],i)=>({id:id(i),name,lat,lon,description,category:kinds[kind(i)],group:theme(i),sourceId:src(i<41?11:12),locator:i<41?'Table 1, item '+ripple[i]:'Figure 2.2.1 and chapter 2.2',confidence:i<41?null:details,related:neighbours(i).map(id)})),
 locations:nodes.map(([name,lat,lon,type,,description,ids,guide],i)=>({id:site(i),areaId:areaId(nodeArea[i][0]),bounds:bounds(nodeArea[i][1]),name,lat,lon,type,description,sourceIds:ids.map(src),guide:guide===null?null:'tour-'+(guide+1)})),
 tours:stories.map(([name,category,description,steps,sites,ids],i)=>({id:'tour-'+(i+1),name,category,description,steps:steps.map((text,j)=>({text,site:site(sites[j])})),sourceIds:ids.map(src)})),
 boundaries:boundaries.map(([name,description,j],i)=>({id:'boundary-'+(i+1),name,description,sourceId:src(6),site:j==null?null:site(j)})),
 currents:routes.map(([name,k,,coordinates],i)=>({id:'current-'+(i+1),name,flow:['warm upper','cool upper','deep return'][k],geometry:{type:'LineString',coordinates},basis:'Illustrative paths drawn by the atlas author. References explain circulation, not exact coordinates.',sourceIds:[src(2),src(13)]})),
 weather:{ocean:'ocean.json',air:'air.json',airNormals:'normals.json',scope:'Dated snapshots. The interactive atlas queries more recent values on demand. Use its JSON export for the displayed layer.'}
}
assert.deepEqual(kinds.map(k=>atlas.entries.filter(e=>e.category===k).length),[27,7,7,25])
for(const e of atlas.entries){assert(atlas.sources.some(s=>s.id===e.sourceId));for(const r of e.related)assert(atlas.entries.find(x=>x.id===r).related.includes(e.id))}
const data=JSON.stringify(atlas,null,2)+'\n'
if(process.argv.includes('--check'))assert.equal(data,read('data/atlas.json'))
else fs.writeFileSync('data/atlas.json',data)
