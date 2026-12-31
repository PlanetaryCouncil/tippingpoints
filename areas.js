// Geographic areas and assessed links between them. Masks live in regions.js.
// Area index 0-24 = inventory 41-65. The last three are linking components, not among the 25.
refs.push(['Global Tipping Points Report 2025 · Interactions, Fig. 2.2.5','https://publications.pik-potsdam.de/rest/items/item_34058_1/component/file_34080/content#page=27'],['Wunderling et al. (2024) · Tipping point interactions','https://esd.copernicus.org/articles/15/41/2024/'],['RESOLVE Ecoregions 2017 · CC BY 4.0','https://ecoregions.appspot.com/'],['Obu et al. (2018) · Permafrost zones · CC BY 3.0','https://doi.org/10.1594/PANGAEA.888600'],['Xu et al. (2017) · PEATMAP · CC BY 4.0','https://archive.researchdata.leeds.ac.uk/251/'],['Natural Earth · Ice, lakes and seabed','https://www.naturalearthdata.com/'],['WRI Reefs at Risk Revisited · IMaRS/USF, IRD, UNEP-WCMC, WorldFish','https://www.wri.org/data/reefs-risk-revisited'])
const ICE=25,ENSO=26,ISM=27,MW=2048,MH=1024
const extraAreas=[['Arctic sea ice',84,0],['El Niño–Southern Oscillation',0,-140],['Indian summer monsoon',22,79]]
const areaName=k=>k<25?inventory[k+41][0]:extraAreas[k-25][0]
const areaSpot=k=>k<25?inventory[k+41].slice(1,3):extraAreas[k-25].slice(1)
const tint=k=>k<6||k===ICE?'#8fe6ff':k<10||k>ICE?'#6fa8ff':k<18?'#7be89a':'#ffc46b'
// Where each outline comes from: text, reference index
const areaSource=[['Mapped ice sheet',20],['Mapped coast and ice shelves. The inland divide is generalised',20],['Mapped coast. The inland divide is generalised',20],['Generalised from the main basins below sea level',20],['Mapped zones where permafrost underlies more than half the ground',18],['Mapped glaciers, widened so small ones are visible',20],['A corridor around the generalised current paths',13],['Generalised position of the gyre',null],['Ocean south of 60°S',20],['Generalised monsoon region',null],['Mapped tropical moist broadleaf forests, before clearing',17],['Mapped tropical dry broadleaf forests, before clearing',17],['Mapped boreal forests, before clearing',17],['Mapped temperate forests, before clearing',17],['Mapped Arctic tundra',17],['Mapped savannas and grasslands, before conversion',17],['Mapped deserts and dry shrublands, plus the Sahel',17],['Mapped zones that contain peat. Peat covers only part of many of them',19],['Mapped reefs, widened to be visible',21],['Mapped mangroves, widened to be visible',17],['Coasts where kelp grows. Generalised, not a survey',null],['Coasts with major seagrass meadows. Generalised, not a survey',null],['Large mapped lakes',20],['Shelf seas with major Atlantic cod stocks. Generalised',20],['Approximate position of 24 large deltas',null],['Generalised summer to winter extent',null],['Equatorial Pacific band. Generalised',null],['Generalised monsoon region',20]]
// from, to, effect (1 pushes towards tipping, -1 steadies, 0 unclear), very limited evidence, mechanism, [optional box: south, north, west, east]
const S_AM=[-20,-3,-80,-44],N_AM=[-3,9,-80,-49],AM=[-20,9,-80,-44]
const influence=[
[0,6,1,0,'Meltwater freshens the North Atlantic, so less dense water sinks.'],
[0,7,1,0,'Meltwater can shut down winter mixing in the gyre.'],
[0,1,1,0,'Higher seas help lift Antarctic ice off its bed.'],
[1,0,1,0,'Higher seas can add stress where Greenland ice meets the ocean.'],
[1,6,-1,1,'Southern meltwater might offset part of an Atlantic slowdown.'],
[1,8,1,0,'Meltwater makes surface water lighter and slows its sinking.'],
[8,1,1,0,'Circulation shifts can bring warmer water under ice shelves.'],
[8,3,1,0,'Circulation shifts can bring warmer water under ice shelves.'],
[7,6,1,0,'Less deep mixing in the gyre can weaken the wider overturning.'],
[7,0,-1,0,'A stalled gyre cools the region around Greenland.'],
[7,ICE,-1,1,'Regional cooling can favour sea ice.'],
[6,0,-1,0,'Less heat moving north cools the air around Greenland.'],
[6,ICE,-1,0,'Less ocean heat reaches the Arctic.'],
[6,1,1,0,'Heat left in the south warms the Southern Ocean.'],
[6,ENSO,1,0,'Shifted trade winds can strengthen El Niño swings. Models disagree on size.'],
[6,9,1,1,'Tropical rain shifts south, shortening the wet season.'],
[6,ISM,1,1,'Tropical rain shifts south, shortening the wet season.'],
[6,10,-1,0,'Southern Amazon: more rain could offset some drying.',S_AM],
[6,10,1,1,'Northern Amazon: less rain adds stress.',N_AM],
[4,ICE,1,1,'Thaw can let rivers carry more heat to the Arctic Ocean.'],
[4,6,1,1,'If thaw leaves the Arctic drier, less sea ice and weaker overturning could follow.'],
[ICE,4,1,0,'Open water warms nearby land and lets waves erode frozen coasts.'],
[ICE,0,1,1,'Open water adds regional warming, mostly near the coast.'],
[ICE,6,1,0,'Warmer, fresher Arctic water can spread to where deep water forms.'],
[ENSO,10,1,0,'El Niño brings drought and heat to the Amazon.',AM],
[ENSO,18,1,0,'El Niño adds marine heatwaves that bleach coral.'],
[ENSO,1,1,0,'El Niño is linked to surface melt and warmer water at the ice edge.'],
[ENSO,6,0,0,'Effects on Atlantic winds and mixing compete.']]
const signInk={1:'#ff7a6b','-1':'#62b8ff',0:'#c3ccd8'},signText={1:'Pushes towards tipping','-1':'Can steady it',0:'Unclear effect'}
// Places on the opening globe: area plus an optional box
const nodeArea=[[10,AM],[12,[40,72,-170,-50]],[4,[50,84,-170,-50]],[0],[6],[6,[23,42,-82,-47]],[10,[-9,7,7,32]],[13,[47,60,-133,-114]],[4,[45,80,55,180]],[5,[26,38,67,105]],[17,[-11,8,94,155]],[1]]
const bits=new Uint32Array(MW*MH)
regionRuns.forEach((s,k)=>{
 let b=atob(s),p=0,on=false,i=0
 while(i<b.length){let v=0,h=0,c;do{c=b.charCodeAt(i++);v|=(c&127)<<h;h+=7}while(c>127);if(on)for(let q=p;q<p+v;q++)bits[q]|=1<<k;p+=v;on=!on}
})
// Areas reachable through a shared feedback loop. Used only where no direct link has been assessed.
const shared=k=>{
 let mine=inventory.slice(0,41).map((e,j)=>e[4].includes(k+1)?j:-1).filter(j=>j>=0),n=Array(25).fill(0)
 mine.forEach(j=>inventory[j][4].forEach(q=>n[q-1]++));n[k]=0
 return n.map((c,q)=>[c,q]).filter(v=>v[0]>1).sort((a,b)=>b[0]-a[0]).slice(0,4)
}
const outgoing=k=>influence.filter(e=>e[0]===k),incoming=k=>influence.filter(e=>e[1]===k)
const inBox=(b,a,o)=>!b||a>=b[0]&&a<=b[1]&&o>=b[2]&&o<=b[3]
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))

// A layer is a list of [area, colour, fill strength, edge strength, box, alternative]. Later entries paint over earlier ones.
function paint(cv,list,n){
 cv.width=cv.height=n
 let g=cv.getContext('2d'),img=g.createImageData(n,n),out=img.data,s=Math.sin(lat*rad),c=Math.cos(lat*rad),l=lon*MW/360+MW*1.5
 let want=0;const L=list.map(([k,ink,f,e,b])=>{want|=1<<k;return [1<<k,...hex(ink),f,e,b]}),step=2/n
 for(let j=0;j<n;j++){let y=1-(j+.5)*step,q=1-y*y
 for(let i=0;i<n;i++){let x=(i+.5)*step-1,z=q-x*x;if(z<.0009)continue;z=Math.sqrt(z)
 let u=l+Math.atan2(x,z*c-y*s)*MW/(2*Math.PI)-.5,v=clamp(MH/2-Math.asin(clamp(y*c+z*s,-1,1))*MH/Math.PI-.5,1,MH-2.001)
 let ui=Math.round(u),vi=Math.round(v),r=vi*MW,m=0,all=-1,w0=(ui-1)&2047,w1=ui&2047,w2=(ui+1)&2047
 let c0=bits[r-MW+w0],c1=bits[r-MW+w1],c2=bits[r-MW+w2],c3=bits[r+w0],c4=bits[r+w1],c5=bits[r+w2],c6=bits[r+MW+w0],c7=bits[r+MW+w1],c8=bits[r+MW+w2]
 m=(c0|c1|c2|c3|c4|c5|c6|c7|c8)&want;if(!m)continue
 all=c0&c1&c2&c3&c4&c5&c6&c7&c8
 let fu=u-ui,fv=v-vi,a0=.5*(.5-fu)**2,a1=.75-fu*fu,a2=.5*(.5+fu)**2,b0=.5*(.5-fv)**2,b1=.75-fv*fv,b2=.5*(.5+fv)**2
 let R0=0,G0=0,B0=0,A=0,la,lo,fade=Math.min(1,z*5)
 for(let t of L){let b=t[0];if(!(m&b))continue
 if(t[6]){if(la===undefined){la=90-(v+.5)*180/MH;lo=((u+.5)*360/MW+36000)%360-180}if(!inBox(t[6],la,lo))continue}
 let cov=all&b?1:((c0&b?a0:0)+(c1&b?a1:0)+(c2&b?a2:0))*b0+((c3&b?a0:0)+(c4&b?a1:0)+(c5&b?a2:0))*b1+((c6&b?a0:0)+(c7&b?a1:0)+(c8&b?a2:0))*b2
 let a=(t[4]*clamp((cov-.3)*2.5,0,1)+(cov<1?t[5]*Math.max(0,1-Math.abs(cov-.5)*2.4):0))*fade;if(a<=0)continue;if(a>1)a=1
 R0=t[1]*a+R0*(1-a);G0=t[2]*a+G0*(1-a);B0=t[3]*a+B0*(1-a);A=a+A*(1-a)
 }
 if(!A)continue
 let p=(j*n+i)*4;out[p]=R0/A;out[p+1]=G0/A;out[p+2]=B0/A;out[p+3]=A*255
 }}
 g.putImageData(img,0,0)
}
const layers={},layer=(name,list,alpha=1)=>{
 if(!list.length)return
 let n=Math.min(move||drag?320:1100,Math.ceil(R*2*Math.min(devicePixelRatio,1.5))),o=layers[name]||={cv:document.createElement('canvas')},key=[n,lat,lon,JSON.stringify(list)].join()
 if(o.key!==key){o.key=key;paint(o.cv,list,n)}
 ctx.globalAlpha=alpha;ctx.drawImage(o.cv,X-R,Y-R,2*R,2*R);ctx.globalAlpha=1
}

// What is in focus: an area on the globe, a place label, a feedback pin or an open page
let hoverArea=-1,hoverNode=-1,hoverRow=-1,mouse=null,focusKey='',focusAt=0
function focus(){
 let i=hoverRow>=0?hoverRow:hoverPin>=0&&(page===1||page===2)?hoverPin:-1
 if(i>=41)return {k:i-41}
 if(i>=0)return {loop:i}
 if(hoverNode>=0)return {k:nodeArea[hoverNode][0],box:nodeArea[hoverNode][1],node:hoverNode}
 if(hoverArea>=0)return {k:hoverArea}
 if(selected>=41)return {k:selected-41}
 if(selected>=0)return {loop:selected}
 if(focusId>=0&&page!==4)return {k:nodeArea[focusId][0],box:nodeArea[focusId][1],node:focusId}
 return null
}
// What a place can affect. If nothing is assessed, what can affect it.
// Places that are only part of an assessed system show no links of their own.
function linksOf(f){
 if(f.loop!=null||[5,6,7,9,10].includes(f.node))return {list:[]}
 let out=outgoing(f.k);return out.length?{list:out}:{list:incoming(f.k),inward:true}
}
function resting(){
 if(page===2)return inventory.slice(41).map((_,k)=>k).filter(k=>match(k+41)).map(k=>[k,tint(k),.16,.5])
 // A measured ocean layer keeps its own colours until an area is in focus
 if(mode==='ocean'&&page!==2)return []
 if(page===0||page===5)return nodes.map((n,i)=>i===5?null:[nodeArea[i][0],colors[n[3]],i===4?.1:.26,i===4?.2:.75,nodeArea[i][1]]).filter(Boolean)
 return []
}
function drawAreas(){
 captions=[]
 let f=focus(),key=JSON.stringify(f),now=performance.now()
 if(key!==focusKey){focusKey=key;focusAt=now;tip(f)}
 let rest=resting()
 if(!f){layer('rest',rest);return}
 layer('rest',rest,.28)
 let grow=clamp((now-focusAt)/650,0,1),still=!playing;if(still)grow=1
 let pulse=still?1:.86+.14*Math.sin(clock/420)
 if(f.loop!=null){
 let c=ink[kind(f.loop)];layer('hit',inventory[f.loop][4].map(j=>[j-1,c,.3,.95]),grow*pulse)
 return
 }
 let {list:links,inward}=linksOf(f),near=!links.length&&f.node==null?shared(f.k).map(v=>v[1]):[]
 let land=clamp(grow*2-1,0,1)
 if(near.length)layer('hit',near.map(k=>[k,'#e8eefb',.07,.55]),land)
 if(links.length)layer('hit',links.map(e=>[e[inward?0:1],signInk[e[2]],e[3]?.22:.36,.95,inward?null:e[5]]),land*pulse)
 layer('focus',[[f.k,'#ffd54a',.42,1,f.box]],clamp(grow*3,0,1))
 let from=f.node!=null?nodes[f.node].slice(1,3):areaSpot(f.k)
 links.forEach(e=>inward?bridge(areaSpot(e[0]),e[5]?target2(e):from,signInk[e[2]],e[3],grow,areaName(e[0]),true):bridge(from,target2(e),signInk[e[2]],e[3],grow,e[5]===S_AM?'Southern Amazon':e[5]===N_AM?'Northern Amazon':areaName(e[1])))
}
const target2=e=>e[5]===S_AM?[-9,-58]:e[5]===N_AM?[2,-62]:areaSpot(e[1])
// Great-circle bridge lifted off the surface, hidden where Earth is in front of it
function bridge(a,b,c,weak,grow,name,atStart){
 let p=point(...a),q=point(...b),w=p.angleTo(q),N=64,rise=.03+w*.08,side=p.clone().cross(q).normalize().multiplyScalar(.05+w*.09)
 if(w<.01)return
 let at=t=>p.clone().multiplyScalar(Math.sin((1-t)*w)).add(q.clone().multiplyScalar(Math.sin(t*w))).divideScalar(Math.sin(w)).addScaledVector(side,4*t*(1-t)).normalize().multiplyScalar(1+rise*4*t*(1-t)).applyMatrix4(mat)
 let seen=v=>v.z>0||Math.hypot(v.x,v.y)>1
 let path=new Path2D,up=false,end=null,before=null
 for(let i=0;i<=N*grow;i++){let v=at(i/N);if(!seen(v)){up=false;end=null;continue}let xy=pos(v);up?path.lineTo(...xy):path.moveTo(...xy);up=true;before=end||before;end=xy}
 ctx.save();ctx.lineCap='round';ctx.lineJoin='round'
 if(weak)ctx.setLineDash([3,7])
 ctx.strokeStyle='#04101fb0';ctx.lineWidth=5;ctx.stroke(path)
 ctx.strokeStyle=c;ctx.lineWidth=2.2;ctx.stroke(path);ctx.setLineDash([])
 if(grow===1&&end&&before){let d=Math.atan2(end[1]-before[1],end[0]-before[0]);ctx.translate(...end);ctx.rotate(d);ctx.beginPath();ctx.moveTo(7,0);ctx.lineTo(-6,-6);ctx.lineTo(-3,0);ctx.lineTo(-6,6);ctx.closePath();ctx.fillStyle=c;ctx.strokeStyle='#04101f';ctx.lineWidth=1.5;ctx.stroke();ctx.fill();ctx.setTransform(1,0,0,1,0,0);ctx.restore();ctx.save()}
 if(grow===1&&playing)for(let j=0;j<2;j++){let v=at((clock/3200+j*.5)%1);if(seen(v))dot(...pos(v),2.8,'#fff')}
 ctx.restore()
 let v=at(atStart?0:1);if(grow===1&&v.z>.05)captions.push([name,...pos(v),c])
}
// Names of affected places, drawn last so nothing covers them
function drawCaptions(){let taken=[];if(W>760&&!(page===0&&tipEl.classList.contains('on')))captions.filter((c,i)=>captions.findIndex(d=>d[0]===c[0])===i).forEach(c=>caption(taken,...c))}
function caption(taken,t,x,y,c){
 ctx.font='bold 12px Arial';let w=ctx.measureText(t).width+14,l=clamp(x-w/2,4,W-w-4),h=y+12
 while(taken.some(([a,b,z])=>l<b+4&&l+w>a-4&&Math.abs(h-z)<22))h+=23
 taken.push([l,l+w,h]);ctx.fillStyle='#04101fe8';ctx.fillRect(l,h,w,20);ctx.fillStyle=c;ctx.fillText(t,l+7,h+14)
}
let captions=[]

// Cursor to coordinates to area. Where areas overlap, the smallest wins.
function place2(x,y){
 let u=(x-X)/R,v=(Y-y)/R,q=1-u*u-v*v;if(q<0)return null
 let w=new THREE.Vector3(u,v,Math.sqrt(q)).applyMatrix4(mat.clone().invert())
 return [Math.asin(clamp(w.y,-1,1))/rad,Math.atan2(w.x,w.z)/rad]
}
function areaAt(x,y){
 let p=place2(x,y);if(!p)return -1
 let i=clamp(Math.floor((90-p[0])*MH/180),0,MH-1)*MW+(Math.floor((p[1]+180)*MW/360)&2047),b=bits[i],best=-1
 if(page===2){for(let k=0;k<25;k++)if(b>>>k&1&&match(k+41)&&(best<0||regionArea[k]<regionArea[best]))best=k;return best}
 return -1
}
function nodeAt(x,y){
 let p=place2(x,y);if(!p)return -1
 let i=clamp(Math.floor((90-p[0])*MH/180),0,MH-1)*MW+(Math.floor((p[1]+180)*MW/360)&2047)
 return [5,0,1,2,3,6,7,8,9,10,11,4].find(n=>bits[i]>>>nodeArea[n][0]&1&&inBox(nodeArea[n][1],...p))??-1
}
function hover(x,y){
 hoverArea=page===2&&selected<0?areaAt(x,y):-1
 hoverNode=page===0||page===5&&focusId<0?nodeAt(x,y):-1
 if(hoverArea>=0||hoverNode>=0)sky.style.cursor='pointer'
}
sky.addEventListener('pointermove',e=>{mouse=[e.clientX,e.clientY];if(drag||e.pointerType==='touch'){hoverArea=hoverNode=-1;return}hover(...mouse);tipMove()})
sky.addEventListener('pointerleave',()=>{hoverArea=hoverNode=hoverPin=-1})
sky.addEventListener('pointerdown',e=>{mouse=[e.clientX,e.clientY]})
// Runs before the pin handler clears its press position
sky.addEventListener('pointerup',e=>{
 if(!mouse||!tapStart||Math.hypot(e.clientX-tapStart[0],e.clientY-tapStart[1])>6||selected>=0)return
 if((page===1||page===2)&&pin(e)>=0)return
 hover(e.clientX,e.clientY);let a=hoverArea,n=hoverNode;hoverArea=hoverNode=-1
 if(a>=0)entry(a+41);else if(n>=0)detail(n)
})
let tapStart;sky.addEventListener('pointerdown',e=>tapStart=[e.clientX,e.clientY])
labelsArr.forEach((el,i)=>{let on=()=>{let r=el.getBoundingClientRect();mouse=[r.left-22,r.bottom-8];hoverNode=i;tipMove()};el.onpointerenter=e=>{if(e.pointerType!=='touch')on()};el.onpointerleave=()=>hoverNode=-1;el.onfocus=on;el.onblur=()=>hoverNode=-1})
// List rows light up the globe too, turning it only when the place is out of sight
let turn
const rowOf=e=>e.target.closest?.('[data-i]')
function rowOn(e){
 let el=rowOf(e);if(!el||e.pointerType==='touch')return
 let i=+el.dataset.i;if(i===hoverRow)return
 hoverRow=i;clearTimeout(turn)
 if(selected<0)turn=setTimeout(()=>{let [,a,b]=inventory[i];if(hoverRow===i&&point(a,b).applyMatrix4(mat).z<.3)fly(clamp(a,-55,55),b,zoom)},260)
}
function rowOff(e){let el=rowOf(e);if(el&&!el.contains(e.relatedTarget)){hoverRow=-1;clearTimeout(turn)}}
panel.addEventListener('pointerover',rowOn);panel.addEventListener('pointerout',rowOff);panel.addEventListener('focusin',rowOn);panel.addEventListener('focusout',rowOff)

const tipEl=document.createElement('div');tipEl.id='tip';tipEl.setAttribute('role','status');document.body.append(tipEl)
const linkRow=(e,k,inward)=>'<li style="--c:'+signInk[e[2]]+'"'+(e[3]?' class="weak"':'')+'>'+(inward?areaName(k)+(e[5]===S_AM?', in the south':e[5]===N_AM?', in the north':''):e[5]===S_AM?'Southern Amazon':e[5]===N_AM?'Northern Amazon':e[5]===AM?'Amazon rainforest':areaName(k))+'</li>'
function tip(f){
 let live=f&&(hoverArea>=0||hoverNode>=0||hoverPin>=0)&&W>760
 tipEl.classList.toggle('on',!!live);if(!live)return
 if(f.loop!=null){tipEl.innerHTML='<b>'+inventory[f.loop][0]+'</b><p>Acts in the highlighted systems</p>';tipMove();return}
 let {list:out,inward}=linksOf(f),name=f.node!=null?nodes[f.node][0]:areaName(f.k),group=(t,s)=>out.some(e=>e[2]===s)?'<p>'+t+'</p><ul>'+out.filter(e=>e[2]===s).map(e=>linkRow(e,e[inward?0:1],inward)).join('')+'</ul>':''
 tipEl.innerHTML='<b>'+name+'</b>'+(out.length?(inward?group('Can be pushed towards tipping by',1)+group('Can be steadied by',-1):group('If it tips, it can push',1)+group('It can steady',-1)):'<p>'+(f.node==null&&shared(f.k).length?'No direct link assessed. Outlined areas share its feedback loops.':'The 2025 report assesses no separate links for this place.')+'</p>')
 tipMove()
}
function tipMove(){
 if(!tipEl.classList.contains('on'))return
 let dock=page===1||page===2;tipEl.classList.toggle('dock',dock);if(dock||!mouse){tipEl.style.transform='';return}
 let w=tipEl.offsetWidth,h=tipEl.offsetHeight,x=mouse[0]+22,y=mouse[1]+18
 if(x+w>W-10)x=mouse[0]-w-22
 tipEl.style.transform='translate('+Math.max(10,x)+'px,'+clamp(y,10,H-h-10)+'px)'
}
// Section added to each tipping system page
function linkSection(i){
 let k=i-41,out=outgoing(k),inn=incoming(k),near=shared(k)
 let li=(e,j)=>'<div class="fx" style="--c:'+signInk[e[2]]+'"><strong>'+(e[1]===10&&e[5]?areaName(e[0]===k?10:j).replace('Tropical rainforests','Amazon rainforest'):areaName(j))+'</strong><small>'+signText[e[2]]+(e[3]?' · very limited evidence':'')+'</small><p>'+e[4]+'</p>'+reviewLink('link-'+(influence.indexOf(e)+1),areaName(e[0])+' to '+(e[5]===S_AM?'Southern Amazon':e[5]===N_AM?'Northern Amazon':areaName(e[1])))+'</div>'
 let [text,ref]=areaSource[k]
 return (out.length?'<h3>If it tips, it can affect</h3>'+out.map(e=>li(e,e[1])).join(''):'')+(inn.length?'<h3>What can affect it</h3>'+inn.map(e=>li(e,e[0])).join(''):'')+
 (out.length||inn.length?link([15,16]):'<h3>Links to other systems</h3><p class="note">The 2025 report assesses no direct link for this system.'+(near.length?' Outlined on the globe are areas that share the most feedback loops with it: '+near.map(v=>areaName(v[1])).join(', ')+'. Sharing a loop does not mean one can tip the other.':'')+'</p>')+
 '<h3>Highlighted area</h3><p class="note">'+text+'.</p>'+(ref==null?'':link([ref]))
}
const keyEl=document.createElement('div');keyEl.id='key'
keyEl.innerHTML=[1,-1].map(s=>'<span><i style="--c:'+signInk[s]+'"></i>'+signText[s]+'</span>').join('')+'<span><i class="weak" style="--c:#d1dce8"></i>Very limited evidence</span>'
document.body.append(keyEl)
// The key belongs to the tipping system pages
const showPage=show;show=i=>{hoverRow=hoverArea=hoverNode=-1;showPage(i);document.body.classList.toggle('systems',i===2)}
const openEntry=entry;entry=i=>{hoverRow=hoverArea=hoverNode=-1;openEntry(i);document.body.classList.toggle('systems',i>=41)}
const openNode=detail;detail=i=>{hoverRow=hoverArea=hoverNode=-1;openNode(i);document.body.classList.remove('systems')}
