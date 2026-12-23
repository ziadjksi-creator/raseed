# تجربة على محرك سفاري (WebKitGTK) بمقاس وهوية آيفون
import sys,glob,time,urllib.request
from selenium import webdriver
from selenium.webdriver.webkitgtk.options import Options
from selenium.webdriver.webkitgtk.service import Service
code,bundle=sys.argv[1:3]; urllib.request.urlopen(urllib.request.Request('http://localhost:8123/webupload/'+bundle.split('/')[-1],data=open(bundle,'rb').read()))
o=Options(); o.binary_location=glob.glob('/usr/lib/*/webkit2gtk-4.*/MiniBrowser')[0]
for a in ('--automation','--user-agent=Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'): o.add_argument(a)
d=webdriver.WebKitGTK(options=o,service=Service('/usr/bin/WebKitWebDriver')); d.set_window_size(390,844); J=d.execute_script
def wait(js,t=40):
    e=time.time()+t
    while time.time()<e:
        if J('return !!('+js+')'): return
        time.sleep(.3)
    d.save_screenshot('/tmp/w_fail.png'); raise SystemExit('TIMEOUT '+js+' | '+J('return document.body.innerText')[:300])
t=time.time(); d.get('http://localhost:8123/raseed/app/#k='+code); wait("document.querySelector('.tiles')"); print('load %.1fs'%(time.time()-t),J('return [V.name,st.d.codes.length,st.d.W,IOS,location.hash.length,!!document.querySelector("link[rel=manifest]"),navigator.userAgent.slice(13,19)]')); time.sleep(.5); d.save_screenshot('/tmp/w1.png')
k=J("return st.d.codes[200]"); J("document.querySelector('#hq').value=arguments[0];document.querySelector('#hs button').click()",k); wait("document.querySelector('.tb')"); print('item ok'); d.save_screenshot('/tmp/w2.png')
J("find('شامبو')"); wait("document.querySelectorAll('#sr .it').length>5"); print('name search ok')
J("find(st.d.codes.slice(0,40).join('\\n'))"); wait("document.querySelectorAll('#ls .it').length==40"); d.save_screenshot('/tmp/w3.png'); print('list ok')
J("window.__n=null; xl().then(()=>{const w=S.save; S.save=(u,n)=>{window.__n=[u.length,n];return 'web'}; exportList(st.d.codes.slice(0,40).map((_,r)=>({r,...at(r,-1)})),[],-1)})"); wait('window.__n'); print('excel',J('return window.__n'))
J("document.querySelector('#branch').click()"); wait("document.querySelector('#dlg[open]')"); d.save_screenshot('/tmp/w4.png'); J("document.querySelector('#dlg [data-x=\"2\"]').click()"); print('branch',J("return document.querySelector('#branchName').innerText"))
# السكان: نفس المكتبة على صورة باركود
J("""window.__s=null; load('../lib/zxing.js').then(async()=>{ZXingWASM.prepareZXingModule({overrides:{locateFile:p=>new URL('../lib/'+p,location.href).href}}); const i=new Image(); i.src=arguments_0; await i.decode(); const c=document.createElement('canvas'); c.width=i.width;c.height=i.height; const x=c.getContext('2d'); x.drawImage(i,0,0); const r=await ZXingWASM.readBarcodes(x.getImageData(0,0,c.width,c.height),{formats:['EAN13']}); window.__s=r[0]&&r[0].text||'none'}).catch(e=>window.__s='ERR '+e)""".replace('arguments_0',"'data:image/png;base64,"+__import__('base64').b64encode(open('/tmp/bc.png','rb').read()).decode()+"'")); wait('window.__s'); print('scan',J('return window.__s')); d.quit()
