// Keep each release's HTML, lazy scripts and PDF dependencies together.
const prefix='cubelic-backstage-';
const release='v51', version=prefix+release;
const build='51.1';
const root=self.registration.scope;
const groups={
  editor:['','app.js','style.css','editor.css'],
  policy:['privacy/'],
  render:['pdf.js','pdf-vendor.js','stage.ttf'],
  verify:['pdf.min.mjs','pdf.worker.min.mjs'],
  icons:['manifest.webmanifest','icon-192.png','icon-512.png','maskable-512.png','apple-touch-icon.png']
};
const fingerprints={
  "app.js": "86ceeef0bfd1c16386988275494ca0119e2708dfff039dfbf09904940e358ca7",
  "style.css": "ce1a0228470c5550dc260a3de2db432d407e5ebab46a14772d1442ad36c2d499",
  "editor.css": "87cddedba4ee878eb7e5c81ae71408c62f631996c0a7452e8c3809b89dcd0b7d",
  "privacy/": "cab9238024f9e75eb1bd8050ce759177b85bf8912ffbb0bb75a3abf899edaaef",
  "pdf.js": "bdf1b4801cad1611123381b1365279ec1fcb5ab6367b68d4ce19ef6cb4617dbd",
  "pdf-vendor.js": "ed1db14f58f6c945121574594c3588ad0a12b23f431588394a41ea183a3245da",
  "stage.ttf": "bc69c320e9b662c5f607e4169d9d48d949e7219fd7e274fae496a759fa3e218c",
  "pdf.min.mjs": "27fc2a057a00f92a4334ad06e17dbd7259912954e9fb7f76400bcca5fd190a9c",
  "pdf.worker.min.mjs": "1baa1844c89c80a5b2797c916e75ab29254be46d8e9cb53cb6364d7aad84be36",
  "manifest.webmanifest": "345a0ecf7fd766ab2ccaaed83bb72d8d63b77ee0b07a9dcb5886675155a49eda",
  "icon-192.png": "b028e7c91c9d51eabb4ad67cd0da3ce1e70258f81cee984ffacac78450eda538",
  "icon-512.png": "aa76348a89559eb597ae244bc0c28bf42cb39c0bff41dba9cdd627b26de648f8",
  "maskable-512.png": "b7581702d72fdc16aabf75cfcc5980ec58541b3ceb9aefd34c585e156d383ac6",
  "apple-touch-icon.png": "4b262f1cff2e302aa6e9cbbae2f7ac6e1485b22a8e1241668d4a41b13363cfe5"
};
const resources=Object.values(groups).flat();
const urlOf=name=>new URL(name,root).href;
const running=new Map();
async function obtain(name,cache){
  const key=urlOf(name);
  const found=await cache.match(key);
  if(found)return found;
  if(!running.has(name))running.set(name,(async()=>{
    const response=await fetch(key,{cache:'reload',redirect:'error'});
    if(!response.ok||response.status!==200)throw Error(name+' unavailable');
    if(!name){
      if(!(await response.clone().text()).includes('id="app-version">舞台裏セトリ '+release+'<'))throw Error('HTML version');
    }else{
      const bytes=await response.clone().arrayBuffer();
      const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('');
      if(hash!==fingerprints[name])throw Error(name+' version');
    }
    await cache.put(key,response.clone());
    return response;
  })().finally(()=>running.delete(name)));
  return (await running.get(name)).clone();
}
async function audit(repair=false){
  const cache=await caches.open(version);
  if(repair)await Promise.allSettled(resources.map(n=>obtain(n,cache)));
  const keys=new Set((await cache.keys()).map(req=>req.url));
  const missing=resources.filter(n=>!keys.has(urlOf(n)));
  return {release,build,missing,ready:Object.fromEntries(Object.entries(groups).map(([k,names])=>[k,names.every(n=>!missing.includes(n))]))};
}
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(version);
    await Promise.all(groups.editor.map(n=>obtain(n,cache)));
    // First installs activate with just the editor. Upgrades must not drop
    // a previously usable offline PDF tool if this download was interrupted.
    if(self.registration.active){
      const previous=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version);
      const needed=[...groups.render,...groups.verify];
      const status=await audit(true);
      for(const name of needed)if(status.missing.includes(name)){
        for(const old of previous)if(await caches.match(urlOf(name),{cacheName:old}))throw Error('Incomplete offline update');
      }
    }
  })());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{
    await self.clients.claim();
    // Open tabs can still ask for lazy assets from their own revision.
    const tabs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
    if(!tabs.some(t=>t.url.startsWith(root))){
      const keys=(await caches.keys()).filter(k=>k.startsWith(prefix)&&k!==version);
      await Promise.all(keys.map(k=>caches.delete(k)));
    }
  })());
});

// One-use, in-memory handoff while a tab reloads. Never cache a Google credential.
const reloads = new Map();
self.addEventListener('message', event => {
  const {source, data} = event;
  if (source?.type !== 'window' || source.frameType !== 'top-level') return;
  const url = new URL(source.url);
  if (url.origin + url.pathname !== self.registration.scope) return;
  if (typeof data?.key !== 'string' || !data.sheetId) return;
  const now = Date.now();
  if (data.type === 'prepare-reload' && data.session?.until > now) {
    const entry = {sheetId:data.sheetId, session:data.session, expires:Math.min(now + 15000, data.session.until)};
    reloads.set(data.key, entry);
    setTimeout(() => reloads.delete(data.key), entry.expires - now);
  } else if (data.type === 'resume-reload' && event.ports[0]) {
    const entry = reloads.get(data.key);
    reloads.delete(data.key);
    event.ports[0].postMessage(entry && entry.expires > now && entry.sheetId === data.sheetId ? entry.session : null);
  }
});

self.addEventListener('message',event=>{
  const {data,source}=event;
  if(!source?.url?.startsWith(root)||source.frameType!=='top-level')return;
  if(data?.type==='activate-release'){
    event.waitUntil((async()=>{
      const info=await audit(false);
      if(!info.ready.editor)return event.ports[0]?.postMessage({error:true});
      await self.skipWaiting();
    })());
  }
  if(data?.type==='cache-status')event.waitUntil(audit(data.repair===true).then(
    result=>event.ports[0]?.postMessage(result),()=>event.ports[0]?.postMessage({error:true})));
});
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(root))return;
  const url=new URL(request.url),pin=url.searchParams.get('release');
  url.search='';url.hash='';
  const name=url.href.slice(root.length);
  if(!resources.includes(name))return;
  event.respondWith((async()=>{
    if(pin&&pin!==release&&/^v\d+$/.test(pin)){
      return await caches.match(url.href,{cacheName:prefix+pin+(['v47','v50'].includes(pin)?'-2':'')})||Response.error();
    }
    const cache=await caches.open(version);
    return obtain(name,cache);
  })().catch(()=>Response.error()));
});
