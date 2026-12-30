// Longitude, latitude. Representative axes, not parcel trajectories.
// See About for circulation references. Each spline is sampled before projection.
const routes=[
['Florida Current & Gulf Stream',0,7,[[-86,21.8],[-86.6,24.3],[-85.5,25],[-83.5,24],[-81.7,23.7],[-80.1,24.6],[-79.75,26],[-79.75,27.6],[-79.7,29.5],[-78.6,31.5],[-76,33.6],[-74.7,35.3],[-72,36.9],[-69,37.6],[-65,38.8],[-61,38.4],[-56,39.6],[-51,40],[-48,41.6]]],
['North Atlantic Current',0,6,[[-48,41.6],[-45,44],[-44,47],[-41,49.6],[-35,50.8],[-29,51.2],[-22,52.7],[-17,55]]],
['Norwegian Atlantic Current',0,4,[[-17,55],[-12,57.5],[-8,60],[-4,61.7],[1,64],[5,66.5],[10,69],[15,71.5],[21,72.7],[30,73.2]]],
['West Spitsbergen Current',0,2.7,[[15,71.5],[11,74],[9,77],[8,79.4],[13,80.5]]],
['Irminger branch',0,3.8,[[-17,55],[-21,57.8],[-28,59],[-32,60.5],[-30,63],[-26,65]]],
['Subtropical recirculation',0,2.6,[[-29,51.2],[-22,47],[-17,40],[-16,35],[-17,32]]],
['Canary Current',1,2.9,[[-17,32],[-16.5,30],[-18,27],[-20,23],[-21.5,19],[-25,14.5]]],
['North Equatorial Current',0,3.7,[[-25,14.5],[-32,14],[-42,13],[-51,13.5],[-58,14],[-61.3,14.3]]],
['Caribbean & Yucatán currents',0,4.6,[[-61.3,14.3],[-66,14.5],[-72,15],[-77,16],[-81,17.5],[-85,19],[-86,21.8]]],
['East Greenland Current',1,4,[[-5,80],[-10,76],[-16,72],[-20,68],[-28,66],[-34,63.5],[-40,60],[-44.4,58.8]]],
['West Greenland Current',1,3.2,[[-44.4,58.8],[-49,60],[-53,63],[-55,66],[-55.5,69],[-58,71]]],
['Labrador Current',1,4,[[-61,67],[-62,63],[-61.8,60],[-59,56],[-54,53],[-51,50],[-49,47],[-50,44],[-54,43]]],
['Nordic overflows',2,3,[[-29,67],[-31,65],[-37,62],[-42,59],[-46,58],[-51,58.5],[-55,56]]],
['Deep western boundary flow',2,4,[[-55,56],[-52,53],[-47,50],[-45,46],[-47,43],[-55,41.7],[-62,41.5],[-69,39.2],[-73,36],[-75,32],[-75.5,28],[-74,25],[-70,22],[-64,20.5],[-58,17],[-54,11],[-47,7],[-41,3],[-35,-1],[-31.8,-5],[-32,-11],[-36,-18],[-37,-22],[-43,-26],[-48,-31],[-51,-36],[-49,-41],[-39,-46],[-25,-49]]],
['South Equatorial & North Brazil currents',0,4,[[14,-32],[6,-26],[-3,-20],[-12,-15],[-23,-11],[-30,-8],[-33,-5],[-37,-2],[-42,1],[-48,5],[-54,9],[-58,14]]],
['Benguela Current',1,3,[[12,-37],[13,-33],[12,-28],[10,-24],[8,-19],[3,-15],[-6,-13],[-16,-11],[-23,-11]]]
]
const palette=['#ff8541','#39ead9','#75baff'],enabled=[true,true,true]
routes.forEach(r=>{
 const curve=new THREE.CatmullRomCurve3(r[3].map(([x,y])=>new THREE.Vector3(x,y,0)))
 r[4]=curve.getSpacedPoints(Math.ceil(curve.getLength()*5)).map(v=>point(v.y,v.x))
})
let seaMode=-1
const seaNames=['Warm upper flow','Cool upper flow','Deep return']
function drawSea(){
 const scale=clamp(R/390,.48,1.55)
 ctx.save();ctx.lineJoin=ctx.lineCap='round'
 for(let layer of [2,1,0])routes.forEach(([name,k,width,_,pts],i)=>{
 if(k!==layer||page===7&&!enabled[k])return
 let path=new Path2D,prev=null,arrows=[],dist=0,step=78*scale,next=(clock*.013*scale)%step
 for(let p of pts){
 let v=p.clone().applyMatrix4(mat)
 if(v.z<.055){prev=null;continue}
 let [x,y]=pos(v)
 if(!prev)path.moveTo(x,y)
 else{
 path.lineTo(x,y)
 let dx=x-prev[0],dy=y-prev[1]
 dist+=Math.hypot(dx,dy)
 if(dist>=next){next+=step;if(v.z>.2)arrows.push([x,y,Math.atan2(dy,dx)])}
 }prev=[x,y]
 }
 ctx.globalAlpha=seaMode>=0&&seaMode!==i?.26:1
 let w=width*scale*(seaMode===i?1.4:1)
 ctx.setLineDash(k===2?[8*scale,6*scale]:[])
 ctx.strokeStyle='#00132ea8';ctx.lineWidth=w+2.3;ctx.stroke(path)
 ctx.strokeStyle=palette[k];ctx.lineWidth=w;ctx.stroke(path)
 ctx.setLineDash([])
 arrows.forEach(([x,y,a])=>{ctx.save();ctx.translate(x,y);ctx.rotate(a);let z=clamp(w*.92+1,3,9);ctx.beginPath();ctx.moveTo(z,0);ctx.lineTo(-z,-z*.8);ctx.lineTo(-z*.46,0);ctx.lineTo(-z,z*.8);ctx.closePath();ctx.lineWidth=1;ctx.strokeStyle='#081727';ctx.stroke();ctx.fillStyle='#fff';ctx.fill();ctx.restore()})
 });ctx.restore()
}
function ocean(){
 show(7);seaMode=-1;fly(35,-40,1.08)
 fill('Ocean currents','Atlantic circulation','<p>Follow the Florida Current past Cape Hatteras. The Gulf Stream turns offshore, then the North Atlantic Current branches towards Iceland and Norway.</p><div id="seakeys"></div><p>Dashed blue shows a deep return pathway. Cooling and mixing transform waters across a broad area. Surface currents also circulate in wind-driven gyres.</p>'+row('North Atlantic close-up','fly(57,-30,1.8)','water')+row('Whole Atlantic','fly(15,-34,.96)','globe')+row('AMOC tipping risk','entry(47)','tip')+'<h3>Follow a current</h3>'+routes.map(([n,k],i)=>'<button class="row route" onclick="follow('+i+')"><i style="background:'+palette[k]+'"></i>'+n+'</button>').join('')+'<p>Generalised pathways. Arrows show direction. Width, speed and colour are illustrative. Real currents meander and split, and some deep water returns through the ocean interior.</p>'+link([13,2]))
 seaKeys()
}
function seaKeys(){
 $('#seakeys').innerHTML=seaNames.map((s,k)=>'<button aria-pressed="'+enabled[k]+'" onclick="enabled['+k+']=!enabled['+k+'];seaMode=-1;seaKeys()" class="row"><b style="border-top:3px '+(k===2?'dashed':'solid')+' '+palette[k]+'"></b>'+s+'<span>'+ (enabled[k]?'On':'Off')+'</span></button>').join('')
 panel.querySelectorAll('.route').forEach((e,j)=>e.classList.toggle('on',j===seaMode))
}
function follow(i){let [n,k,w,p]=routes[i],mid=p[Math.floor(p.length/2)];enabled[k]=true;seaMode=seaMode===i?-1:i;seaKeys();if(seaMode===-1)fly(35,-40,1.08);else if(i===13)fly(9,-43,1);else fly(mid[1],mid[0],i===14?1.15:1.68)}
