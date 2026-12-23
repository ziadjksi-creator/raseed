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
U='http://localhost:8123/raseed/'; init="self.RASEED_API='http://localhost:8123/api';self.RASEED_RAW='http://localhost:8123/raw';"
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture=/tmp/bc.y4m'])
    A=b.new_context(viewport={'width':1200,'height':900}); A.add_init_script(init); a=A.new_page(); errs=[]; log=lambda n:(lambda m: errs.append((n,m.text)) if m.type in('error','warning') else None)
    a.on('console',log('admin')); a.on('pageerror',lambda e:errs.append(('admin',str(e)))); a.goto(U); a.screenshot(path='/tmp/a1.png')
    a.fill('#tk','bad'); a.click('#tf button'); a.wait_for_selector('#toast:has-text("غلط")'); a.fill('#tk','good'); a.click('#tf button'); a.click('#cn'); a.wait_for_selector('[data-up=stock]'); cd=a.inner_text('.codeb'); print('code',cd)
    def up(k,f,mode=None):
        t=time.time(); a.wait_for_selector('#busy',state='hidden')
        with a.expect_file_chooser() as fc: a.click(f'[data-up={k}]')
        fc.value.set_files(f); a.wait_for_selector('#dlg[open]',timeout=120000); t1=time.time()-t; a.screenshot(path=f'/tmp/p_{k}.png')
        if mode: a.check(f'[name=m][value={mode}]')
        t=time.time(); a.click('#dlg .btn:not(.s)'); a.wait_for_selector('#toast:has-text("اتنشر")',timeout=120000); print(k,'parse %.1fs publish %.1fs'%(t1,time.time()-t)); a.wait_for_timeout(300)
    up('stock','/tmp/stock.xlsx'); 
    M=b.new_context(viewport={'width':390,'height':844},device_scale_factor=2,is_mobile=True,has_touch=True,permissions=['camera'],accept_downloads=True); M.add_init_script(init); m=M.new_page(); m.on('console',log('app')); m.on('pageerror',lambda e:errs.append(('app',str(e))))
    m.goto(U+'app/'); m.wait_for_selector('#lq'); m.screenshot(path='/tmp/m0.png'); t=time.time(); m.fill('#lc',cd); m.click('#lg'); m.wait_for_selector('.tiles',timeout=60000); print('app load %.1fs'%(time.time()-t))
    up('sales','/tmp/sales.xlsx'); a.screenshot(path='/tmp/a2.png',full_page=True); m.click('#sync'); m.wait_for_selector('#toast:has-text("اتحدثت")',timeout=30000); m.wait_for_timeout(300); m.screenshot(path='/tmp/m1.png')
    m.click('[data-a=scan]'); m.wait_for_timeout(400); m.screenshot(path='/tmp/ms.png'); m.wait_for_selector('.tb',timeout=15000); m.wait_for_timeout(300); m.screenshot(path='/tmp/m2.png'); assert code in m.inner_text('main')
    r=m.locator('tbody tr').nth(0).locator('td').all_inner_texts(); q,s=X['row5'][2],X['s5'][2]; print('row',r,'expected',q,s,q/s*30 if s else None); assert int(r[1])==q and int(r[2])==s
    m.click('[data-go=home]'); 
    with m.expect_file_chooser() as fc: m.click('[data-a=up]')
    fc.value.set_files('/tmp/codes.xlsx'); m.wait_for_selector('#ls .it'); m.wait_for_timeout(400); assert m.locator('#ls .it').count()==2; assert '111222333' in m.text_content('details'); m.screenshot(path='/tmp/m3.png')
    with m.expect_download() as dl: m.click('#ex')
    dl.value.save_as('/tmp/out.xlsx'); w=openpyxl.load_workbook('/tmp/out.xlsx'); print(dl.value.suggested_filename,w.sheetnames,[[c.value for c in r] for r in w.worksheets[0].iter_rows(max_row=2)],w.worksheets[1].freeze_panes)
    m.click('#branch'); m.wait_for_timeout(200); m.screenshot(path='/tmp/m4.png'); m.click('#dlg [data-x="1"]'); m.wait_for_timeout(200); assert 'تبوك' in m.inner_text('#branch')
    m.click('[data-go=search]'); m.fill('#sq','بلسم 700 تجربة 1001'); m.click('#sf .btn:not(.s)'); m.wait_for_selector('#sr b'); m.screenshot(path='/tmp/m5.png'); print(m.inner_text('#sr b >> nth=0'))
    m.fill('#sq',code); m.click('#sf .btn:not(.s)'); m.wait_for_selector('.tb'); m.click('[data-go=more]'); m.screenshot(path='/tmp/m6.png'); m.click('[data-m=br]'); m.wait_for_selector('[data-b]'); m.screenshot(path='/tmp/m7.png')
    # سكان متتابع
    m.click('[data-go=scan]'); m.check('#multi'); m.wait_for_selector('#scanDone:visible',timeout=15000); m.screenshot(path='/tmp/ms.png'); m.click('#scanDone'); m.wait_for_selector('#ls .it'); m.click('#nav [data-go=home]')
    # حذف صنف من الموقع يوصل للتطبيق
    a.fill('#iq',code); a.click('#il .del'); a.click('#dy'); a.wait_for_selector('#toast:has-text("الصنف اتمسح")',timeout=60000); a.wait_for_selector('#busy',state='hidden')
    a.click('[data-db="فرع زيادة"]'); a.click('#dy'); a.wait_for_selector('#toast:has-text("الفرع اتمسح")',timeout=60000); m.click('#sync'); m.wait_for_selector('#toast:has-text("اتحدثت")',timeout=30000); m.fill('#hq',code); m.press('#hq','Enter'); m.wait_for_selector('.empty, #sr .empty'); print('deleted ok')
    # أوفلاين
    m.wait_for_timeout(1500); M.set_offline(True); m.reload(); m.wait_for_selector('.tiles',timeout=20000); print('offline ok'); M.set_offline(False)
    # دخول من جهاز تاني بالكود + مسح الكل
    a.reload(); a.wait_for_selector('[data-cl=stock]',timeout=60000); print('rows after reload',a.inner_text('.big b >> nth=0')); a.click('[data-cl=stock]'); a.click('#dy'); a.wait_for_selector('#toast:has-text("اتمسح")',timeout=60000); print('clear ok',a.inner_text('.big b >> nth=0'))
    A2=b.new_context(); A2.add_init_script(init); c=A2.new_page(); c.goto(U); c.fill('#tk','good'); c.click('#tf button'); c.wait_for_selector('#cc'); c.fill('#cc','AAAAA-AAAAA-AAAAA-AAAAA'); c.click('#cf .btn'); c.wait_for_selector('#toast:has-text("مش مطابق")'); c.fill('#cc',cd); c.click('#cf .btn'); c.wait_for_selector('[data-up]',timeout=60000); print('second pc ok'); c.set_viewport_size({'width':390,'height':844}); c.wait_for_timeout(300); c.screenshot(path='/tmp/am.png',full_page=True); print('admin mobile w',c.evaluate('document.documentElement.scrollWidth'))
    # تحديث الموبايل بـ QR
    print('scrollW',m.evaluate('document.documentElement.scrollWidth')); [print(e) for e in errs]
