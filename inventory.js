refs.push(['Ripple et al. (2023) · Table 1','https://scientistswarning.forestry.oregonstate.edu/sites/default/files/feedbacks.pdf#page=3'],['Global Tipping Points Report 2025 · Fig. 2.2.1 & Table 2.2.1','https://www.globallandscapesforum.org/wp-content/uploads/2025/10/GTP-2025-FULL-REPORT-FINAL-V6-161025.pdf#page=110'],['Oceanography · Atlantic and Arctic circulation, Fig. 1','https://tos.org/oceanography/article/interactions-between-the-arctic-mediterranean-and-the-atlantic-meridional-overturning-circulation-a-review'],['Further reading · Climate change feedbacks','https://en.wikipedia.org/wiki/Climate_change_feedbacks'])
// Feedback links refer to the tipping map's one-based IDs. Locations are illustrative.
const inventory=[
['Sea ice loss',80,40,'Melting sea ice exposes darker water. The ocean absorbs more sunlight, which promotes further melting.',[5,9,15]],
['Glacier and ice sheet melting',68,-48,'When bright ice retreats, darker rock or water absorbs more solar energy. The added heat favours further melting.',[1,2,3,4,6]],
['Declining snow cover',62,95,'Earlier spring melt exposes darker ground. It warms faster in sunlight and hastens the disappearance of remaining snow.',[5,6,13,15]],
['Ice sheet elevation loss',74,-40,'A thinning ice sheet has a lower surface. Air is usually warmer at lower elevations, so the surface can melt faster.',[1,2,3,4,6]],
['Increasing Antarctic rainfall',-66,-64,'As air warms, precipitation can shift from snow to rain. Rain can accelerate snowmelt and expose a darker surface. The effect varies across Antarctica.',[2,3,4]],
['Coastal submergence',22,90,'Rising seas can replace reflective coastal land with darker water. Where this happens, extra sunlight is absorbed. The global effect may be small.',[20,25]],
['Atmospheric water vapour',0,-150,'Warmer air can hold more moisture. At roughly constant relative humidity, extra water vapour traps more outgoing infrared radiation.',[10,11]],
['Cloud cover and properties',-18,-88,'Clouds reflect sunlight and trap heat. Loss of low clouds or higher cloud tops can amplify warming. Individual cloud types can have opposite effects.',[7,9,10]],
['Ocean stratification',27,-44,'A lighter surface layer can reduce exchange with deeper water. Less carbon moves down and fewer nutrients move up, potentially weakening carbon uptake.',[7,8,9,24]],
['Reduced ocean CO₂ absorption',-40,50,'Warmer water dissolves less CO₂. Compared with a cooler ocean, more carbon remains in the air and adds warming.',[7,9,19]],
['Methane hydrate destabilisation',76,10,'Long-term seabed warming can destabilise frozen methane deposits. Most released gas may be consumed in sediments or water before reaching the air. Atmospheric effects are uncertain.',[5]],
['Phytoplankton respiration',44,-27,'Higher temperatures can raise plankton respiration. More carbon returns to dissolved CO₂, potentially reducing ocean storage and leaving more CO₂ in the air.',[9,24]],
['Coastal carbon storage loss',-2,104,'Heat and rising seas can damage vegetated coasts. Losing plants and disturbing carbon-rich sediment can release CO₂ and reduce future storage.',[20,21,22,25]],
['Permafrost thaw',68,-135,'Thawed organic matter feeds microbes. Oxygen-rich soil tends to release CO₂, while flooded ground can also release methane. Both gases add warming.',[5,15,18]],
['Peatland drying and burning',-1,113,'Drying exposes peat to oxygen and fire. Carbon accumulated over centuries can escape rapidly as CO₂, adding to heat stress.',[11,18]],
['Wetland methane emissions',-16,-57,'Where warming and rainfall expand waterlogged areas, microbes can produce more methane. Carbon stored by wetland plants offsets some of this effect.',[15,18,25]],
['Freshwater methane emissions',58,25,'Warmer lakes can grow more aquatic plants. Decay in oxygen-poor sediment produces methane that can bubble into the atmosphere.',[23]],
['Forest dieback',-5,-61,'Drought and heat kill trees. Dead wood releases carbon and fewer trees absorb CO₂. A thinner canopy can also mean less rain downwind.',[11,12,13,14]],
['Arctic vegetation expansion',69,42,'Taller shrubs and trees hide bright snow. The darker landscape absorbs more sunlight, promoting further warming despite carbon uptake by plants.',[13,15]],
['Insect outbreaks and forest damage',53,-124,'Mild winters can help beetles survive. Tree mortality slows carbon uptake and decay releases CO₂. Host availability limits how far outbreaks spread.',[13,14]],
['Increasing wildfires',54,-105,'Heat and drought can dry fuels. Fires release CO₂ and soot can darken snow far downwind. Regrowth and bright smoke particles alter the net effect.',[11,12,13,14,16,18]],
['Soil carbon loss',50,31,'Warming can accelerate the loss of stored soil organic matter. When carbon inputs fall behind decomposition, extra CO₂ accumulates in the air.',[5,13,15,16,17,18]],
['Soil nitrous oxide emissions',42,-94,'Heat and changes in soil moisture can increase microbial nitrogen processing. Where nitrogen is available, more nitrous oxide can escape and trap heat.',[15,16,18]],
['Soil and plant evaporation',-12,-53,'Drought closes leaf pores and limits evaporation. Less heat goes into evaporating water, leaving more energy to warm the land and intensify drying.',[10,11,12,14,16,17]],
['Microbial respiration',64,125,'Warming can speed microbial decomposition. More CO₂ or methane escapes, depending on oxygen supply. The response can weaken as available food runs out.',[5,18,23]],
['Plant heat and drought stress',-20,132,'Hot, dry air increases water demand. Plants close their pores, take up less CO₂ and may die, weakening the land carbon sink.',[11,12,13,14,16,17]],
['Desertification',15,20,'Loss of vegetation under drought reduces carbon uptake and soil protection. Brighter bare ground may partly offset the warming effect.',[10,16,17]],
['Heat radiation into space',0,0,'A warmer Earth emits more infrared energy to space. This Planck response opposes warming wherever it originates.',[1,7,19]],
['Temperature change with altitude',0,155,'In the tropics, warming can be greater high in the troposphere than at the surface. More heat escapes to space. The global lapse-rate effect is stabilising, though polar regions can differ.',[10,15]],
['Faster regrowth of thin sea ice',82,-120,'Thin ice insulates less effectively. In winter, heat escapes more easily from the ocean and new ice forms faster, partly replacing lost thickness.',[8,9,15]],
['Chemical weathering of rocks',28,85,'Over geological time, warmth and rain can speed reactions between CO₂ and silicate rocks. Carbon is eventually stored in marine sediments. This is too slow to offset modern emissions.',[6]],
['Airborne compounds from plants',61,25,'Some plant vapours form tiny particles that scatter sunlight or brighten clouds. This cooling pathway competes with changes in ozone and methane chemistry.',[11,13,14]],
['Sahara and Sahel greening',16,-3,'Where rainfall increases, vegetation can expand and store more carbon. Darker land absorbs more sunlight, so the local temperature response can differ.',[10,16,17]],
['CO₂ fertilisation',-2,21,'More CO₂ can boost photosynthesis, removing some added carbon from the air. Water, nutrients, heat and fire constrain how long the benefit lasts.',[11,12,13,14,16]],
['Atmospheric dust',23,5,'Changing winds and soil cover alter dust emissions. Dust scatters and absorbs radiation, affects clouds and supplies nutrients to the ocean. These effects compete.',[10,17]],
['Other airborne particles',1,117,'Smoke and other particles can scatter sunlight, absorb heat or change cloud brightness. Particle type, height and the surface below determine the balance.',[10,13,18]],
['Ocean circulation changes',50.8,-35,'Warming and freshening alter water density. Currents redistribute heat and carbon, potentially cooling some regions while others warm. The global feedback sign is uncertain.',[1,7,8,9,10,21,24]],
['Atmospheric ozone changes',-55,100,'Warming alters air circulation and where ozone accumulates. Ozone absorbs both sunlight and infrared energy. Its climate effect depends on altitude and latitude.',[9]],
['Atmospheric chemical reactions',6,18,'Heat, humidity and sunlight change reaction rates. The resulting changes in methane lifetime, ozone and particles can alter warming in different directions.',[11,13]],
['Marine biological carbon uptake',-53,-25,'Warming and acidification change plankton communities. The amount of carbon that sinks and stays at depth depends on feeding, decay and mixing.',[7,9,19,24]],
['Phytoplankton sulphur and clouds',-48,135,'Marine plankton produce compounds that release dimethyl sulphide. Its oxidation products can seed clouds. How emissions and cloud brightness respond to warming remains uncertain.',[9,24]],
['Greenland ice sheet',72,-42,'As the ice surface lowers into warmer air, melting can sustain further thinning. A commitment to major loss can precede sea level rise by centuries or millennia.','High · ice sheet'],
['West Antarctic ice sheet',-76,-110,'Warm ocean water thins floating shelves that restrain inland glaciers. On a bed that deepens inland, grounding-line retreat can sustain further ice discharge.','High · ice sheet'],
['East Antarctic inland ice',-80,78,'Sustained warming could lower the high interior ice surface into warmer air. Large-scale loss would take a very long time and requires much stronger warming than in vulnerable marine basins.','Medium · inland ice'],
['East Antarctic marine basins',-69,115,'Some eastern basins sit below sea level. Retreat into deeper terrain can accelerate discharge if warming waters weaken protective ice shelves.','High · marine basins'],
['Permafrost',68,-135,'Melting ground ice can cause abrupt subsidence. Ponds can absorb heat and speed further thaw. Evidence for regional shifts is stronger than for a single worldwide threshold.','Medium · regional land thaw'],
['Mountain glaciers',29,86,'As a glacier thins, its surface can fall below the zone where winter snow survives summer. Some glaciers can lose their accumulation zone entirely.','Medium · regional'],
['Atlantic overturning (AMOC)',50.8,-35,'Freshening can inhibit dense water formation. Weaker overturning can import less salt, reinforcing freshening. A major slowdown would alter heat transport. Wind would still drive part of the Gulf Stream.','Medium · Atlantic basin'],
['North Atlantic Subpolar Gyre',57,-45,'A fresher surface layer can stop winter mixing from reaching deep water. Local cooling and circulation changes could occur even without a basin-wide AMOC collapse.','Medium · regional convection'],
['Southern Ocean overturning',-66,0,'Antarctic meltwater can make the surface more buoyant, reducing the sinking of dense water. A shift would affect deep ocean ventilation and heat storage.','Medium · Southern Ocean'],
['West African monsoon',13,0,'Rain supports vegetation, which changes land reflectivity and moisture supply. These interactions could amplify abrupt drying or greening. The direction and threshold remain uncertain.','Low · regional'],
['Tropical rainforests',-5,-61,'Forest loss weakens rainfall recycling and exposes trees to drought and fire. In the Amazon, evidence for local transitions is stronger than for simultaneous basin-wide collapse.','Amazon · high locally, medium regionally, low continentally'],
['Tropical dry forests',-7,-40,'Longer droughts can prevent seedling establishment. Once grasses occupy gaps, repeated fires can keep the canopy open. Outcomes depend heavily on land use.','Evidence varies by landscape'],
['Boreal forests',55,-108,'Fire, drought and insects can prevent conifers returning after disturbance. Northern expansion and southern dieback need not happen together.','Medium · regional dieback'],
['Temperate forests',45,14,'Repeated drought and fire can eliminate seed sources before replacement trees mature. A local forest may shift to shrubland even after the original stress eases.','Low · local'],
['Arctic tundra',70,151,'Shrub growth changes snow trapping and insulation. Ground collapse after thaw can also reorganise drainage, leaving wetter or drier vegetation states.','Evidence varies by process and scale'],
['Savannas and grasslands',-14,28,'Grasses supply fuel for fires that suppress young trees. If woody cover becomes dense enough to shade out grass, fires weaken and woodland can persist.','Medium · landscape'],
['Drylands',18,10,'Bare ground sheds rainfall and loses fertile soil. Once vegetation patches become isolated, runoff and erosion can prevent plants from re-establishing.','Medium · local, low regionally'],
['Peat bogs',57,-4,'A falling water table exposes peat to decay and burning. Loss of water-retaining moss can make it harder to restore the wet conditions that build peat.','Medium · local'],
['Warm-water coral reefs',-17,146,'Repeated heat stress can kill corals before they recover. Algae can then occupy the reef and hinder recruitment of new corals.','High · local and regional clusters'],
['Mangrove forests',22,89,'If sea level rises faster than sediment accumulates, roots can drown. Losing roots reduces sediment capture, which can accelerate loss of elevation.','High · local, medium regionally'],
['Kelp forests',36,-122,'Heatwaves can strip kelp from reefs. Grazing by sea urchins can keep the rocky bottom bare long after waters cool.','High · local'],
['Seagrass meadows',-25,113.5,'Seagrass roots stabilise sediment. Once a meadow thins, waves can stir up mud and block the light needed for regrowth.','Medium · regional'],
['Freshwater lakes',41.8,-82.5,'Excess nutrients fuel blooms. Decay consumes oxygen, and low oxygen can release phosphorus from sediment, sustaining blooms even after external inputs decline.','High · local nutrient-driven oxygen loss'],
['Fisheries',47,-51,'Overfishing and changing water temperatures can reorganise food webs. Predators of juvenile fish may become abundant enough to slow stock recovery. Evidence differs across species.','High · regional cod stocks'],
['River deltas',30,-90,'When sediment supply falls behind subsidence and rising seas, vegetation can drown. Loss of sediment-trapping roots can accelerate conversion to open water.','Low · local']]
const kinds=['Amplifying','Stabilising','Uncertain','Potential tipping system'],ink=['#ff656d','#57dd95','#f2f5ff','#be91ff'],kind=i=>i<27?0:i<34?1:i<41?2:3
const thematic=['Ice and snow','Atmosphere','Oceans','Land and ecosystems','Stabilising','Uncertain','Ice and frozen ground','Ocean and atmospheric circulation','Terrestrial ecosystems','Aquatic and coastal ecosystems']
const theme=i=>thematic[[6,8,13,27,34,41,47,51,59,66].findIndex(n=>i<n)]
let selected=-1,filterKind=-1,query='',hits=[]
const tours={13:2,17:0,19:4,20:1,36:3,45:2,47:3,51:0}
const extras={1:3,13:2,14:10,17:0,19:7,20:1,36:4,41:3,42:11,45:2,46:9,47:4,51:0}
function neighbours(i){return i<41?inventory[i][4].map(j=>40+j):inventory.map((e,j)=>j<41&&e[4].includes(i-40)?j:-1).filter(j=>j>=0)}
function item(i){return '<button class="row inv" data-i="'+i+'" onclick="entry('+i+')"><i style="background:'+ink[kind(i)]+'"></i>'+inventory[i][0]+'</button>'}
function match(i){return (page===1?i<41:i>=41)&&(filterKind<0||kind(i)===filterKind)&&[inventory[i][0],theme(i),inventory[i][3],kinds[kind(i)]].join(' ').toLowerCase().includes(query)}
function listEntries(){
 let s='',lastGroup='',cnt=0
 inventory.forEach((e,i)=>{if(match(i)){if(lastGroup!==theme(i)){lastGroup=theme(i);s+='<h3>'+lastGroup+'</h3>'}s+=item(i);cnt++}})
 $('#results').innerHTML=s||'<p>No matches. Try a broader search.</p>'
 $('#count').textContent=cnt+' shown'
 panel.querySelectorAll('.filter').forEach((b,i)=>b.setAttribute('aria-pressed',filterKind===i))
}
function browse(i){
 filterKind=-1;query=''
 fill('Two connected layers',i===1?'41 feedback loops':'25 tipping systems',(i===1?'<p>A feedback changes the warming that set it in motion. Choose a colour to filter the globe.</p>'+[0,1,2].map(j=>'<button class="row filter" onclick="filterKind=filterKind==='+j+'?-1:'+j+';listEntries()"><i style="background:'+ink[j]+'"></i>'+kinds[j]+'<span>'+[27,7,7][j]+'</span></button>').join(''):'<p>Beyond a threshold, change can sustain itself. Point at an area to see what else it can affect.</p>')+'<p class="note">These layers overlap. Pins illustrate locations, including examples of global processes. The two inventories are open to revision.</p><input type="search" aria-label="Search this layer" placeholder="Search this layer" oninput="query=this.value.toLowerCase().trim();listEntries()"><small id="count"></small><div id="results"></div>'+link([i===1?11:12]))
 listEntries()
}
function entry(i){
 let [n,a,b,d,s]=inventory[i],j=kind(i),ids=neighbours(i)
 page=i<41?1:2;selected=i;focusId=-1;seaMode=-1
 ;[...nav.children].forEach((e,k)=>e.classList.toggle('active',k===page))
 fill('',n,'<small style="color:'+ink[j]+'">'+kinds[j]+'</small><p>'+d+'</p>'+(i>=41?'<p class="note">Evidence for tipping dynamics<br>'+s+'. Confidence refers to the mechanism, not the chance of tipping this year.</p>':'')+(i>=41?linkSection(i):'')+(i in tours?trace(tours[i]):'')+(i in extras?row(i===51||i===17?'Compare Amazon canopy cover':'Explore '+nodes[extras[i]][0],'detail('+extras[i]+')',nodes[extras[i]][3]):'')+([36,47,48].includes(i)?row('Atlantic currents','ocean()','water'):'')+'<h3>'+(i<41?'Related tipping systems':'Related feedback loops')+'</h3><p class="note">Shared processes or exposure. A link alone does not imply a cascade.</p>'+ids.map(item).join('')+link([i<41?11:12])+reviewLink(i<41?'feedback-'+(i+1):'tipping-'+(i-40),n),true)
 fly(a,b,1.14)
}
function mapEntries(){
 hits=[]
 let indices=selected<0?inventory.map((_,i)=>i).filter(match):selected>=41?[selected]:[selected,...neighbours(selected)]
 let mob=W<=760
 for(let i of indices){
 let [n,a,b]=inventory[i],v=point(a,b).applyMatrix4(mat)
 if(v.z<.055)continue
 let [x,y]=pos(v),x0=x,y0=y,c=ink[kind(i)],r=i===selected?9:6
 if(mob&&y>H*.48-8)continue
 for(let m=1;m<60&&hits.some(p=>Math.hypot(x-p.x,y-p.y)<18);m++){x=x0+Math.cos(m*2.4)*Math.sqrt(m)*7;y=y0+Math.sin(m*2.4)*Math.sqrt(m)*7}
 if(x!==x0){ctx.strokeStyle=c;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x,y);ctx.stroke()}
 hits.push({x,y,i});dot(x,y,r+3,'#04101fce');dot(x,y,r,c)
 if(i===selected){ctx.beginPath();ctx.arc(x,y,r+7+4*Math.sin(clock/400),0,7);ctx.strokeStyle=c;ctx.lineWidth=2;ctx.stroke()}
 if(i===selected||i===hoverPin&&W<=760){
 ctx.font='bold 14px Arial';let w=ctx.measureText(n).width+20
 let left=clamp(x-w/2,4,W-w-4);ctx.fillStyle='#04101ff5';ctx.fillRect(left,y-52,w,29);ctx.fillStyle='white';ctx.fillText(n,left+10,y-32)
 }
 }
}
let hoverPin=-1,press
function pin(e){return hits.find(p=>Math.hypot(p.x-e.clientX,p.y-e.clientY)<12)?.i??-1}
sky.addEventListener('pointerdown',e=>press=[e.clientX,e.clientY])
sky.addEventListener('pointermove',e=>{hoverPin=pin(e);sky.style.cursor=hoverPin>=0?'pointer':''})
sky.addEventListener('pointerup',e=>{if(press&&Math.hypot(e.clientX-press[0],e.clientY-press[1])<6&&pin(e)>=0)entry(pin(e));press=null})
