#!/usr/bin/env node
/* ينشر ملف المخزون والبيع لتطبيق رصيد.
   RASEED_CODE=كود-الربط node tools/publish.js <file.xlsx> <mtimeMs> [--dry]
   محتاج xlsx-js-style (npm i --no-save xlsx-js-style) وصلاحية push على الريبو. */
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');require('../docs/lib/core.js');globalThis.XLSX=require('xlsx-js-style');require('../docs/lib/sheets.js');
const REPO='https://github.com/ziadjksi-creator/raseed',[file,mt]=process.argv.slice(2),dry=process.argv.includes('--dry'),sum=t=>{let s=0;for(const x of t.m)s+=x===x?x:0;return Math.round(s)};
const die=m=>{ console.log('RESULT: FAILED -',m); process.exit(1); };
(async()=>{ const code=R.cleanCode(process.env.RASEED_CODE||''); if(!code) die('كود الربط ناقص'); if(!file||!fs.existsSync(file)) die('الملف مش موجود'); const src={name:path.basename(file),mtime:+mt||0};
  const d=fs.mkdtempSync(path.join(os.tmpdir(),'rsd-')),git=(...a)=>execFileSync('git',a,{cwd:d,encoding:'utf8',stdio:['ignore','pipe','pipe']}).trim(); execFileSync('git',['clone','-q','--depth','1','-b','data',REPO,d],{stdio:'inherit'}); const head=git('rev-parse','HEAD');
  let salt=null,old=null; const n=R.newest(fs.readdirSync(d).map(p=>({path:p}))),mf=path.join(d,'manifest.json'),m=n?R.unbundle(new Uint8Array(fs.readFileSync(path.join(d,n)))):fs.existsSync(mf)?JSON.parse(fs.readFileSync(mf)):null; let key;
  if(m){ salt=m.salt; key=await R.deriveKey(code,salt); try{ old=await R.openJSON(key,m.meta); }catch(e){ die('كود الربط مش مطابق للبيانات المنشورة. ماغيّرتش حاجة.'); } } else { salt=R.b64(crypto.getRandomValues(new Uint8Array(16))); key=await R.deriveKey(code,salt); }
  if(old&&old.src&&src.mtime&&old.src.mtime===src.mtime&&old.src.name===src.name){ console.log('RESULT: NO_CHANGE - نفس الملف المنشور'); return; }
  let p; try{ p=S.parseAll(new Uint8Array(fs.readFileSync(file)),file); }catch(e){ die(e.message); } if(!p.stock||!p.sales) die('لازم الملف يكون فيه شيت مخزون وشيت البيع.');
  for(const k of ['stock','sales']) if(old&&old[k]&&p[k].table.codes.length<old[k].rows*.5&&!process.argv.includes('--force')) die(`${k}: عدد الأصناف ${p[k].table.codes.length} أقل من نص المنشور ${old[k].rows}. ماغيّرتش حاجة.`);
  const now=Date.now(),meta={at:now,src},parts={},want={}; for(const k of ['stock','sales']){ const t=R.zeroNaN(p[k].table); want[k]=sum(t); const u=await R.pack(key,t),f=`${k}-${require('crypto').createHash('sha256').update(u).digest('hex').slice(0,16)}.bin`; parts[f]=u; meta[k]={file:f,rows:t.codes.length,branches:t.branches.length,at:now}; }
  const u=R.bundle({salt,meta:await R.sealJSON(key,meta)},parts),b=R.unbundle(u); for(const k of ['stock','sales']) if(sum(await R.unpack(key,b.parts[meta[k].file]))!==want[k]) die('المراجعة بعد التشفير مش مطابقة.');
  const bk=p.sales.table.branches.map(R.branchKey),odd=p.stock.table.branches.filter(x=>!bk.includes(R.branchKey(x))); console.log(JSON.stringify({stock:{items:meta.stock.rows,branches:meta.stock.branches,total:want.stock,dup:p.stock.rep.dup},sales:{items:meta.sales.rows,branches:meta.sales.branches,total:want.sales,dup:p.sales.rep.dup},branchesWithoutSales:odd,sizeMB:+(u.length/1048576).toFixed(2)},null,1));
  if(dry){ console.log('RESULT: DRY_RUN_OK'); return; }
  git('checkout','-q','--orphan','next'); git('rm','-rfq','.'); fs.writeFileSync(path.join(d,`raseed-${now}.bin`),u); git('add','-A'); git('-c','user.name=raseed','-c','user.email=raseed@users.noreply.github.com','commit','-qm','data'); git('push','-q',`--force-with-lease=data:${head}`,'origin','next:data'); if(git('ls-remote','origin','refs/heads/data').split('\t')[0]!==git('rev-parse','HEAD')) die('الرفع ماوصلش.'); console.log('RESULT: PUBLISHED'); })().catch(e=>die(e.stderr||e.message));
