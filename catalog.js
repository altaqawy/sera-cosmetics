'use strict';
const collections = [
  { id:'lumera', en:'Luméra', ar:'لوميرا', image:'perfumes:0', accent:'#a53467' },
  { id:'velia', en:'Velia', ar:'فيليا', image:'perfumes:1', accent:'#dca580' },
  { id:'flora', en:'Flora', ar:'فلورا', image:'perfumes:2', accent:'#921c3a' }
];
const categories = {
  mist:['Body Mist','معطّر الجسم'],
  gel:['Shower Gel','جل الاستحمام'],
  hair:['Hair Mist','معطّر الشعر'],
  shampoo:['Shampoo','شامبو'],
  deo:['Natural Deodorant','مزيل العرق الطبيعي'],
  lip:['Lip Balm','مرطّب الشفاه'],
  box:['Gift Box','صندوق هدايا']
};
const copy = {
  mist:['A light fragrance for the body. Wear it on its own or pair it with a shower gel from the same collection.','رذاذ عطري خفيف للجسم. استخدميه بمفرده أو مع جل الاستحمام من نفس المجموعة.'],
  gel:['A scented shower gel with a pump dispenser. Start your routine with your favourite SERA fragrance.','جل استحمام معطّر بعبوة مزوّدة بمضخّة لتبدأي روتينك بعطرك المفضّل من سيرا.'],
  hair:['A hair mist with argan oil. Add the scent of Luméra to your hair as a finishing touch.','معطّر للشعر بزيت الأرجان. أضيفي رائحة لوميرا لشعرك كلمسة أخيرة بعد التصفيف.'],
  shampoo:['Sulfate-free shampoo with argan oil, jojoba oil and aloe vera extract.','شامبو خالٍ من السلفات، بزيت الأرجان وزيت الجوجوبا وخلاصة الألوفيرا.'],
  deo:['SERA natural deodorant in a compact, gold-lidded jar. A small essential for your daily routine or gym bag.','مزيل عرق طبيعي من سيرا في عبوة صغيرة بغطاء ذهبي تناسب حقيبة الجيم.'],
  lip:['Bubble gum flavoured lip balm in a little pink pot. Tuck it into your bag for easy touch-ups.','مرطّب شفاه بنكهة العلكة في عبوة وردية صغيرة يسهل حملها واستخدامها خلال اليوم.'],
  box:['Five pieces in one box. Luméra body mist, hair mist, shower gel, sulfate-free shampoo and SERA natural deodorant.','خمس قطع في صندوق واحد. معطّر الجسم ومعطّر الشعر وجل الاستحمام وشامبو لوميرا الخالي من السلفات، ومعهم مزيل العرق الطبيعي من سيرا.']
};
const products = [
  ['flora-mist','mist','flora',250,'perfumes:2','flora','scents'],
  ['lumera-mist','mist','lumera',250,'perfumes:0','scents'],
  ['velia-mist','mist','velia',250,'perfumes:1','scents'],
  ['lumera-hair','hair','lumera',120,'care:0','ritual'],
  ['velia-shampoo','shampoo','velia',250,'care:1','velia'],
  ['lumera-shampoo','shampoo','lumera',250,'pair','ritual'],
  ['flora-gel','gel','flora',200,'care:2','shower'],
  ['lumera-gel','gel','lumera',200,'garden','pair','shower'],
  ['velia-gel','gel','velia',200,'shower'],
  ['deodorant','deo','',20,'deo'],
  ['balm','lip','',null,'balm','ritual'],
  ['lumera-box','box','lumera',5,'box']
].map(([id,type,scent,size,...images])=>({id,type,scent,size,images}));
const item = id=>products.find(p=>p.id===id);
function nameOf(p,ar=false) {
  const line = collections.find(c=>c.id===p.scent);
  const kind = categories[p.type][ar?1:0];
  if(!line) return kind;
  return ar ? kind+' '+line.ar : line.en+' '+kind;
}
function unit(p,ar=false) {
  if(!p.size) return ar?'بنكهة العلكة':'Bubble gum';
  const label = p.type==='box'?['pieces','قطع']:p.type==='deo'?['g','جم']:['ml','مل'];
  return p.size+' '+label[ar?1:0];
}
function money(value,ar=false) {
  if(value==null) return ar?'اسألي عن السعر':'Ask for price';
  const n = value.toLocaleString('en-US',{maximumFractionDigits:2});
  return ar?n+' ج.م':n+' EGP';
}
function validPrices(data){
  return typeof data?.demo==='boolean' && data.prices && products.every(p=>{
    const n=data.prices[p.id];
    return Number.isFinite(n)&&n>0&&n<=999999&&Math.abs(Math.round(n*100)-n*100)<1e-6;
  });
}
const wordmark='<span class="wordmark" dir="ltr"><img src="images/flower.svg" alt=""><img src="images/sera.svg" alt="SERA"></span>';
const photo=(key,alt='',eager=false)=>{
  const [src,panel]=key.split(':');
  const sheet=panel!==undefined;
  return '<span class="photo '+src+(sheet?' sheet s'+panel:'')+'"><img src="images/'+src+(['hero','bloom','garden','care','perfumes'].includes(src)?'.webp':'.jpg')+'" alt="'+alt+'" decoding="async" loading="eager"></span>';
};
function readLocal(key,fallback){
  try {return JSON.parse(localStorage.getItem('sera.'+key))??fallback;}catch{return fallback;}
}
function saveLocal(key,value){
  try {localStorage.setItem('sera.'+key,JSON.stringify(value));return true;}catch{return false;}
}
async function getPrices(){
  const response = await fetch('./prices.json',{cache:'no-store'});
  if(!response.ok)throw new Error('Price file unavailable');
  const data = await response.json();
  if(!validPrices(data)) throw new Error('Invalid price data');
  return {data,managed:response.headers.get('X-Price-Editor')==='enabled',version:response.headers.get('ETag')};
}
