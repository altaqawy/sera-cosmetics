'use strict';
const $=q=>document.querySelector(q), demo=$('#demo'), output=$('#feedback');
let saved,version,managed=false,dirty=false,busy=false;
$('#home').innerHTML=wordmark;
const entries=()=>Array.from(document.querySelectorAll('.row input'));
function snapshot(){
 return {demo:demo.checked,prices:Object.fromEntries(entries().map(el=>[el.name,el.valueAsNumber]))};
}
function refresh(){
 let changes=Number(demo.checked!==saved.demo);
 for(const el of entries()){
  const changed=el.valueAsNumber!==saved.prices[el.name];
  el.closest('.row').classList.toggle('changed',changed);
  changes+=Number(changed);
 }
 dirty=changes>0;
 const valid=validPrices(snapshot());
 output.textContent=!valid?'راجع القيم. السعر مطلوب ويجب أن يكون أكبر من صفر وبحد أقصى منزلتين عشريتين.':changes?'تعديلات غير محفوظة ('+changes+')':managed?'الأسعار المعروضة حاليًا في المتجر':'حرّر الأسعار ثم انقل الملف إلى المستودع.';
 $('#save-button').disabled=busy||!dirty||!valid;
 $('#reset').disabled=busy||!dirty;
 $('#copy').disabled=$('#export').disabled=!valid||busy;
}
function filterRows(){
 const key=$('#search').value.trim().toLowerCase().replaceAll('é','e').normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'');
 let count=0;
 for(const p of products){
  const label=(nameOf(p)+' '+nameOf(p,true)).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'');
  const show=label.includes(key)&&(!$('#group').value||p.type===$('#group').value);
  $('#row-'+p.id).hidden=!show;
  if(show)count++;
 }
 $('#empty').hidden=count>0;
}
function paint(){
 demo.checked=saved.demo;
 $('#rows').innerHTML=products.map(p=>`<label id="row-${p.id}" class="row">
  ${photo(p.images[0])}<span><bdi dir="ltr">${nameOf(p)}</bdi><small>${unit(p,true)} · السعر الحالي ${money(saved.prices[p.id],true)}</small></span>
  <input type="number" name="${p.id}" min=".01" max="999999" step=".01" inputmode="decimal" required value="${saved.prices[p.id]}" aria-label="سعر ${nameOf(p,true)}"><span>ج.م</span></label>`).join('');
 filterRows();refresh();
}
async function start(){
 try{
  const result=await getPrices();
  saved=result.data;version=result.version;managed=result.managed;
  for(const [id,names] of Object.entries(categories))$('#group').add(new Option(names[1],id));
  $('#rows').setAttribute('aria-busy','false');
  demo.disabled=false;
  $('#save').hidden=!managed;
  $('#publish').hidden=managed;
  paint();
 }catch{
  $('#rows').textContent='تعذّر تحميل الأسعار. افتح لوحة التحكم من خادم المتجر وتأكد من وجود ملف prices.json ثم أعد تحميل الصفحة.';
 }
}
$('#rows').addEventListener('input',refresh);
$('#search').addEventListener('input',filterRows);
$('#group').addEventListener('change',filterRows);
demo.addEventListener('change',refresh);
$('#reset').addEventListener('click',paint);
const encoded=()=>JSON.stringify(snapshot(),null,2)+'\n';
$('#copy').addEventListener('click',async()=>{
 try{await navigator.clipboard.writeText(encoded());output.textContent='تم النسخ. الصق الأسعار في ملف prices.json داخل GitHub.';}
 catch{output.textContent='النسخ غير متاح هنا. استخدم زر تنزيل ملف الأسعار.'}
});
$('#export').addEventListener('click',()=>{
 const tag=document.createElement('a');
 tag.href=URL.createObjectURL(new Blob([encoded()],{type:'application/json'}));tag.download='prices.json';tag.click();
 setTimeout(()=>URL.revokeObjectURL(tag.href),1000);
 output.textContent='تم تصدير نسخة من الأسعار. لم تتغير أسعار المتجر بعد.';
});
$('#save').addEventListener('submit',async event=>{
 event.preventDefault();
 if(!dirty||!managed||busy||!validPrices(snapshot()))return;
 if(!isSecureContext){output.textContent='استخدم اتصال HTTPS لحماية كلمة المرور.';return;}
 const field=$('#password'),body=snapshot();
 const auth='Bearer '+encodeURIComponent(field.value);
 field.value='';busy=true;demo.disabled=true;
 entries().forEach(el=>el.disabled=true);refresh();
 try{
  const response=await fetch('./api/prices',{method:'PUT',headers:{'Content-Type':'application/json','Authorization':auth,'If-Match':version},body:JSON.stringify(body)});
  if(!response.ok){
   const messages={401:'كلمة مرور الإدارة غير صحيحة.',409:'تم تحديث الأسعار من جهاز آخر. نزّل تغييراتك ثم أعد تحميل القائمة لمراجعتها.',422:'راجع قيمة كل سعر وأعد المحاولة.',429:'محاولات كثيرة. انتظر دقيقة ثم أعد المحاولة.'};
   throw new Error(messages[response.status]||'تعذر الحفظ على الخادم. تأكد من إعدادات التخزين.');
  }
  saved=await response.json();version=response.headers.get('ETag');
  busy=false;paint();output.textContent='تم حفظ الأسعار في المتجر بنجاح.';
 }catch(error){
  busy=false;entries().forEach(el=>el.disabled=false);refresh();
  output.textContent=error instanceof TypeError?'تعذّر الاتصال بالخادم. راجع الاتصال ثم أعد المحاولة.':error.message;
 }finally{demo.disabled=false}
});
window.addEventListener('beforeunload',event=>{if(dirty){event.preventDefault();event.returnValue=''}});
start();
