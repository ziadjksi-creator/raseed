/* المشترك بين الموقع والتطبيق: تنظيف الباركود والفروع، التشفير، والقراءة من GitHub */
(function(g){
const R={};
const h=(g.location&&g.location.hostname)||'';
R.owner=h.endsWith('.github.io')?h.split('.')[0]:'ziadjksi-creator';
R.repo='raseed'; R.branch='data';
R.api=()=>(g.RASEED_API||'https://api.github.com')+`/repos/${R.owner}/${R.repo}`;
R.raw=()=>(g.RASEED_RAW||'https://raw.githubusercontent.com')+`/${R.owner}/${R.repo}`;
const AR='٠١٢٣٤٥٦٧٨٩',FA='۰۱۲۳۴۵۶۷۸۹';
R.digits=s=>String(s).replace(/[٠-٩]/g,c=>AR.indexOf(c)).replace(/[۰-۹]/g,c=>FA.indexOf(c));
R.norm=s=>R.digits(s==null?'':s).toLowerCase().replace(/[\u064B-\u065F\u0670\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').replace(/[\s\u00A0_]+/g,' ').trim();
R.branchKey=s=>R.norm(s).replace(/^(ال)?فرع\s+/,'').replace(/[^\p{L}\p{N}]+/gu,'').replace(/^ال/,'');
/* شكل الباركود المعروض */
R.code=v=>{ if(v==null) return ''; if(typeof v==='number') return isFinite(v)?(Number.isInteger(v)?v.toFixed(0):String(v)):''; return R.digits(v).replace(/[\s\u00A0\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF'"`]/g,'').replace(/\.0+$/,''); };
R.key=v=>{ const c=R.code(v).toUpperCase(); return /^\d+$/.test(c)?(c.replace(/^0+/,'')||'0'):c; };
R.broken=v=>typeof v==='string'&&/^\d([.,]\d+)?E\+?\d+$/i.test(v.trim());
R.num=v=>{ if(typeof v==='number') return isFinite(v)?v:null; if(v==null) return null; let s=R.digits(v).replace(/٫/g,'.').replace(/[,٬\s\u00A0]/g,''); if(s===''||s==='-') return null; if(/^\(.*\)$/.test(s)) s='-'+s.slice(1,-1); return /^[+-]?(\d+\.?\d*|\.\d+)$/.test(s)?+s:NaN; };
R.cover=(q,s)=>s>0?Math.max(0,q)/s*30:null;

/* --- تشفير --- */
const te=new TextEncoder(),td=new TextDecoder();
R.b64=u=>{ let s=''; for(let i=0;i<u.length;i+=32768) s+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); return btoa(s); };
R.unb64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const ABC='23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
R.newCode=()=>{ const r=crypto.getRandomValues(new Uint8Array(20)); return [...r].map((x,i)=>(i&&i%5===0?'-':'')+ABC[x&31]).join(''); };
R.cleanCode=s=>{ s=String(s||''); const m=s.match(/[#&]k=([^&\s]+)/); s=(m?decodeURIComponent(m[1]):s).toUpperCase().replace(/[^A-Z0-9]/g,''); return s.length===20?s.match(/.{5}/g).join('-'):''; };
R.deriveKey=async(code,salt)=>crypto.subtle.deriveKey({name:'PBKDF2',salt:R.unb64(salt),iterations:100000,hash:'SHA-256'},await crypto.subtle.importKey('raw',te.encode(code.replace(/-/g,'')),'PBKDF2',false,['deriveKey']),{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
R.seal=async(key,u8)=>{ const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,u8)),o=new Uint8Array(12+c.length); o.set(iv); o.set(c,12); return o; };
R.open=async(key,u8)=>new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:u8.subarray(0,12)},key,u8.subarray(12)));
const pipe=async(u8,S)=>new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(S)).arrayBuffer());
R.gz=u=>pipe(u,new CompressionStream('gzip')); R.ungz=u=>pipe(u,new DecompressionStream('gzip'));
R.sealJSON=async(k,o)=>R.b64(await R.seal(k,te.encode(JSON.stringify(o))));
R.openJSON=async(k,s)=>JSON.parse(td.decode(await R.open(k,R.unb64(s))));

/* --- جدول: {branches[],codes[],names[],m:Float32Array صفوف×فروع} --- */
R.empty=()=>({branches:[],codes:[],names:[],m:new Float32Array(0)});
R.pack=async(key,t)=>{ const hd=te.encode(JSON.stringify({branches:t.branches,codes:t.codes,names:t.names})),pad=(4-hd.length%4)%4,o=new Uint8Array(4+hd.length+pad+t.m.byteLength); new DataView(o.buffer).setUint32(0,hd.length,true); o.set(hd,4); o.set(new Uint8Array(t.m.buffer,t.m.byteOffset,t.m.byteLength),4+hd.length+pad); return R.seal(key,await R.gz(o)); };
R.unpack=async(key,u8)=>{ const o=await R.ungz(await R.open(key,u8)),n=new DataView(o.buffer).getUint32(0,true),hd=JSON.parse(td.decode(o.subarray(4,4+n))),st=4+n+(4-n%4)%4; hd.m=new Float32Array(o.buffer.slice(st)); return hd; };
/* دمج جدول جديد فوق القديم: الخانات اللي في الجديد بتكسب */
R.merge=(a,b)=>{ const br=a.branches.slice(),bk=new Map(br.map((x,i)=>[R.branchKey(x),i])),bm=b.branches.map(x=>{ const k=R.branchKey(x); if(!bk.has(k)){ bk.set(k,br.length); br.push(x); } return bk.get(k); });
  const codes=a.codes.slice(),names=a.names.slice(),ix=new Map(codes.map((c,i)=>[R.key(c),i])),rows=b.codes.map((c,i)=>{ const k=R.key(c); let r=ix.get(k); if(r==null){ r=codes.length; ix.set(k,r); codes.push(c); names.push(b.names[i]); } else if(b.names[i]) names[r]=b.names[i]; return r; });
  const W=br.length,w=a.branches.length,v=b.branches.length,m=new Float32Array(codes.length*W); for(let r=0;r<a.codes.length;r++) for(let c=0;c<w;c++) m[r*W+c]=a.m[r*w+c];
  for(let i=0;i<rows.length;i++) for(let c=0;c<v;c++){ const x=b.m[i*v+c]; if(x===x) m[rows[i]*W+bm[c]]=x; } return {branches:br,codes,names,m}; };
R.zeroNaN=t=>{ for(let i=0;i<t.m.length;i++) if(t.m[i]!==t.m[i]) t.m[i]=0; return t; };
R.dropRows=(t,keys)=>{ const s=new Set(keys.map(R.key)),w=t.branches.length,keep=[]; t.codes.forEach((c,i)=>{ if(!s.has(R.key(c))) keep.push(i); }); const m=new Float32Array(keep.length*w); keep.forEach((r,i)=>m.set(t.m.subarray(r*w,r*w+w),i*w)); return {branches:t.branches,codes:keep.map(i=>t.codes[i]),names:keep.map(i=>t.names[i]),m}; };
R.dropBranch=(t,name)=>{ const k=R.branchKey(name),keep=t.branches.map((b,i)=>R.branchKey(b)===k?-1:i).filter(i=>i>=0),w=t.branches.length,W=keep.length,m=new Float32Array(t.codes.length*W); for(let r=0;r<t.codes.length;r++) for(let c=0;c<W;c++) m[r*W+c]=t.m[r*w+keep[c]]; return {branches:keep.map(i=>t.branches[i]),codes:t.codes,names:t.names,m}; };
/* النموذج الموحد: ربط المخزون والبيع بالباركود + اسم الفرع */
R.join=(st,sa)=>{ const br=[],bk=new Map(),mp=t=>t.branches.map(x=>{ const k=R.branchKey(x); if(!bk.has(k)){ bk.set(k,br.length); br.push(String(x).replace(/^\s*فرع\s+/,'')); } return bk.get(k); }),b1=mp(st),b2=mp(sa),codes=[],names=[],ix=new Map(),rw=t=>t.codes.map((c,i)=>{ const k=R.key(c); let r=ix.get(k); if(r==null){ r=codes.length; ix.set(k,r); codes.push(c); names.push(t.names[i]||''); } else if(!names[r]) names[r]=t.names[i]||''; return r; }),r1=rw(st),r2=rw(sa),W=br.length,q=new Float32Array(codes.length*W),s=new Float32Array(codes.length*W);
  const fill=(t,rs,bs,o)=>{ const w=t.branches.length; for(let i=0;i<rs.length;i++) for(let c=0;c<w;c++) o[rs[i]*W+bs[c]]=t.m[i*w+c]; }; fill(st,r1,b1,q); fill(sa,r2,b2,s); return {branches:br,codes,names,q,s,ix,W}; };

/* --- قراءة من GitHub ---
   البيانات على فرع data: يا إما raseed-<وقت>.bin (رفع من صفحة GitHub، الأحدث بيكسب)، يا إما manifest.json + ملفين (نشر بمفتاح). */
const hd=a=>({Accept:a,...(R.token?{Authorization:'Bearer '+R.token}:{})});
R.head=async()=>{ const r=await fetch(`${R.api()}/commits/${R.branch}`,{headers:hd('application/vnd.github.sha'),cache:'no-store'}); if(r.ok) return (await r.text()).trim(); if(r.status===404||r.status===409||r.status===422) return null; throw Error('head '+r.status); };
R.bundle=(man,parts)=>{ const names=Object.keys(parts),h=te.encode(JSON.stringify({...man,parts:names.map(n=>[n,parts[n].length])})),o=new Uint8Array(8+h.length+names.reduce((a,n)=>a+parts[n].length,0)); o.set(te.encode('RSD2')); new DataView(o.buffer).setUint32(4,h.length,true); o.set(h,8); let p=8+h.length; for(const n of names){ o.set(parts[n],p); p+=parts[n].length; } return o; };
R.unbundle=u=>{ if(td.decode(u.subarray(0,4))!=='RSD2') throw Error('bundle'); const n=new DataView(u.buffer,u.byteOffset).getUint32(4,true),m=JSON.parse(td.decode(u.subarray(8,8+n))),parts={}; let p=8+n; for(const [k,l] of m.parts){ parts[k]=u.slice(p,p+l); p+=l; } if(p!==u.length) throw Error('bundle size'); return {fmt:2,salt:m.salt,meta:m.meta,parts}; };
R.newest=tree=>tree.map(x=>[+(x.path.match(/^raseed-(\d+)[^/]*\.bin$/)||[])[1],x.path]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0])[0]?.[1];
/* known: آخر نسخة عندنا. بترجع null لو مفيش بيانات، أو {same:true} لو مفيش جديد */
R.manifest=async known=>{ let ref; try{ ref=await R.head(); }catch(e){ const r=await fetch(`${R.raw()}/${R.branch}/manifest.json?t=${Date.now()}`,{cache:'no-store'}); if(!r.ok) throw Error('net'); return {...await r.json(),ref:R.branch}; }
  if(ref===null) return null; if(ref===known) return {same:true,ref}; const r=await fetch(`${R.api()}/git/trees/${ref}`,{headers:hd('application/vnd.github+json')}); if(!r.ok) throw Error('tree '+r.status); const t=(await r.json()).tree,b=R.newest(t); if(b) return {...R.unbundle(await R.file(ref,b)),ref}; if(!t.some(x=>x.path==='manifest.json')) return null; return {...JSON.parse(td.decode(await R.file(ref,'manifest.json'))),ref}; };
R.file=async(ref,name)=>{ const r=await fetch(`${R.raw()}/${ref}/${encodeURIComponent(name)}`); if(!r.ok) throw Error('file '+r.status); return new Uint8Array(await r.arrayBuffer()); };

/* --- تخزين محلي --- */
const db=()=>new Promise((a,b)=>{ const q=indexedDB.open('raseed',1); q.onupgradeneeded=()=>q.result.createObjectStore('kv'); q.onsuccess=()=>a(q.result); q.onerror=()=>b(q.error); });
const tx=async(m,f)=>{ const d=await db(); try{ return await new Promise((a,b)=>{ const t=d.transaction('kv',m),r=f(t.objectStore('kv')); t.oncomplete=()=>a(r.result); t.onerror=t.onabort=()=>b(t.error); }); }finally{ d.close(); } };
R.get=k=>tx('readonly',s=>s.get(k)); R.set=(k,v)=>tx('readwrite',s=>s.put(v,k)); R.del=k=>tx('readwrite',s=>s.delete(k));
R.ls={get:k=>{ try{ return localStorage.getItem('raseed.'+k); }catch(e){ return null; } },set:(k,v)=>{ try{ v==null?localStorage.removeItem('raseed.'+k):localStorage.setItem('raseed.'+k,v); }catch(e){} }};
R.esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
R.fmt=(n,d=0)=>n==null?'—':Number(n).toLocaleString('en-US',{maximumFractionDigits:d});
R.when=t=>t?new Date(t).toLocaleString('ar-EG-u-nu-latn',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'—';
g.R=R;
})(typeof self!=='undefined'?self:globalThis);
