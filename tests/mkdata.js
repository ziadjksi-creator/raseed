const X=require('xlsx-js-style'),fs=require('fs');let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const br=['الربيع','تبوك','حائل','الدمام','الخبر','الاحساء','القصيم','لبن','التخصصي','الفيحاء',...Array.from({length:15},(_,i)=>'تجريبي '+(i+1))],w=['شامبو','بلسم','كريم شعر','صابون','عطر','غسول','مزيل عرق','زيت شعر'];
const ean=i=>{const s='628'+String(100000000+i);let t=0;for(let k=0;k<12;k++)t+=+s[k]*(k%2?3:1);return s+(10-t%10)%10};
const N=80000,a=[['باركود','اسم الصنف',...br.map(b=>'فرع '+b),'الإجمالي']],b=[['باركود','اسم الصنف',...br.slice(0,24),'فرع زيادة']];
for(let i=0;i<N;i++){const n=`${w[i%8]} تجربة ${i} - ${[200,400,700][i%3]} مل`;a.push([+ean(i),n,...br.map(()=>rnd()<.3?0:Math.floor(rnd()*90)),1]);b.push([ean(i),n,...br.map(()=>rnd()<.2?0:Math.floor(rnd()*60))])}
const wr=(d,f)=>X.writeFile({SheetNames:['S'],Sheets:{S:X.utils.aoa_to_sheet(d)}},f,{compression:true});wr(a,'/tmp/stock.xlsx');wr(b,'/tmp/sales.xlsx');wr([['الباركود'],[+ean(5)],[ean(10)],[ean(5)],['111222333']],'/tmp/codes.xlsx');
fs.writeFileSync('/tmp/exp.json',JSON.stringify({ean5:ean(5),row5:a[6],s5:b[6]}));
