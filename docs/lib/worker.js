importScripts('core.js','xlsx.js','sheets.js');
onmessage=e=>{ try{ const p=S.parse(new Uint8Array(e.data.buf),e.data.name,e.data.kind); postMessage({ok:p},[p.table.m.buffer]); }catch(x){ postMessage({err:x.message||String(x)}); } };
