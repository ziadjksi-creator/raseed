# رصيد
- `docs/` الموقع (إدارة البيانات)، و`docs/app/` تطبيق الموبايل، و`android/` غلاف الأندرويد.
- البيانات مش هنا: بتتحفظ مشفرة على فرع `data` (أحدث `raseed-<وقت>.bin` بيكسب)، والكود اللي بيفتحها عند صاحب الموقع بس.
- لنشر تحديث: زوّد `build` و`name` في `docs/version.json` ونفس الأرقام في أول `docs/app/app.js`، وارفع على main. لو اتغيرت مكتبة في `lib` زوّد رقم الكاش في `sw.js`.
- الاختبارات: `tests/core.test.js` و`tests/e2e.py` (مع `tests/mock.js` و`tests/mkdata.js`).
