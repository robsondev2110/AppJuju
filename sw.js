/* Meu Mundo: abre sem internet. A versão guardada só muda quando o app pede. */
const META='mm-meta',P='mm-v-',BASE=new URL('./',self.location).href;
const ler=async k=>{const r=await(await caches.open(META)).match(k);return r?r.json():null};
const por=async(k,v)=>{const c=await caches.open(META);v?await c.put(k,new Response(JSON.stringify(v))):await c.delete(k)};
const publicada=async()=>{const r=await fetch('versao.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)throw new Error('rede');return r.json()};
const baixar=async m=>{const c=await caches.open(P+m.v);for(const f of m.arquivos){const r=await fetch(f+'?v='+m.v,{cache:'no-store'});if(!r.ok)throw new Error('faltou '+f);const b=await r.blob();if(f==='./'&&!(await b.text()).includes(m.v))throw new Error('versao em mudanca');await c.put(f,new Response(b,{headers:{'content-type':r.headers.get('content-type')||'application/octet-stream'}}))}};
const trocar=async m=>{const a=await ler('ativa');if(a&&a.v!==m.v)await por('antiga',a);await por('ativa',m);await por('pronta');await por('agendada');const g=await ler('antiga');for(const k of await caches.keys())if(k.startsWith(P)&&k!==P+m.v&&!(g&&k===P+g.v))await caches.delete(k)};
self.addEventListener('install',e=>e.waitUntil((async()=>{if(!await ler('ativa')){const m=await publicada();await baixar(m);await por('ativa',m)}await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
const pagina=async req=>{const g=await ler('agendada');if(g)await trocar(g);const a=await ler('ativa'),r=a&&await(await caches.open(P+a.v)).match('./');if(!r)return fetch(req);const i=await(await caches.open('mm-icone')).match('icone-dados');if(!i)return r;const u=await i.text();if(!/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(u))return r;const t=await r.text();return new Response(t.replace(/(<link rel="apple-touch-icon"[^>]*href=")[^"]*/,(m,x)=>x+u),{headers:{'content-type':'text/html; charset=utf-8'}})};
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||!q.url.startsWith(BASE))return;const f=q.url.slice(BASE.length).split(/[?#]/)[0];if(q.mode==='navigate'){if(f===''||f==='index.html')e.respondWith(pagina(q));return}if(f==='versao.json'||f==='sw.js')return;e.respondWith((async()=>{const a=await ler('ativa'),r=a&&await(await caches.open(P+a.v)).match(f);return r||fetch(q)})())});
self.addEventListener('message',e=>{const o=e.ports[0];if(!o)return;e.waitUntil((async()=>{try{const t=e.data&&e.data.t;let r={};
 if(t==='ver'){const m=await publicada(),a=await ler('ativa'),p=await ler('pronta')||await ler('agendada'),g=await ler('antiga'),tem=!!p&&p.v===m.v;r={nova:!a||a.v!==m.v&&!tem,pronta:tem&&a.v!==m.v,nota:m.nota||'',antiga:!!g}}
 else if(t==='baixar'){const m=await publicada();await baixar(m);await por('pronta',m)}
 else if(t==='agendar'){const p=await ler('pronta');if(p){await por('agendada',p);await por('pronta')}}
 else if(t==='usar'){const p=await ler('pronta')||await ler('agendada');if(p)await trocar(p)}
 else if(t==='voltar'){const g=await ler('antiga'),a=await ler('ativa');if(!g)throw new Error('sem anterior');await por('ativa',g);await por('antiga',a);await por('pronta');await por('agendada')}
 o.postMessage({ok:true,...r})}catch(x){o.postMessage({ok:false,erro:String(x.message||x)})}})())});
