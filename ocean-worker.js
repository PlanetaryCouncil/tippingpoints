importScripts('vendor/hdf5.js','observations.js')
onmessage=async({data:since})=>{
 for(let i=1;i<=5&&dayAt(-i)>since;i++){
 const date=dayAt(-i)
 try{
 const r=await fetch(oceanURL(date),{signal:AbortSignal.timeout(11000),credentials:'omit'})
 if(!r.ok)continue
 const body=await r.arrayBuffer()
 if(body.byteLength>8000000)continue
 const f=new hdf5.File(body)
 postMessage(oceanData(f,date))
 return
 }catch(e){if(e.name==='TimeoutError')break}
 }
 postMessage(null)
}
