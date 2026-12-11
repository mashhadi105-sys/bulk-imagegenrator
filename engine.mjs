import {Tokenizer} from './vendor/tokenizers.mjs';

const base = 'https://huggingface.co/gizza-ai/sd-turbo-web/resolve/d2df2e40f2251622ec60053b0e9bfa8c64b7f14d/';
const runtime = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.24.3/dist/';
let tokenizer;
export async function deviceCheck() {
  if (!isSecureContext || !navigator.gpu) throw Error('WEBGPU');
  const adapter = await navigator.gpu.requestAdapter();
  if (!adapter) throw Error('WEBGPU');
  if (!globalThis.caches || !globalThis.indexedDB) throw Error('STORAGE');
}
async function weight(entry, status) {
  const cache = await caches.open('bis-sdturbo-q8-v1');
  const url = base + entry.path;
  let response = await cache.match(url);
  if (!response) {
    const remote = await fetch(url);
    if (!remote.ok || !remote.body) throw Error('Download HTTP ' + remote.status);
    let received = 0;
    const monitor = new TransformStream({
      transform(chunk, controller) {
        received += chunk.byteLength;
        status('download', entry.path.split('/').slice(-2).join('/') + ' · ' + Math.floor(received / entry.bytes * 100) + '%');
        controller.enqueue(chunk);
      },
      flush() { if (received !== entry.bytes) throw Error('Incomplete model download'); }
    });
    await cache.put(url, new Response(remote.body.pipeThrough(monitor)));
    response = await cache.match(url);
  }
  const buffer = await response.arrayBuffer();
  if (buffer.byteLength !== entry.bytes) {
    await cache.delete(url);
    throw Error('Incomplete cache. Retry.');
  }
  return new Uint8Array(buffer);
}
export function tokenIds(model, prompt) {
  const ids = model.encode(prompt, {add_special_tokens:true}).ids.slice(0,77);
  ids[ids.length - 1] = 49407;
  const padded = new Int32Array(77);
  padded.set(ids);
  return padded;
}
export async function generate(prompt, status) {
  await deviceCheck();
  const ort = await import(runtime + 'ort.webgpu.min.mjs');
  ort.env.wasm.wasmPaths = runtime;
  ort.env.wasm.numThreads = 1;
  const manifest = await (await fetch('./manifest.json')).json();
  if (!tokenizer) {
    const data = await weight(manifest.shared[0],status);
    const config = await (await fetch('./tokenizer-config.json')).json();
    tokenizer = new Tokenizer(JSON.parse(new TextDecoder().decode(data)),config);
  }
  // Release each network before loading the next, to reduce peak device memory.
  async function infer(name, feeds) {
    const entries = manifest.variants.nof16q8.files.filter(e => e.path.startsWith('nof16q8/'+name+'/'));
    const graph = await weight(entries[0],status);
    const data = await weight(entries[1],status);
    status('infer',name);
    const session = await ort.InferenceSession.create(graph,{
      executionProviders:['webgpu'],externalData:[{path:'model.onnx.data',data}]
    });
    try {
      const out = await session.run(feeds);
      const first = out[session.outputNames[0]];
      return new ort.Tensor(first.type,first.data.slice(),first.dims);
    } finally { await session.release(); }
  }
  const embedding = await infer('text_encoder',{input_ids:new ort.Tensor('int32', tokenIds(tokenizer,prompt),[1,77])});
  let alpha = 1;
  for (let i=0;i<1000;i++) {
    const betaRoot = Math.sqrt(.00085)+(Math.sqrt(.012)-Math.sqrt(.00085))*i/999;
    alpha *= 1-betaRoot*betaRoot;
  }
  const sigma = Math.sqrt((1-alpha)/alpha);
  const noise = Float32Array.from({length:4*64*64},()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random()));
  const scaled = noise.map(x=>x*sigma/Math.hypot(1,sigma));
  const shape = [1,4,64,64];
  const eps = await infer('unet',{sample:new ort.Tensor('float32',scaled,shape),timestep:new ort.Tensor('int64',BigInt64Array.of(999n),[1]),encoder_hidden_states:embedding});
  const latent = noise.map((x,i)=>sigma*(x-eps.data[i])/.18215);
  const decoded = await infer('vae_decoder',{latent_sample:new ort.Tensor('float32',latent,shape)});
  const canvas = document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(512,512);
  const plane = 512*512;
  if(decoded.data.length!==3*plane || !decoded.data.every(Number.isFinite)) throw Error('Invalid model output');
  for(let i=0;i<plane;i++){
    for(let c=0;c<3;c++) pixels.data[4*i+c]=(decoded.data[c*plane+i]+1)*127.5;
    pixels.data[4*i+3]=255;
  }
  ctx.putImageData(pixels,0,0);
  return await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG')),'image/png'));
}
