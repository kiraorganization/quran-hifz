var C='hifz-shell-v20';
var FILES=['./','index.html','style.css','app.js','match.js','qmeta.js','hifz2.js','hifz3.js','hifz4.js','madh.json','indo.json','trl.json','fonts/amiri.woff2','fonts/sch.woff2'];for(var i=0;i<=18;i++)FILES.push('c'+i+'.json');
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(FILES)}).then(function(){return self.skipWaiting()}))});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x.indexOf('hifz-shell-')===0&&x!==C}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}))});
self.addEventListener('fetch',function(e){var u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(fetch(e.request).then(function(r){if(r.ok){var cp=r.clone();caches.open(C).then(function(c){c.put(e.request,cp)})}return r}).catch(function(){return caches.match(e.request,{ignoreSearch:true}).then(function(m){if(m)return m;if(e.request.mode==='navigate')return caches.match('index.html');return new Response('',{status:504,statusText:'offline'})})}))});
