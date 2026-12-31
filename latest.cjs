// Node 20+. Print machine-readable weather for the newest available date.
// Exit 1 if current sources cannot be reached. Never silently serve an old file.
const fs=require('node:fs')
const {airURL,airData,oceanURL,oceanData,dayAt}=Function(fs.readFileSync('observations.js','utf8')+';return {airURL,airData,oceanURL,oceanData,dayAt}')()
async function latest(layer){
 if(layer==='air'){
 const normals=require('./data/normals.json'),end=dayAt(-1)
 const r=await fetch(airURL(normals.locations,end))
 if(!r.ok)throw Error('Open-Meteo HTTP '+r.status)
 return airData(await r.json(),normals,end)
 }
 if(layer!=='ocean')throw Error('Usage: node latest.cjs air | ocean')
 const H=Function(fs.readFileSync('vendor/hdf5.js','utf8')+';return hdf5')()
 for(let i=1;i<=5;i++){
 const d=dayAt(-i),r=await fetch(oceanURL(d))
 if(r.ok)return oceanData(new H.File(await r.arrayBuffer()),d)
 if(r.status!==404)throw Error('NOAA HTTP '+r.status)
 }
 throw Error('No recent preliminary NOAA files available')
}
latest(process.argv[2]).then(d=>console.log(JSON.stringify(d))).catch(e=>{console.error(e.message);process.exitCode=1})
