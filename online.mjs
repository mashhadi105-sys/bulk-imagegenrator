export function workerAddress(value) {
  let url;
  try {url=new URL(value.trim())} catch {throw Error('ENDPOINT')}
  if(url.protocol!=='https:' || !url.hostname.endsWith('.workers.dev') || url.username || url.password || url.port) throw Error('ENDPOINT');
  return url.origin+'/generate';
}
export async function onlineImage(endpoint,password,prompt,options) {
  if(!password) throw Error('PASSWORD');
  if(prompt.length>2048) throw Error('PROMPT');
  let response;
  try {response=await fetch(workerAddress(endpoint),{method:'POST',redirect:'error',
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+password},body:JSON.stringify({prompt,...options})})}
  catch(e){throw Error(e.message==='ENDPOINT'?'ENDPOINT':'NETWORK')}
  if(!response.ok) {
    const data=await response.json().catch(()=>({}));
    throw Error(data.code || (response.status===429?'LIMIT':'SERVICE'));
  }
  if(response.headers.get('X-Studio-Version')!=='0.3') throw Error('UPDATE_WORKER');
  const file=await response.blob();
  if(!file.type.startsWith('image/')) throw Error('SERVICE');
  // All existing exports expect genuine PNG bytes.
  const bitmap=await createImageBitmap(file);
  try {
    const [w,h]=options.ratio.split(':').map(Number);
    if(bitmap.width*h!==bitmap.height*w) throw Error('WRONG_RATIO');
    const canvas=document.createElement('canvas');
    canvas.width=bitmap.width;canvas.height=bitmap.height;
    canvas.getContext('2d').drawImage(bitmap,0,0);
    return await new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('SERVICE')),'image/png'));
  } finally { bitmap.close() }
}
