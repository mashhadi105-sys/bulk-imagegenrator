const allowedOrigin = 'https://mashhadi105-sys.github.io';
const sizes = new Map([
  ['16:9', [[1024,576],[1536,864]]],
  ['9:16', [[576,1024],[864,1536]]],
  ['4:5', [[768,960],[1024,1280]]],
  ['1:1', [[768,768],[1024,1024]]]
]);

async function render(env, body, prompt) {
  // Existing v0.2 clients retain their original square generation path.
  if (body.ratio === undefined) {
    return env.AI.run('@cf/black-forest-labs/flux-1-schnell',{prompt,steps:4});
  }
  const [width,height] = sizes.get(body.ratio)[body.quality === 'high' ? 1 : 0];
  const form = new FormData();
  form.set('prompt', body.noText ? prompt + '\nRender an illustration without lettering, place names, labels, numerals, captions or watermarks.' : prompt);
  form.set('width',String(width));
  form.set('height',String(height));
  const multipart = new Response(form);
  return env.AI.run('@cf/black-forest-labs/flux-2-klein-4b',{
    multipart:{body:multipart.body,contentType:multipart.headers.get('content-type')}
  });
}
export default {
  async fetch(request, env) {
    const headers = {'Access-Control-Allow-Origin':allowedOrigin,'Cache-Control':'no-store','Vary':'Origin'};
    const error = (status,code)=>Response.json({code},{status,headers});
    if (request.headers.get('Origin') !== allowedOrigin) return error(403,'ORIGIN');
    if (new URL(request.url).pathname !== '/generate') return error(404,'ENDPOINT');
    if (request.method === 'OPTIONS') return new Response(null,{status:204,headers:{
      ...headers,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type'
    }});
    if (request.method !== 'POST') return error(405,'METHOD');
    if (!env.APP_PASSWORD || !env.AI) return error(503,'SETUP');
    if (request.headers.get('Authorization') !== 'Bearer '+env.APP_PASSWORD) return error(401,'PASSWORD');
    let body;
    try {body = await request.json()} catch {return error(400,'PROMPT')}
    const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
    if (!prompt || prompt.length > 2048) return error(400,'PROMPT');
    if (body.ratio !== undefined && (!sizes.has(body.ratio) || !['standard','high'].includes(body.quality) || typeof body.noText !== 'boolean')) return error(400,'OPTIONS');
    try {
      const result = await render(env, body, prompt);
      if (!result?.image) return error(502,'SERVICE');
      const bytes=Uint8Array.from(atob(result.image),c=>c.charCodeAt(0));
      return new Response(bytes,{headers:{...headers,'Content-Type':bytes[0]===0x89?'image/png':'image/jpeg','X-Studio-Version':'0.3','Access-Control-Expose-Headers':'X-Studio-Version'}});
    } catch (e) {
      if (/limit|quota|429|capacity|neurons|1006|3036/i.test(String(e?.message)) || e?.status===429) return error(429,'LIMIT');
      return error(502,'SERVICE');
    }
  }
};
