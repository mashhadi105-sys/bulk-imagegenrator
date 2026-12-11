const allowedOrigin = 'https://mashhadi105-sys.github.io';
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
    try {
      const result = await env.AI.run('@cf/black-forest-labs/flux-1-schnell',{prompt,steps:4});
      if (!result?.image) return error(502,'SERVICE');
      const bytes=Uint8Array.from(atob(result.image),c=>c.charCodeAt(0));
      return new Response(bytes,{headers:{...headers,'Content-Type':'image/jpeg'}});
    } catch (e) {
      if (/limit|quota|429|capacity|neurons|1006|3036/i.test(String(e?.message)) || e?.status===429) return error(429,'LIMIT');
      return error(502,'SERVICE');
    }
  }
};
