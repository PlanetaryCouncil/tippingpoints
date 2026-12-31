const $=s=>document.querySelector(s),ctx=sky.getContext('2d'),panel=$('aside'),nav=$('nav'),svg=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[i]+'"/></svg>',rad=Math.PI/180,clamp=THREE.MathUtils.clamp
let W,H,R,X,Y,lat=23,lon=-52,zoom=1,playing=!matchMedia('(prefers-reduced-motion: reduce)').matches,clock=0,drag,focusId=-1,page=0,opened=false,story=-1,stage=0,start=0,move,cut=false
const sphere=document.createElement('canvas'),sc=sphere.getContext('2d'),stars=document.createElement('canvas'),st=stars.getContext('2d')
function size(){
 W=innerWidth;H=innerHeight;let d=Math.min(2,devicePixelRatio);sky.width=W*d;sky.height=H*d;ctx.setTransform(d,0,0,d,0,0);stars.width=W;stars.height=H
 for(let i=0;i<W*H/510;i++){st.fillStyle='rgba(193,218,255,'+Math.random()*.7+')';st.beginPath();st.arc(Math.random()*W,Math.random()*H,Math.random()**4*1+.28,0,7);st.fill()}
}
size();onresize=size
const mat=new THREE.Matrix4(),point=(a,b)=>new THREE.Vector3().setFromSphericalCoords(1,(90-a)*rad,b*rad),pos=v=>[X+v.x*R,Y-v.y*R]
let texture,last=''
async function raster(file,w,h){
 const im=new Image;im.src=file;await im.decode();let c=document.createElement('canvas');c.width=w;c.height=h;let b=c.getContext('2d');b.drawImage(im,0,0,w,h);return b.getImageData(0,0,w,h).data
}
Promise.all(['earth.jpg','clouds.png','topo.png'].map(f=>raster(f,4096,2048))).then(([e,c,t])=>{
 for(let i=0;i<e.length;i+=4){let cloud=c[i+3]*c[i]/255*.57,relief=(t[i]-t[i+4]||0)*1.25
 for(let j=0;j<3;j++)e[i+j]=e[i+j]*(1.13-cloud/255)+cloud+relief+(j===2?12:j===1?4:0)}
 texture=e
})
function earth(){
 let n=Math.min(move||drag?420:1660,Math.ceil(R*2*devicePixelRatio)),key=[n,lat,lon].join()
 if(texture&&key!==last){
 last=key;sphere.width=sphere.height=n;let img=sc.createImageData(n,n),data=img.data,s=Math.sin(lat*rad),c=Math.cos(lat*rad),l=lon*4096/360+6144
 for(let j=0;j<n;j++){let y=1-(2*j+1)/n,q=1-y*y
 for(let i=0;i<n;i++){let x=(2*i+1)/n-1,z=q-x*x;if(z<0)continue;z=Math.sqrt(z)
 let u=(l+Math.atan2(x,z*c-y*s)*651.89865)&4095,v=clamp(Math.floor(1024-Math.asin(clamp(y*c+z*s,-1,1))*651.89865),0,2047),k=(u+v*4096)*4,p=(j*n+i)*4
 let light=.29+.84*Math.max(0,.87*z+.42*y-.38*x),rim=(1-z)**3,glow=rim*(1+.52*y-.25*x)
 data[p]=texture[k]*light+glow*53;data[p+1]=texture[k+1]*light+glow*144;data[p+2]=texture[k+2]*light+glow*248;data[p+3]=255
 if(mode==='ocean'&&obs.ocean){
 const val=obs.ocean[metric][Math.floor(v*180/2048)*360+Math.floor(u*360/4096)]
 if(val!==null){const rgb=colour(val);for(let q=0;q<3;q++)data[p+q]=data[p+q]*.13+rgb[q]*.87}
 }
 }}sc.putImageData(img,0,0)}
 let g=ctx.createRadialGradient(X,Y,R*.98,X,Y,R*1.32);g.addColorStop(0,'#70cdffdc');g.addColorStop(.09,'#2176e564');g.addColorStop(.35,'#0c50ba28');g.addColorStop(1,'#07367c00');ctx.fillStyle=g;ctx.fillRect(X-1.32*R,Y-1.32*R,R*2.64,R*2.64)
 ctx.drawImage(sphere,X-R,Y-R,2*R,2*R)
}
const labelsArr=nodes.map(([name,a,b,type],i)=>{let el=document.createElement('button');el.className='label';el.style.setProperty('--c',colors[type]);el.innerHTML=svg(type)+name;el.onclick=()=>detail(i);labels.append(el);return el})
function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill()}
function arc(a,b,c,h){
 let p=pos(a),q=pos(b),dx=q[0]-p[0],dy=q[1]-p[1],m=[p[0]+dx*.5+dy*h,p[1]+dy*.5-dx*h]
 ctx.beginPath();ctx.moveTo(...p);ctx.quadraticCurveTo(...m,...q);ctx.strokeStyle=c+'bf';ctx.lineWidth=1.6;ctx.stroke()
 ctx.shadowColor=c;ctx.shadowBlur=6
 for(let j=0;j<2;j++){let t=(clock/4500+j*.5)%1
 for(let k=0;k<13;k++){let f=t-k*.004;if(f<0)break;let v=p.map((x,i)=>x*(1-f)**2+2*f*(1-f)*m[i]+q[i]*f*f);dot(...v,2.3-k*.14,k?c:'#fff')}}
 ctx.shadowBlur=0
}
const edges=[[1,3,'#ff9b57',.39]]
function draw(){scene();drawCaptions()}
function scene(){
 let mob=W<=760
 X=opened&&!mob?W/2+Math.min(205,W*.20):W/2;Y=opened&&mob?H*.24+66:H/2+(mob?9:0);R=Math.max(35,Math.min((H-(mob?208:185))*.47,W*(mob&&opened?.32:mob?.435:opened?.24:.31)))*zoom
 ctx.clearRect(0,0,W,H);ctx.drawImage(stars,0,0);earth()
 mat.makeRotationX(lat*rad).multiply(new THREE.Matrix4().makeRotationY(-lon*rad))
 hits=[];drawAreas()
 drawWeather()
 if(page===8&&showFlow&&mode==="ocean"||page===7||page===0&&showFlow||[4,5,3].includes(focusId)||story===3||[36,47,48].includes(selected)||page===2&&focus()?.k===6)drawSea()
 if((page===1||page===2)&&story===-1&&focusId===-1||page===7||page===8||page===9){
 labelsArr.forEach(el=>el.style.visibility='hidden')
 if(page!==7&&page!==8&&page!==9)mapEntries()
 return
 }
 let pts=nodes.map(n=>point(n[1],n[2]).applyMatrix4(mat)),visible=i=>pts[i].z>.035&&(i!==7||focusId===7||page===4||lon< -83)
 edges.forEach(([a,b,c,h])=>{if(!visible(a)||!visible(b))return
 arc(pts[a],pts[b],c,h)
 })
 const occupied=[]
 pts.map((_,i)=>i).sort((a,b)=>a===focusId?-1:b===focusId?1:a-b).forEach(i=>{
 let el=labelsArr[i],v=pts[i],[x,y]=pos(v),c=colors[nodes[i][3]],side=lon===-52&&lat===23?nodes[i][4]:v.x>0?1:-1
 el.style.visibility='hidden'
 if(!visible(i)||x<0||x>W||y<0||y>H)return
 let f=(clock/2200+i*.27)%1
 dot(x,y,10+13*f,c+'30');dot(x,y,8,c+'77');dot(x,y,5,c);dot(x,y,2.6,'white')
 if(mob&&opened)return
 let w=el.offsetWidth,hh=el.offsetHeight,top=mob?151:104,bottom=H-(mob?138:96)
 let ly=clamp(y+(y-Y)*.26,top,bottom),lx=clamp(X+side*(R*(mob?.74:.96)+14)-(side<0?w:0),opened?panel.getBoundingClientRect().right+8:9,W-w-9)
 if(side===1&&lx<x+8||side===-1&&lx+w>x-8)ly=clamp(y+(y<Y?-1:1)*(mob?42:50),top,bottom)
 let free=t=>occupied.every(([l,u,b])=>lx+w+5<l||lx>b+5||Math.abs(t-u)>hh+9)
 for(let j=0;j<7&&!free(ly);j++){let k=(j%2?1:-1)*(1+(j>>1))*(hh+10);if(ly+k>=top&&ly+k<=bottom&&free(ly+k))ly+=k}
 if(!free(ly)||Math.abs(ly-y)>Math.max(130,R*.6)||lx+w>W)return
 occupied.push([lx,ly,lx+w]);el.style.left=lx+'px';el.style.top=ly+'px';el.style.visibility='visible'
 let ex=clamp(x,lx,lx+w);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(ex+(x-ex)*.28,ly);ctx.lineTo(ex,ly);ctx.strokeStyle=c+'b0';ctx.lineWidth=1;ctx.stroke()
 })
}
function fly(a,b,z){move=[performance.now(),lat,lon,zoom,a,b+360*Math.round((lon-b)/360),z]}
function target(i,z=1.52){focusId=i;fly(nodes[i][1],nodes[i][2],z)}
let prev=performance.now()
function tick(now){
 requestAnimationFrame(tick)
 if(now-prev<30&&!move&&!drag)return
 if(playing)clock+=now-prev;prev=now
 if(move){let [t,a,b,z,A,B,Z]=move,f=clamp((now-t)/850,0,1);f=f*f*(3-2*f);lat=a+(A-a)*f;lon=b+(B-b)*f;zoom=z+(Z-z)*f;if(f===1){move=null;lon=(B+540)%360-180}}
 draw()
}
sky.onpointerdown=e=>{move=null;drag=[e.clientX,e.clientY,lon,lat];sky.setPointerCapture(e.pointerId)}
sky.onpointermove=e=>{if(!drag)return;lon=drag[2]-(e.clientX-drag[0])*65/R;lat=clamp(drag[3]+(e.clientY-drag[1])*65/R,-90,90)}
sky.onlostpointercapture=()=>drag=null
function magnify(f){move=null;zoom=clamp(zoom*f,.62,4)}
sky.onwheel=e=>magnify(Math.exp(-e.deltaY*.001))
sky.onkeydown=e=>{move=null;lon+=({ArrowRight:8,ArrowLeft:-8}[e.key]||0);lat=clamp(lat+({ArrowUp:8,ArrowDown:-8}[e.key]||0),-90,90)}
const tabs=['Globe','Feedback loops','Tipping points','Planetary boundaries','Explore connections'],link=ids=>ids.map(i=>'<a href="'+refs[i][1]+'" target="_blank" rel="noopener">'+refs[i][0]+'</a>').join(''),row=(name,action,icon='loop')=>'<button class="row" style="--c:'+(colors[icon]||'#82edd7')+'" onclick="'+action+'">'+svg(icon)+name+'</button>',place=i=>row(nodes[i][0],'detail('+i+')',nodes[i][3]),trace=i=>row(stories[i][0],'guide('+i+')')
nav.innerHTML=tabs.map((n,i)=>'<button onclick="show('+i+')">'+svg(['globe','loop','tip','bounds','links'][i])+n+'</button>').join('')
nav.insertAdjacentHTML('beforeend','<button id="mobileReview" onclick="show(9)">Review data</button>')
$('#review').innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10l2 2 4-4"/></svg>'+'Review data'
$('#about').innerHTML=svg('info')+'<span>About</span>';$('#about').onclick=()=>show(6);$('#brand').onclick=()=>show(0)
$('#index').innerHTML=svg('list')+'Earth systems';$('#index').onclick=()=>show(5)
$('.group').innerHTML='<button id="play" onclick="toggle()"></button><i></i>'+['minus','plus','reset'].map((n,i)=>'<button title="'+['Zoom out','Zoom in','Reset view'][i]+'" onclick="'+['magnify(.8)','magnify(1.25)','show(0)'][i]+'">'+svg(n)+'</button>').join('')
function toggle(change=true){if(change)playing=!playing;schedule();flow();$('#play').innerHTML=svg(playing?'pause':'play');$('#play').title=playing?'Pause animation':'Play animation';$('#play').setAttribute('aria-label',$('#play').title);document.querySelectorAll('#sim animateMotion').forEach(el=>playing?el.ownerSVGElement.unpauseAnimations():el.ownerSVGElement.pauseAnimations())}
toggle(false)
function fill(tag,title,content,back=false){
 opened=true;document.body.classList.add('open');story=-1
 panel.innerHTML='<button aria-label="Close" id="close" onclick="show(0)">×</button>'+(back?'<button id="back" onclick="show('+page+')">'+svg('list')+(tabs[page]||'Earth systems')+'</button>':'<small>'+tag+'</small>')+'<h1>'+title+'</h1>'+content
 panel.scrollTop=0
}
function show(i){
 selected=seaMode=-1;page=i;focusId=story=-1;fly(23,-52,1);[...nav.children].forEach((el,j)=>el.classList.toggle('active',j===5?i===9:j===i))
 if(!i){opened=false;document.body.classList.remove('open');return}
 if(i===1||i===2)browse(i)
 if(i===3)fill('Nine global processes',tabs[i],'<p>These boundaries describe a safe operating space for humanity. Crossing one increases risk without necessarily triggering an immediate tipping point.</p>'+boundaries.map(([n],j)=>row(n,'boundary('+j+')','bounds')).join('')+link([6]))
 if(i===4){fill('Complex adaptive systems',tabs[i],'<p>A warmer winter changes which insects survive. The insects change the forest. The forest changes how much carbon stays in the air.</p>'+trace(4)+link([5])+'<h3>What might we be missing?</h3><p>Imagine a local insect emerging before its predator after a warm spring. Would more larvae survive and strip leaves from trees? This is a hypothesis. To test it, compare emergence dates, leaf loss and tree growth over several seasons.</p>');target(7,1.1)}
 if(i===5)fill('Browse the globe','Earth systems',nodes.map((_,j)=>place(j)).join(''))
 if(i===9)reviewPanel()
 if(i===6)fill('Planetary Council','Feedback Loops and Tipping Points','<p>We are mapping the climate system. This is a start.</p><p>Help us check the evidence behind each connection.</p><p>This map pairs 41 feedbacks from Ripple et al. with 25 categories from the 2025 report map. These are overlapping ways of looking at the Earth. Connections are illustrative. Arrows show the direction of ocean flow. Moving dots show the direction of a connection.</p><p>Point at a system to light up its area and the places it can affect. Red links push towards tipping. Blue links can steady a system. Dotted links rest on very limited evidence. These come from the 2025 Global Tipping Points Report. Most areas use published maps. Some are generalised, as each page explains. Paths, speeds and sizes do not represent measured flows or forecasts.</p><a target="_blank" href="data/atlas.json">Atlas data and references · JSON</a><a target="_blank" href="data/manifest.json">Weather and data catalogue · JSON</a><h3>Research and credits</h3>'+link(refs.map((_,j)=>j))+'<p>NASA Blue Marble imagery via three-globe. Clouds and 3D calculations via Three.js.</p>')
}
function boundary(i){let [n,d,j]=boundaries[i];fill('',n,'<p>'+d+'</p>'+(j!=null?place(j):'')+link([6])+reviewLink('boundary-'+(i+1),n),true);if(j!=null)target(j)}
function detail(i){
 selected=-1;
 if(page===0)page=5
 let [n,a,b,t,s,d,ids,g]=nodes[i];target(i,i===0?2.25:1.5)
 fill('',n,'<p>'+d+'</p>'+(i===0?'<div id="sim"></div><h3>From sink to source</h3><p>Measurements in southeastern Amazonia found net carbon release during the study period. Other areas still absorbed carbon. The threshold for a wider shift remains uncertain.</p>':'')+(g!=null?trace(g):'')+([3,4,5].includes(i)?row('Atlantic currents','ocean()','water'):'')+row('Related tipping system','entry('+[51,53,45,41,47,47,51,53,45,46,58,42][i]+')','tip')+({3:place(4),4:place(5),5:place(4),1:place(3),6:place(0),8:place(2),10:place(1)}[i]||'')+link(ids)+reviewLink('site-'+(i+1),n),true)
 if(!i){cut=false;forest()}
}
function forest(){
 let trees=cut?3:10
 $('#sim').innerHTML='<small>'+(cut?'Reduced canopy':'Intact canopy')+'</small><svg viewBox="0 0 280 105"><path d="M10 94H270" stroke="#78bf97"/>'+Array.from({length:trees},(_,j)=>'<path fill="#51be88" stroke="#80dfac" d="M'+(15+j*26)+' 94v-9h-10l10-24 10 24h-10"/>').join('')+Array.from({length:cut?2:9},(_,j)=>'<circle r="2.6" fill="#7cdeff" stroke="none"><animateMotion dur="3s" begin="-'+j*.34+'s" repeatCount="indefinite" path="M'+(12+j*17)+' 60 q0 -52 55 -43t50 65"/></circle>').join('')+'<path d="M20 56Q40 1 130 17T247 78" stroke="#77c6fa" stroke-dasharray="3 6"/></svg><div>'+(cut?'Less water returns to the air. Downwind rain can decline.':'Trees release water vapour. Some falls as rain downwind.')+'</div><button onclick="cut=!cut;forest()">'+(cut?'Restore canopy':'Reduce canopy')+'</button>';toggle(false)
}
function guide(i){
 selected=-1;
 let [n,t,d,steps,sites,ids]=stories[i];fill('',n,'<small>'+t+'</small><p>'+d+'</p>'+steps.map((v,j)=>'<button class="step" onclick="jump('+j+')">'+v+'</button>').join('')+'<button class="row" id="flow" onclick="toggle();flow()"></button>'+link(ids),true);story=i;jump(0);flow()
}
function flow(){if($('#flow'))$('#flow').innerHTML=svg(playing?'pause':'play')+(playing?'Pause steps':'Play steps')}
var timer;function schedule(){clearTimeout(timer);if(playing&&story>=0)timer=setTimeout(()=>{if(playing&&story>=0)jump((stage+1)%4)},4800)}
function jump(j){stage=j;schedule();target(story===2&&focusId===8?8:stories[story][4][j],1.25);document.querySelectorAll('.step').forEach((el,k)=>el.classList.toggle('on',j===k))}
document.addEventListener('keydown',e=>{if(e.key==='Escape')show(0)})
nav.children[0].classList.add('active');document.addEventListener('DOMContentLoaded',()=>requestAnimationFrame(tick))
