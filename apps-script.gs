/**
 * إحصائيات تطبيق مركز البريمي للعلوم والابتكار
 * يقرأ سجل حجوزات القاعات ويُرجع الأعداد فقط (بدون أي أسماء أو أرقام هواتف).
 * طريقة النشر موضّحة في ملف README.md
 */
const SHEET_ID = '1ItMWrM4Nv6Qd0RjsBano54kpRTRcSUrEZPw_2Pr_1Zc';

function doGet() {
  const sh = SpreadsheetApp.openById(SHEET_ID).getSheets()[0];
  const values = sh.getDataRange().getDisplayValues();
  const r = sheetStats(values);
  const out = { benef: r.benef, sch: r.sch, gov: r.gov, priv: r.priv, at: new Date().toISOString() };
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function sheetStats(values){
 const H=(values[0]||[]).map(x=>String(x||''));const f=k=>H.findIndex(h=>h.includes(k));
 const cN=f('عدد المستهدفين'),cE=f('اسم الجهة المنظمة'),cG=f('المدرسة الحكومية'),cP=f('المدرسة الخاصة');
 const nz=s=>String(s||'').replace(/ـ/g,'').replace(/[ًٌٍَُِّْ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/للتعليم الاساسي/g,'').replace(/\s+/g,' ').replace(/\s*\(\s*/g,'(').replace(/\s*\)\s*/g,')').trim();
 const isSchool=s=>/(^|\s)(ال)?مدرسه(\s|$)/.test(s);
 let benef=0;const sch=new Set(),gov=new Set(),priv=new Set();
 for(const r of values.slice(1)){if(!r||!r.length)continue;
  const n=parseInt(String(r[cN]||'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)),10);if(n>0)benef+=n;
  for(const c of [cG,cP]){if(c<0)continue;String(r[c]||'').split(/[,،]/).forEach(x=>{const k=nz(x);if(k&&isSchool(k))sch.add(k)})}
  const e=nz(r[cE]);if(!e||e.length<3||isSchool(e)||/مركز البريمي للعلوم|قسم الذكاء الاصطناعي والفعاليات/.test(e))continue;
  if(/خدمات الصحيه|وزاره الصحه/.test(e))gov.add('health');
  else if(/مستشفي/.test(e))gov.add(e);
  else if(/تعليم|دائر|وحده|تطوير الاداء|قسم الدراسات/.test(e))gov.add('edu');
  else if(/المديريه|وزاره|هيئه|بلديه|شرطه|محافظه|مكتب/.test(e))gov.add(e);
  else if(/شركه|مؤسسه|بنك|الخاص/.test(e))priv.add(e);
 }
 return {benef,sch:sch.size,gov:gov.size,priv:priv.size,schList:[...sch],govList:[...gov]};
}
