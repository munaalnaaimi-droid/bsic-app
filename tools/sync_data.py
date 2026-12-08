#!/usr/bin/env python3
"""مزامنة بيانات لوحة مركز البريمي للعلوم والابتكار مع تطبيق GitHub.

الاستخدام:
  python3 tools/sync_data.py <live.html> <repo_dir>

- يقرأ بيانات اللوحة (seed) من نسخة الصفحة الحية live.html.
- يحذف بيانات سجل الحجوزات الشخصية (seen, schList, govList, privList).
- إذا كانت هناك صور ناقصة في images/ يطبع قائمتها ويتوقف بالرمز 2.
- وإلا يحوّل روابط /_blob/ID إلى images/ID.jpg، ويكتب data.json،
  ويحدّث بيانات seed داخل index.html مع الإبقاء على statsUrl الخاص بالتطبيق.
- لا يغيّر شيفرة التطبيق، البيانات فقط.
"""
import json, os, re, sys

SEED = re.compile(r'(<script id="seed" type="application/json">)(.*?)(</script>)', re.S)


def main():
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(1)
    live, repo = sys.argv[1], sys.argv[2]
    s = open(live, encoding='utf-8').read()
    m = SEED.search(s)
    if not m:
        print('ERROR: seed not found in live page')
        sys.exit(1)
    D = json.loads(m.group(2))
    for k in ['seen', 'schList', 'govList', 'privList']:
        D.get('sheet', {}).pop(k, None)
    js = json.dumps(D, ensure_ascii=False)
    ids = set(re.findall(r'/_blob/([0-9a-f]+)', js))
    imgdir = os.path.join(repo, 'images')
    have = {f[:-4] for f in os.listdir(imgdir) if f.endswith('.jpg')}
    miss = sorted(ids - have)
    print(json.dumps({'rev': D.get('rev'), 'missing': miss}, ensure_ascii=False))
    if miss:
        sys.exit(2)
    js = re.sub(r'/_blob/([0-9a-f]+)', r'images/\1.jpg', js)
    D = json.loads(js)
    ip = os.path.join(repo, 'index.html')
    p = open(ip, encoding='utf-8').read()
    m2 = SEED.search(p)
    old = json.loads(m2.group(2))
    su = old.get('settings', {}).get('statsUrl')
    if su:
        D.setdefault('settings', {})['statsUrl'] = su
    with open(os.path.join(repo, 'data.json'), 'w', encoding='utf-8') as f:
        json.dump(D, f, ensure_ascii=False, indent=1)
    p = p[:m2.start(2)] + json.dumps(D, ensure_ascii=False).replace('<', '\\u003c') + p[m2.end(2):]
    with open(ip, 'w', encoding='utf-8') as f:
        f.write(p)
    print('written', {k: len(v['projects']) for k, v in D['sections'].items()},
          'halls', len(D['halls']), 'tools', len(D['tools']), 'workshops', len(D['workshops']),
          'awards', sum(len(v['competitions']) for v in D['sections'].values()))


if __name__ == '__main__':
    main()
