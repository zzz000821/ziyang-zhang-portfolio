import {stationParts} from './station-parts.js';

export async function loadStationModel(parse, onProgress){
 const total=stationParts.reduce((sum,part)=>sum+part[1],0);
 const buffer=new Uint8Array(total);
 const path=new URL('.',import.meta.url).href;
 let loaded=0;
 let next=0;
 let offset=0;
 const requests=stationParts.map(([name,length])=>{
  const start=offset;
  offset+=length;
  return {name,length,start};
 });
 const abort=new AbortController();
 let idleTimer;
 function resetIdleTimer(){
  clearTimeout(idleTimer);
  idleTimer=setTimeout(()=>abort.abort(new Error('车站模型下载已停滞，请刷新后重试。')),45000);
 }
 resetIdleTimer();
 async function download(){
  while(next<requests.length){
   const {name,length,start}=requests[next++];
   const response=await fetch(new URL(name,path),{signal:abort.signal});
   if(!response.ok||!response.body)throw Error('无法读取车站模型 '+name+'（HTTP '+response.status+'）');
   resetIdleTimer();
   let written=0;
   const reader=response.body.getReader();
   try{
    for(;;){
     const {done,value:bytes}=await reader.read();
     if(done)break;
     resetIdleTimer();
     if(written+bytes.length>length)throw Error('车站模型文件尺寸异常 '+name);
     buffer.set(bytes,start+written);
     written+=bytes.length;
     loaded+=bytes.length;
     onProgress({loaded,total});
    }
   }finally{
    reader.releaseLock();
   }
   if(written!==length)throw Error('车站模型文件不完整 '+name);
  }
 }
 try{
  await Promise.all([download(),download()]);
 }catch(error){
  const reason=abort.signal.aborted?abort.signal.reason:error;
  abort.abort();
  throw reason;
 }finally{
  clearTimeout(idleTimer);
 }
 return parse(buffer.buffer,path);
}
