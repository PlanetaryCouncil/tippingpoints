const dayAt=(offset,base=Date.now())=>new Date(base+offset*86400000).toISOString().slice(0,10)
function oceanURL(day){
 const d=day.replaceAll('-','')
 return 'https://www.ncei.noaa.gov/data/sea-surface-temperature-optimum-interpolation/v2.1/access/avhrr/'+d.slice(0,6)+'/oisst-avhrr-v02r01.'+d+'_preliminary.nc'
}
function oceanData(file,date){
 const a=file.get('anom'),s=file.get('sst')
 if(dayAt(file.get('time').value[0],Date.UTC(1978,0,1,12))!==date||a.shape.join()!=='1,1,720,1440'||a.shape.join()!==s.shape.join()||file.get('lat').value[0]!==-89.875||file.get('lon').value[0]!==.125)throw Error('Unexpected NOAA grid or date')
 const temp=s.value,anom=a.value,temperature=[],anomaly=[]
 for(let y=0;y<180;y++)for(let x=0;x<360;x++){
 let t=0,d=0,n=0
 const offset=(179-y)*5760+((x+180)%360)*4
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){
 const k=offset+j*1440+i
 if(temp[k]===-999||anom[k]===-999)continue
 if(!Number.isFinite(temp[k]+anom[k])||temp[k]<-300||temp[k]>4500||Math.abs(anom[k])>1200)continue
 t+=temp[k];d+=anom[k];n++
 }
 temperature.push(n?Math.round(t/n)/100:null);anomaly.push(n?Math.round(d/n)/100:null)
 }
 if(temperature.filter(Number.isFinite).length<38000)throw Error('Incomplete grid')
 return {version:1,dataset:'NOAA OISST v2.1 AVHRR',status:'preliminary',date,source:oceanURL(date),reference:'1971-2000 OI.v2 SST',units:'degC',grid:{width:360,height:180,firstCentre:[-179.5,89.5],step:[1,-1],order:'longitude, latitude. Row-major west to east, north to south.'},method:'Mean of valid paired sst and anom values in each 4 by 4 block of 0.25 degree cells. Exclude -999 and out-of-range values, multiply by 0.01. Null means no valid pairs.',temperature,anomaly}
}
function airURL(locations,until){
 const field=k=>locations.map(l=>l[k]).join(',')
 return 'https://archive-api.open-meteo.com/v1/archive?latitude='+field('lat')+'&longitude='+field('lon')+'&start_date='+dayAt(-15,Date.parse(until))+'&end_date='+until+'&daily=temperature_2m_mean&models=era5&cell_selection=nearest&elevation='+locations.map(()=>'nan').join(',')+'&timezone=GMT'
}
function airData(raw,base,until){
 const loc=base.locations
 if(raw.length!==loc.length||!raw.every((p,i)=>p.latitude===loc[i].grid[0]&&p.longitude===loc[i].grid[1]&&p.daily_units.temperature_2m_mean==='°C'&&p.utc_offset_seconds===0))throw Error('Grid mismatch')
 const j=raw[0].daily.time.findLastIndex((d,j)=>d<=until&&raw.every(p=>p.daily.time[j]===d&&Number.isFinite(p.daily.temperature_2m_mean[j])))
 if(j<0)throw Error('No shared day')
 const date=raw[0].daily.time[j]
 return {version:1,dataset:'ERA5 via Open-Meteo',variable:'Daily mean 2 m air temperature, UTC',date,units:'degC',reference:base.reference,method:'Daily mean minus the mean for the same UTC calendar day, nearest model cell, no elevation correction.',source:airURL(loc,until),normals:'normals.json',points:loc.map(({id,name,lat,lon,normal,grid},i)=>{
 const temperature=raw[i].daily.temperature_2m_mean[j],expected=normal[date.slice(5)]
 return {id,name,lat,lon,gridLat:grid[0],gridLon:grid[1],temperature,normal:expected,anomaly:Math.round((temperature-expected)*1000)/1000}
 })}
}
