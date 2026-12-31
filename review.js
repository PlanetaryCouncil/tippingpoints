const repoURL='https://github.com/PlanetaryCouncil/tippingpoints'
function reviewLink(id,name){
 const body='Record: '+id+' · '+name+'\n\nWhat I checked (location, date, units or direction):\n\nSource URL and exact page, figure or data field:\n\nWhat I found and how to reproduce it:\n\nSuggested change and remaining uncertainty:\n'
 const q=new URLSearchParams({title:'Review '+id+' · '+name,body})
 return '<a class="audit" target="_blank" rel="noopener" href="'+repoURL+'/issues/new?'+q+'">Review on GitHub · '+id+'</a>'
}
function reviewPanel(){
 fill('Open research','Review the data',`
 <p>We map climate systems together so you can check where they interact. Help us find missing evidence, errors and links that depend on the region.</p>
 <h3>Try one connection</h3>
 <p>Could weaker Atlantic circulation affect rainfall differently in the north and south of the Amazon?</p>
 ${row('Explore Atlantic overturning','entry(47)','water')}
 <h3>Check a data point</h3>
 <p>Choose a record, compare its claim with the cited source and include the page or dataset in your review.</p>
 <a class="audit" href="${repoURL}/issues/new/choose" target="_blank" rel="noopener">Contribute a finding</a>
 <a href="${repoURL}#readme" target="_blank" rel="noopener">Read the contribution guide</a>
 <h3>For automated reviews</h3>
 <a href="data/manifest.json" target="_blank">Catalogue and checksums · JSON</a>
 <a href="data/atlas.json" target="_blank">Records, interactions and sources · JSON</a>
 <a href="llms.txt" target="_blank">Reviewer guide · llms.txt</a>`)
}
