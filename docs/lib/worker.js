importScripts('core.js','xlsx.js','sheets.js');
onmessage=e=>{ const {buf,name,kind}=e.data,u=new Uint8Array(buf); try{ const p=kind==='all'?S.parseAll(u,name):{[kind]:S.parse(u,name,kind)}; postMessage({ok:p},Object.values(p).map(x=>x.table.m.buffer)); }catch(x){ postMessage({err:x.message||String(x)}); } };
