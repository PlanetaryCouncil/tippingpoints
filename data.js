const icons={
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20',
 loop:'M3 10a9 9 0 0 1 16-4l2 3m0-5v5h-5M21 14a9 9 0 0 1-16 4l-2-3m0 5v-5h5',
 tip:'M2 20h6q4 0 4-8t5-8h5M3 12h3m12 0h3',
 bounds:'M12 2 22 8v9l-10 5-10-5V8zM12 7l5 3v5l-5 2-5-2v-5z',
 links:'M10 12H4M12 10V4M14 14l5 5M14 10l5-5M10 14l-5 5M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
 info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6m0-10v.4',
 list:'M8 5h13M8 12h13M8 19h13M3 5h.4M3 12h.4M3 19h.4',
 ice:'M12 2v20M3 7l18 10M3 17 21 7M8 4l4 4 4-4M8 20l4-4 4 4M3 11l5-2-1-5M21 13l-5 2 1 5',
 fire:'M12 22C1 21 3 10 9 7q-1 4 2 5 4-4 1-10C24 11 22 21 12 22ZM12 22q-5-3 1-8 4 6-1 8',
 water:'M2 6q3-3 6 0t6 0 8 0M2 12q3-3 6 0t6 0 8 0M2 18q3-3 6 0t6 0 8 0',
 leaf:'M5 19Q0 5 21 3q0 21-16 16ZM2 22 15 9',
 icecap:'M1 20 9 5l4 7 3-5 7 13zM6 11l3 2 2-3M13 12l3 5',
 pause:'M9 5v14M15 5v14',play:'M6 4v16l14-8z',minus:'M5 12h14',plus:'M5 12h14M12 5v14',reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',drag:'M3 12h18M12 3v18M8 7l4-4 4 4M8 17l4 4 4-4M7 8l-4 4 4 4M17 8l4 4-4 4'}
const refs=[
['NASA · Soot and snow','https://science.nasa.gov/svs/ice-albedo-black-soot-and-snow/'],
['NASA · Methane matters','https://science.nasa.gov/earth/climate-change/greenhouse-gases/methane-matters/'],
['National Oceanography Centre · AMOC','https://www.noc.ac.uk/discover-the-ocean/oceans-explained/the-atlantic-meridional-overturning-circulation'],
['Gatti et al. · Amazon carbon balance','https://www.nature.com/articles/s41586-021-03629-6'],
['Flores et al. · Amazon transitions','https://www.nature.com/articles/s41586-023-06970-0'],
['Kurz et al. · Pine beetles and carbon','https://pubmed.ncbi.nlm.nih.gov/18432244/'],
['Stockholm Resilience Centre · Boundaries','https://www.stockholmresilience.org/planetary-boundaries']]
const colors={leaf:'#70edac',fire:'#ff9251',ice:'#b7a1ff',icecap:'#86ecff',water:'#58bcff',links:'#ffca64'}
const nodes=[
['Amazon rainforest',-5,-61,'leaf',-1,'Trees return water to the air through their leaves. Winds carry that moisture inland, where it can fall again as rain. Forest loss can weaken this recycling and leave downwind trees more vulnerable to fire.',[3,4],0],
['Boreal wildfires',54,-105,'fire',-1,'Smoke contains black carbon, or soot. Winds can carry some of it to distant snowfields. Where it settles matters as much as how much burns.',[0],1],
['Permafrost',68,-135,'ice',-1,'As frozen soil thaws, microbes break down old organic matter. Oxygen-rich soils mostly release CO₂. Waterlogged areas can also produce methane, a powerful warming gas.',[1],2],
['Greenland ice sheet',70,-41,'icecap',1,'Fresh meltwater makes surface water less salty and less dense. Along with ocean warming, that can hinder deep mixing in the North Atlantic. The size of the effect remains uncertain.',[0,2],3],
['AMOC',50.8,-35,'water',1,'The Atlantic Meridional Overturning Circulation carries warm upper waters north and colder deep water south. A slowdown changes heat transport and can shift tropical rainfall patterns.',[2],3],
['Gulf Stream',33.6,-76,'water',-1,'This fast current off the US coast carries heat north. It forms part of the AMOC and also belongs to a wind-driven gyre. Even a collapse of overturning would leave wind-driven flow.',[2],3],
['Congo Basin',-2,19,'leaf',1,'Forest canopies release moisture that contributes to rain over Central Africa. How much rainfall changes after clearing depends on wind, season and the scale of forest loss.',[6],null],
['Mountain pine beetle',53,-124,'links',-1,'Milder winters can allow more beetles to survive. In British Columbia, an outbreak killed enough trees to change the regional carbon balance. Host trees, drought and forest age all shaped the outcome.',[5],4],
['Siberian permafrost',67,128,'ice',1,'Ice-rich ground can subside abruptly when it thaws. If water pools in the depression, low oxygen can favour methane production. Drainage can change the outcome.',[1],2],
['Himalayan glaciers',29,86,'icecap',1,'Dark particles on snow absorb sunlight. Earlier snow loss exposes darker rock or ice, which absorbs still more energy. Local weather also controls melt.',[0],1],
['Indonesian peat fires',-1,113,'fire',-1,'Drained peat can burn deep underground in dry years, releasing stored carbon and smoke. Warming can add to fire risk where peat remains drained.',[6],null],
['Antarctic ice',-76,-105,'icecap',1,'Where bedrock slopes down inland, retreat of grounded ice can expose thicker ice to the sea and accelerate further loss. Local bed geometry matters.',[6],null]]
const stories=[
['Forest and rainfall','A reinforcing loop','In drought, a thinner canopy can make it harder for the remaining forest to generate rain.',['Trees die or are cleared','Less moisture returns to the air','Downwind rainfall can decline','Drought and fire kill more trees'],[0,0,0,0],[3,4]],
['Fire, soot and ice','A reinforcing loop','The path of smoke varies. This illustrates what can happen when soot from a fire reaches snow.',['Heat and drought promote fire','Soot darkens snow and ice','Darker surfaces absorb more sunlight','Extra warming can raise fire risk'],[1,3,3,1],[0]],
['Thaw and methane','A reinforcing loop','Thaw happens across many landscapes at different rates. There is no single global methane switch.',['Warming thaws frozen ground','Microbes consume exposed carbon','Wet soils can release methane','Greenhouse gases add warming'],[2,2,2,2],[1]],
['Atlantic circulation','A possible tipping point','Weakening is expected with warming. Whether and when a major transition could occur remains uncertain.',['Greenland adds fresh water','Less dense water sinks less readily','Overturning can weaken','Reduced northward salt transport can reinforce freshening'],[3,4,4,4],[2]],
['Beetles and carbon','An observed interaction','Researchers estimated that an outbreak turned affected Canadian forests into a net carbon source. The strength of the return effect on beetles is uncertain.',['Milder winters aid survival','Beetles kill more host trees','Dead wood decays and uptake falls','Extra CO₂ contributes to warming'],[7,7,7,7],[5]]]
refs.push(['NASA · Glacial ice loss','https://www.nasa.gov/science-research/earth-science/the-anatomy-of-glacial-ice-loss/'],['Congo Basin climate','https://link.springer.com/rwe/10.1007/978-3-032-02023-9_3-1'],['Peatland carbon loss','https://www.nature.com/articles/s41467-026-72890-y'],['Ocean circulation tipping points','https://esd.copernicus.org/articles/16/1611/2025/'])
nodes[11][6]=[7];nodes[6][6]=[8];nodes[10][6]=[9];stories[3][5].push(10)
const boundaries=[
['Climate change','Greenhouse gases alter Earth’s energy balance. Thawing soils can amplify the change.',2],
['Biosphere integrity','Species and ecological functions help ecosystems withstand disturbance. Insects can reshape entire forests.',7],
['Land-system change','Clearing forests alters carbon storage and water cycling.',0],
['Freshwater change','Rivers and soil moisture sustain living systems. Forests affect both by recycling water.',6],
['Biogeochemical flows','Excess nitrogen and phosphorus from farms can feed algal blooms and deplete oxygen in coastal waters.'],
['Ocean acidification','Seawater absorbs CO₂. The resulting changes in chemistry make it harder for many organisms to build shells.'],
['Atmospheric aerosol loading','Airborne particles influence clouds and rainfall. Some also darken ice after settling.',1],
['Stratospheric ozone depletion','Loss of high-altitude ozone lets more damaging ultraviolet radiation reach the surface.'],
['Novel entities','Synthetic chemicals and plastics can accumulate and spread faster than their ecological effects can be assessed.']]
