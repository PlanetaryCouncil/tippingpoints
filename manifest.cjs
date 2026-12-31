const fs=require('node:fs'),crypto=require('node:crypto')
const files=['atlas','air','normals','ocean'].map(id=>{
 const path=id+'.json',raw=fs.readFileSync('data/'+path),d=JSON.parse(raw)
 return {id,path,sha256:crypto.createHash('sha256').update(raw).digest('hex'),bytes:raw.length,date:d.date,source:d.source,reference:d.reference}
})
fs.writeFileSync('data/manifest.json',JSON.stringify({
 version:1,format:'application/json',published:'2026-12-31',paths:'Resolve relative to this manifest',
 reviewGuide:'../llms.txt',contributions:'https://github.com/PlanetaryCouncil/tippingpoints/issues/new/choose',
 files,verification:'Run node export.cjs --check and python verify.py from the repository root. Optional argument to verify.py is the original NOAA NetCDF file.',
 update:'Files are fixed snapshots. The browser requests new data on first use of each layer. Export displayed JSON for that session. Dates are UTC.',
 liveSources:{ocean:{provider:'NOAA NCEI OISST v2.1',template:'https://www.ncei.noaa.gov/data/sea-surface-temperature-optimum-interpolation/v2.1/access/avhrr/{YYYYMM}/oisst-avhrr-v02r01.{YYYYMMDD}_preliminary.nc',variables:['sst','anom'],validPackedRanges:[[-300,4500],[-1200,1200]],fill:-999,scale:0.01,notes:'Preliminary fields can change. A later final file can differ.'},air:{provider:'ERA5 via Open-Meteo',licence:'https://creativecommons.org/licenses/by/4.0/',docs:'https://open-meteo.com/en/docs/historical-weather-api',query:'Use the air.json source URL with a rolling 16-day window ending yesterday. Choose the latest UTC date with all 12 daily means. Historical queries are in normals.json.'}}
},null,2)+'\n')
