import json,re,sys,time,subprocess,openpyxl
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
X=json.load(open('/tmp/exp.json')); code=X['ean5']
L=dict(zip('0123456789','0001101 0011001 0010011 0111101 0100011 0110001 0101111 0111011 0110111 0001011'.split())); P='LLLLLL LLGLGG LLGGLG LLGGGL LGLLGG LGGLLG LGGGLL LGLGLG LGLGGL LGGLGL'.split()
inv=lambda s:''.join('10'[int(c)] for c in s); bits='101'+''.join(L[d] if p=='L' else inv(L[d])[::-1] for d,p in zip(code[1:7],P[int(code[0])]))+'01010'+''.join(inv(L[d]) for d in code[7:])+'101'
im=Image.new('RGB',(1280,720),'#999'); d=ImageDraw.Draw(im); d.rectangle((420,180,860,540),fill='white')
for i,b in enumerate(bits):
    if b=='1': d.rectangle((497+i*3,220,499+i*3,500),fill='black')
im.save('/tmp/bc.png'); subprocess.run('ffmpeg -y -loglevel error -loop 1 -i /tmp/bc.png -t 1 -r 10 -pix_fmt yuv420p /tmp/bc.y4m',shell=True,check=True)

import os,urllib.request
U='http://localhost:8123/raseed/'; init="self.RASEED_API='http://localhost:8123/api';self.RASEED_RAW='http://localhost:8123/raw';"; BOTH=os.environ.get('BOTH','/tmp/both.xlsx')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture=/tmp/bc.y4m'])
    A=b.new_context(viewport={'width':1200,'height':900},accept_downloads=True); A.add_init_script(init); a=A.new_page(); errs=[]; log=lambda n:(lambda m: errs.append((n,m.text)) if m.type in('error','warning') else None)
    a.on('console',log('admin')); a.on('pageerror',lambda e:errs.append(('admin',str(e)))); a.goto(U); a.click('#cn'); a.wait_for_selector('[data-up=all]'); cd=a.inner_text('.codeb')
    def pub(act):  # نشر من غير مفتاح: تنزيل ثم رفع على GitHub
        with a.expect_download(timeout=120000) as dl: act()
        n=dl.value.suggested_filename; dl.value.save_as('/tmp/'+n); a.wait_for_selector('#mn'); a.screenshot(path='/tmp/n3.png'); d=open('/tmp/'+n,'rb').read(); urllib.request.urlopen(urllib.request.Request('http://localhost:8123/webupload/'+n,data=d)); a.wait_for_selector('#mn',state='hidden',timeout=30000); a.wait_for_selector('#dlg[open]',state='detached',timeout=5000) if a.locator('#dlg[open]').count() else None; print(n,round(len(d)/1e6,2),'MB')
    def up(k,f,mode=None):
        a.wait_for_selector('#busy',state='hidden')
        with a.expect_file_chooser() as fc: a.click(f'[data-up={k}]')
        t=time.time(); fc.value.set_files(f); a.wait_for_selector('#dlg[open]',timeout=180000); print(k,'parse %.1fs'%(time.time()-t),a.locator('#dlg .big b').all_inner_texts(),a.locator('#dlg .warn p').all_inner_texts()); a.screenshot(path='/tmp/n2.png')
        if mode: a.check(f'[name=m][value={mode}]')
    a.screenshot(path='/tmp/n1.png'); up('all',BOTH); pub(lambda:a.click('#dlg form .btn:not(.s)')); a.wait_for_timeout(400); a.screenshot(path='/tmp/n4.png',full_page=True)
    M=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,permissions=['camera'],accept_downloads=True); M.add_init_script(init); m=M.new_page(); m.on('console',log('app')); m.on('pageerror',lambda e:errs.append(('app',str(e))))
    m.goto(U+'app/#k='+cd); m.wait_for_selector('.tiles',timeout=60000); m.wait_for_timeout(400); m.screenshot(path='/tmp/n5.png'); print('app',m.evaluate('[st.d.codes.length,st.d.W,st.d.branches]'))
    row=lambda k:m.evaluate("k=>{const r=st.d.ix.get(k);return r==null?null:st.d.branches.map((b,i)=>[st.d.q[r*st.d.W+i],st.d.s[r*st.d.W+i]])}",k)
    json.dump(m.evaluate("()=>st.d.codes.filter((_,i)=>i%211===0).map(c=>[c,...(r=>[Array.from(st.d.q.subarray(r*st.d.W,r*st.d.W+st.d.W)),Array.from(st.d.s.subarray(r*st.d.W,r*st.d.W+st.d.W))])(st.d.ix.get(R.key(c)))])"),open('/tmp/sample.json','w'))
    k=m.evaluate("R.key(st.d.codes[7])")
    m.click('[data-a=branches]'); m.wait_for_selector('[data-b]'); m.screenshot(path='/tmp/n6.png'); m.click('#nav [data-go=home]')
    # مسح صنف من الموقع يوصل للتطبيق
    a.fill('#iq',k); a.click('#il .del'); pub(lambda:a.click('#dy')); m.click('#sync'); m.wait_for_selector('#toast:has-text("اتحدثت")',timeout=30000); assert row(k) is None; print('delete ok')
    m.click('#sync'); m.wait_for_selector('#toast:has-text("آخر بيانات")',timeout=10000)
    # قراءة من غير نت
    m.wait_for_timeout(1200); M.set_offline(True); m.reload(); m.wait_for_selector('.tiles',timeout=20000); print('offline ok'); M.set_offline(False)
    # متصفح تاني + نشر بمفتاح
    A2=b.new_context(); A2.add_init_script(init); c=A2.new_page(); c.goto(U); c.fill('#cc',cd); c.click('#cf .btn'); c.click('#auto',timeout=60000); c.fill('#tk','good'); c.click('#tf .btn:not(.s)'); c.wait_for_selector('#auto',state='detached',timeout=60000); c.click('[data-cl=sales]'); c.click('#dy'); c.wait_for_selector('#toast:has-text("اتمسح")',timeout=60000); m.click('#sync'); m.wait_for_selector('#toast:has-text("اتحدثت")',timeout=30000); assert m.evaluate('st.d.s.every(x=>x===0)'); print('token publish ok')
    # السكان
    m.click('[data-go=scan]'); m.check('#multi'); m.wait_for_selector('#scanDone:visible',timeout=15000); print('scan ok'); [print(e) for e in errs]
