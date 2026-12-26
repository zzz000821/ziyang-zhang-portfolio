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
 async function readPart({name,length,start},onBytes,retryFrom){
  const connection=new AbortController();
  const stop=()=>connection.abort(abort.signal.reason);
  abort.signal.addEventListener('abort',stop,{once:true});
  let idleTimer;
  const resetIdleTimer=()=>{
   clearTimeout(idleTimer);
   idleTimer=setTimeout(()=>connection.abort(new Error('车站模型下载已停滞，请重试。')),30000);
  };
  resetIdleTimer();
  let reader;
  try{
   const resume=retryFrom>0&&retryFrom<length;
   const response=await fetch(new URL(name,path),{
    signal:connection.signal,
    cache:retryFrom===undefined?'default':'reload',
    headers:resume?{Range:`bytes=${retryFrom}-`}:undefined
   });
   if(!response.ok||!response.body)throw Error('无法读取车站模型 '+name+'（HTTP '+response.status+'）');
   if(response.status===206&&(!resume||response.headers.get('Content-Range')!==`bytes ${retryFrom}-${length-1}/${length}`)){
    throw Error('车站模型续传范围异常 '+name);
   }
   resetIdleTimer();
   reader=response.body.getReader();
   let written=response.status===206?retryFrom:0;
   for(;;){
    const {done,value:bytes}=await reader.read();
    if(done)break;
    resetIdleTimer();
    if(written+bytes.length>length)throw Error('车站模型文件尺寸异常 '+name);
    buffer.set(bytes,start+written);
    written+=bytes.length;
    onBytes(written);
   }
   if(written!==length)throw Error('车站模型文件不完整 '+name);
  }finally{
   clearTimeout(idleTimer);
   reader?.releaseLock();
   connection.abort();
   abort.signal.removeEventListener('abort',stop);
  }
 }
 async function download(){
  while(!abort.signal.aborted&&next<requests.length){
   const part=requests[next++];
   let highWaterMark=0;
   function countBytes(written){
    if(written<=highWaterMark)return;
    loaded+=written-highWaterMark;
    highWaterMark=written;
    onProgress({loaded,total});
   }
   try{
    await readPart(part,countBytes);
   }catch(error){
    if(abort.signal.aborted)throw error;
    await readPart(part,countBytes,highWaterMark);
   }
  }
 }
 try{
  await Promise.all([download(),download(),download()]);
 }catch(error){
  const reason=abort.signal.aborted?abort.signal.reason:error;
  abort.abort();
  throw reason;
 }
 return parse(buffer.buffer,path);
}
