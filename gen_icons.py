"""يجمع أيقونات lucide المستخدمة في docs/lib/icons.js"""
import re,json
N='/home/claude/v/node_modules/lucide-static/icons/'
names='search scan-barcode list-checks file-up file-down store settings refresh-cw chevron-left chevron-down arrow-right x package trending-up calendar-clock house flashlight trash-2 upload link qr-code key-round check triangle-alert download boxes copy clock cloud-off log-out plus eye sliders-horizontal'.split()
o={}
for n in names: o[n]=re.sub(r'\s+',' ',re.search(r'<svg[^>]*>(.*)</svg>',open(N+n+'.svg').read(),re.S)[1]).strip()
open('docs/lib/icons.js','w').write('window.IC='+json.dumps(o)+';window.ic=n=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;document.querySelectorAll("[data-i]").forEach(e=>e.insertAdjacentHTML("afterbegin",ic(e.dataset.i)));')
