const obs={ocean:null,air:null},statusText={ocean:'Loading…',air:'Loading…'}
let mode='off',lastMode='ocean',metric='anomaly',showFlow=true,airPins=[],picked=null
const iso=d=>new Date(d+'T00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
const pretty=(n,anomaly=true)=>Number.isFinite(n)?(anomaly&&n>0?'+':'')+n.toFixed(2)+' °C':'No data'
const weatherButton=document.querySelector('#weather')
const ramp=[[28,52,162],[41,148,223],[168,218,248],[247,245,230],[255,185,108],[230,69,38],[139,9,69]]
const colours=Array.from({length:601},(_,i)=>{
 const j=Math.min(5,Math.floor(i/100))
 return ramp[j].map((v,k)=>Math.round(v+(ramp[j+1][k]-v)*(i/100-j)))
})
function colour(n){return colours[clamp(Math.round(metric==='anomaly'?300+n*75:(n+2)*600/34),0,600)]}
const formatVal=n=>pretty(n,metric==='anomaly')
const getJSON=async url=>{const r=await fetch(url,{signal:AbortSignal.timeout(18000)});if(!r.ok)throw Error(r.status);return r.json()}
function accept(k,d,status){
 if(d&&(!obs[k]||d.date>=obs[k].date)){obs[k]=d;last=''}
 statusText[k]=status
 updateWeather()
}
async function refreshWeather(k){
 statusText[k]='Checking source…'
 try{
 if(!obs[k]){try{accept(k,await getJSON('data/'+k+'.json'),'Checking source…')}catch{}}
 if(k==='ocean'){
 const worker=new Worker('ocean-worker.js')
 worker.onmessage=e=>{accept(k,e.data,e.data?'Fetched from NOAA':'Saved snapshot · no newer grid retrieved');worker.terminate()}
 worker.onerror=()=>{accept(k,null,'Update unavailable');worker.terminate()}
 worker.postMessage(obs.ocean?.date||'')
 }else{
 const normals=await getJSON('data/normals.json'),until=dayAt(-1)
 const fresh=airData(await getJSON(airURL(normals.locations,until)),normals,until)
 if(fresh.date<(obs.air?.date||''))throw Error()
 accept(k,fresh,'Fetched from Open-Meteo')
 }
 }catch{accept(k,null,'Update unavailable · check source')}
}
function weather(k=mode==='off'?lastMode:mode){
 if(page!==8)show(8)
 mode=lastMode=k;picked=null;last=''
 fill('Data & sources','Weather layers','<div id="wx"></div>')
 updateWeather()
 if(!obs[k]&&statusText[k]!=='Checking source…')refreshWeather(k)
}
function clearWeather(){mode='off';last='';updateWeather();show(0)}
function updateWeather(){
 const d=obs[mode],sea=mode==='ocean',dev=metric==='anomaly'
 weatherButton.innerHTML=mode==='off'?'Weather & JSON':(sea?'Ocean':'Air')+' · '+(dev?'anomaly':'temperature')+(d?'<br>'+iso(d.date):'')+'<i></i>'
 if(page!==8||!$('#wx'))return
 const btn=(s,on,act)=>'<button aria-pressed="'+on+'" onclick="'+act+'">'+s+'</button>'
 $('#wx').innerHTML='<div class="switch">'+btn('Ocean',sea,"weather(&quot;ocean&quot;)")+btn('Air · 12 sites',!sea,"weather(&quot;air&quot;)")+'</div><div class="switch">'+btn('Anomaly',dev,"metric=&quot;anomaly&quot;;last=&quot;&quot;;updateWeather()")+btn('Temperature',!dev,"metric=&quot;temperature&quot;;last=&quot;&quot;;updateWeather()")+'</div>'+
 '<h3>'+(sea?'Sea surface':'Air at 2 m')+' · '+(d?iso(d.date):'—')+'</h3><p class="note">'+(sea?'NOAA OISST v2.1 · Preliminary daily analysis':'ERA5 reanalysis via Open-Meteo · Daily mean, UTC')+'<br>'+statusText[mode]+(d&&d.date<dayAt(-10)?'<br><strong>Older than 10 days</strong>':'')+'</p>'+
 (d?'<div class="scale"></div><div class="ticks">'+(dev?'<span>≤ −4</span><span>0</span><span>≥ +4 °C</span>':'<span>≤ −2</span><span>15</span><span>≥ 32 °C</span>')+'</div><p class="note">'+(dev?'Difference from the '+d.reference+' average for this calendar day. ':'Daily temperature. ')+(sea?'Tap the ocean to inspect a 1° cell. Uncoloured areas have no valid pair.':'Select a pin for the nearest ERA5 cell. Values between pins are not estimated.')+'</p><div id="sample"></div>':'')+
 (sea?'<button class="row" onclick="showFlow=!showFlow;updateWeather()">Illustrative Atlantic currents · '+(showFlow?'On':'Off')+'</button>':'')+
 '<button class="row" onclick="show(0)">Keep layer on globe</button><button class="row" onclick="clearWeather()">Remove layer</button>'+
 (statusText[mode].includes('Checking')?'':'<button class="row" onclick="refreshWeather(mode);updateWeather()">Check for updates</button>')+
 '<h3>Verify the data</h3>'+(d?'<button class="row" onclick="downloadWeather()">Download displayed JSON</button><a target="_blank" rel="noopener" href="'+d.source+'">Original '+(sea?'NOAA NetCDF':'Open-Meteo JSON')+'</a>':'')+
 '<a target="_blank" href="data/atlas.json">Atlas and references · JSON</a><a target="_blank" href="data/normals.json">Air normals and queries · JSON</a><a target="_blank" href="data/manifest.json">Data catalogue · JSON</a><p class="note">Weather varies daily. One anomaly cannot establish a tipping point. Opening a layer checks the provider for newer data. The saved snapshot remains available if the check fails.</p>'+
 (sea?'<a href="https://www.ncei.noaa.gov/products/optimum-interpolation-sst" target="_blank">NOAA methodology</a>':'<a target="_blank" href="https://open-meteo.com/en/docs/historical-weather-api">ERA5 via Open-Meteo · CC BY 4.0</a>')+
 (!sea&&d?d.points.map((p,i)=>'<button class="row" onclick="pickAir('+i+');fly('+p.lat+','+p.lon+',1.12);panel.scrollTop=0">'+p.name+'<span>'+formatVal(p[metric])+'</span></button>').join(''):'')
 renderSample()
}
function downloadWeather(){
 const a=document.createElement('a'),d=obs[mode];a.href=URL.createObjectURL(new Blob([JSON.stringify(d)],{type:'application/json'}));a.download=mode+'-'+d.date+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)
}
function renderSample(){
 if(!$('#sample')||!picked||!obs[mode])return
 const sea=mode==='ocean',d=obs[mode],i=picked.index,p=sea?{temperature:d.temperature[i],anomaly:d.anomaly[i]}:d.points[i]
 $('#sample').innerHTML='<strong>'+(sea?'Cell centre '+(89.5-Math.floor(i/360))+'°, '+(i%360-179.5)+'°':p.name)+'</strong><br>'+pretty(p.temperature,false)+' · '+pretty(p.anomaly)+' anomaly'+(sea?'':'<br>Normal '+pretty(p.normal,false))+reviewLink((sea?'ocean-cell-'+i:p.id)+' · '+d.date,sea?'Sea surface temperature':'Air temperature')
}
function pickAir(i){picked={index:i};renderSample()}
function drawWeather(){
 airPins=[]
 if(mode==='ocean'&&picked&&page===8){
 const i=picked.index,v=point(89.5-Math.floor(i/360),i%360-179.5).applyMatrix4(mat)
 if(v.z>0){dot(...pos(v),7,'#fff');dot(...pos(v),5,'#071224')}
 }
 if(mode!=='air'||!obs.air)return
 ctx.save();ctx.font='bold 13px Arial';ctx.textAlign='center'
 obs.air.points.forEach((p,i)=>{
 const v=point(p.gridLat,p.gridLon).applyMatrix4(mat);if(v.z<=.04)return
 const [x,y]=pos(v),n=p[metric],c='rgb('+colour(n).join(',')+')'
 dot(x,y,9,'#091423');dot(x,y,6,c)
 airPins.push({x,y,i})
 if(page===8){
 const label=(metric==='anomaly'&&n>0?'+':'')+n.toFixed(1)+'°'
 ctx.fillStyle='#071221ee';ctx.fillRect(x-25,y-31,50,21);ctx.fillStyle='white';ctx.fillText(label,x,y-16)
 }
 });ctx.restore()
}
sky.addEventListener('pointerup',e=>{
 if(page!==8||!press||Math.hypot(e.clientX-press[0],e.clientY-press[1])>=6)return
 const x=(e.clientX-X)/R,y=(Y-e.clientY)/R
 if(mode==='air'){
 const hit=airPins.find(p=>Math.hypot(e.clientX-p.x,e.clientY-p.y)<15)
 if(hit)pickAir(hit.i)
 }else if(x*x+y*y<=1){
 const v=new THREE.Vector3(x,y,Math.sqrt(1-x*x-y*y)).applyMatrix4(mat.clone().transpose())
 const a=Math.asin(clamp(v.y,-1,1))/rad,b=Math.atan2(v.x,v.z)/rad
 picked={index:clamp(Math.floor(90-a),0,179)*360+clamp(Math.floor(180+b),0,359)}
 renderSample()
 }
},true)
updateWeather()
