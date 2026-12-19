'use strict';
const $ = selector=>document.querySelector(selector);
const app=$('#app'), panel=$('#panel');
const phone='201553139613', wa='https://wa.me/'+phone, fb='https://www.facebook.com/people/SERA-Cosmetics/61594489807901/';
let ar=readLocal('arabic',false), priceList=null, activeStep=0, firstScent=0;
let current='', filter='all', chosen=null, qty=1, slide=0, previous='', lastOpened=null;
const storedBag=readLocal('bag',{});
const bag=Object.fromEntries(products.filter(p=>Number.isInteger(storedBag?.[p.id])&&storedBag[p.id]>0&&storedBag[p.id]<=99).map(p=>[p.id,storedBag[p.id]]));
const t=(en,arabic)=>ar?arabic:en;
const iconPaths={
 bag:'<path d="M4 8h16l1 11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2L4 8Z"/><path d="M8 10V6a4 4 0 0 1 8 0v4"/>',
 flower:'<path d="M12 7C8-2 2 6 8 10-2 8 2 18 9 15 3 22 13 25 13 16 18 25 24 16 16 13 26 13 23 3 15 9 19 1 11-1 12 7Z"/><circle cx="12" cy="12" r="1.8"/>',
 layers:'<path d="M12 2 2 8l10 6 10-6L12 2ZM2 12l10 6 10-6M2 16l10 6 10-6"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 close:'<path d="m5 5 14 14M5 19 19 5"/>',menu:'<path d="M3 7h18M3 16h18"/>',
 next:'<path d="M3 12h18m-6-6 6 6-6 6"/>',prev:'<path d="M21 12H3m6-6-6 6 6 6"/>',
 back:'<path d="m15 5-7 7 7 7"/>',check:'<path d="m4 12 5 5 11-11"/>',
 gift:'<path d="M3 9h18v4H3zM5 13v8h14v-8M12 9v12M12 9C5 9 4 3 7 3S12 9 12 9 14 3 17 3 19 9 12 9Z"/>',
 wa:'<path d="M4 17a9.6 9.6 0 1 1 3.3 3L2 22Z"/><path d="M9 7c-3 1-1 5 1 7s6 4 7 1l-3-2-1 1-3-3 1-1z" />'
};
function icon(n){return '<svg aria-hidden="true" class="ico '+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">'+iconPaths[n]+'</svg>'}
const dots='<svg aria-hidden="true" class="dots" viewBox="0 0 19 19" fill="currentColor">'+[[2,2],[7,2],[12,2],[17,2],[17,7],[17,12],[17,17],[12,7],[7,12],[2,17]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="1.5"/>').join('')+'</svg>';
const count=()=>Object.values(bag).reduce((sum,x)=>sum+x,0);
const price=(id)=>'<bdi data-price="'+id+'">'+money(priceList?.prices[id],ar)+'</bdi>';
const demoText=()=>t('Sample prices','أسعار تجريبية');
const demo=()=>'<span class="demo" '+(priceList?.demo?'':'hidden')+'>'+demoText()+'</span>';
const six='<svg aria-hidden="true" class="six" viewBox="0 0 66 35" fill="currentColor">'+
  ['01110001110','10001010000','10001010000','10001011110','10001010001','10001010001','01110001110'].map((line,i)=>[...line].map((v,j)=>v==='1'?'<circle cx="'+(5.8*j+4)+'" cy="'+(i*5+2.5)+'" r="2.05"/>':'').join('')).join('')+'</svg>';
const shopLabel=()=>t('Shop All','كل المنتجات');
const navItems=()=>`<button data-action="all">${shopLabel()}</button><a href="#scents">${t('Collections','المجموعات')}</a><a href="#ritual">${t('The Ritual','روتين العناية')}</a><button data-product="lumera-box">${t('Gift Box','صندوق الهدايا')}</button>`;
function render(){
 document.documentElement.lang=ar?'ar':'en';
 document.documentElement.dir=ar?'rtl':'ltr';
 document.title=t('SERA Cosmetics · Body, Hair & Fragrance','سيرا | العطور والعناية بالجسم والشعر');
 app.innerHTML=`
 <a href="#scents" class="skip">${t('Skip to collections','انتقلي للمجموعات')}</a>
 <header id="top">
   <a class="logo" href="#top" aria-label="SERA">${wordmark}</a>
   <nav aria-label="${t('Main menu','القائمة الرئيسية')}">${navItems()}</nav>
   <div class="tools">
     <button class="lang" data-action="lang" lang="${ar?'en':'ar'}">${t('العربية','EN')}</button>
     <button class="circle bag-icon" data-action="bag" aria-label="${t('Shopping bag','حقيبة التسوّق')}">${icon('bag')}<span class="count" ${count()?'':'hidden'}>${count()}</span></button>
     <a class="pill contact" href="#contact">${t('Get in Touch','تواصلي معنا')} ${dots}</a>
     <button class="circle menu" data-action="menu" aria-label="${t('Menu','القائمة')}">${icon('menu')}</button>
   </div>
 </header>
 <main>
  <section class="hero" aria-labelledby="title">
   <div class="hero-image"><img src="images/hero.webp" width="1774" height="887" alt="${t('Flora Body Mist nestled in pink peonies','معطّر الجسم فلورا بين زهور الفاوانيا الوردية')}" fetchpriority="high"></div>
   <h1 id="title">${t('Your Signature<br>Scent Starts<br><span>Here.</span>','هنا تبدأ حكاية<br>عطركِ<br><span>المميّز.</span>')}</h1>
   <div class="tiles">
     <a class="tile" href="#scents"><span class="eyebrow">${icon('flower')}${t('Our Scents','عطورنا')}</span>
       <span class="tilebody"><span class="petals"><i></i><i></i><i></i></span><span>${t('3 signature scents','٣ عطور مميّزة')}</span></span>
       <span class="mini">${t('Discover Scents','اكتشفي العطور')}</span>
     </a>
     <a class="tile" href="#products"><span class="eyebrow">${icon('layers')}${t('The Collection','المجموعة')}</span>
       <span class="tilebody">${six}<span>${t('Care essentials','أساسيات العناية')}</span></span>
       <span class="mini">${t('Explore','استكشفي')}</span>
     </a>
   </div>
   <div class="discover">
    <p>${t('Body and hair care, made with love by SERA.','عناية بالجسم والشعر، من سيرا بكل حب.')}</p>
    <button class="pill dark" data-action="all">${t('Shop All Products','تسوّقي المنتجات')}<span>${dots}</span></button>
   </div>
   <button class="featured" data-product="flora-mist">
     <span class="feature-img">${photo('flora','',true)}<span class="tag">${t('Body Mist','معطّر الجسم')}</span></span>
     <span class="feature-title">${nameOf(item('flora-mist'),ar)}</span>
     <span class="feature-note">${unit(item('flora-mist'),ar)}${demo()}</span>
     <span class="feature-bottom">${price('flora-mist')}<span class="mini">${t('View Product','التفاصيل')}</span></span>
   </button>
  </section>
  <section class="collections section" id="scents">
    <div class="section-head"><h2>${t('Three Scents to Make<br>Every Day Your Own.','ثلاثة عطور ترافقكِ<br>في كل يوم.')}</h2><button class="pill" data-action="all">${t('Shop All','تسوّقي الكل')}${dots}</button></div>
    <div class="collection-body">
      <div class="intro"><p>${t('Match your shower gel to your body mist, or mix two scents to create a combination of your own.','اختاري جل الاستحمام ومعطّر الجسم بنفس الرائحة، أو امزجي عطرين لابتكار توليفتكِ الخاصة.')}</p>${arrows('scents')}</div>
      <div class="scent-cards"></div>
    </div>
  </section>
  <section class="ritual" id="ritual" aria-label="${t('The daily ritual','روتين العناية اليومي')}">
   <div class="steps"></div>
   <div class="garden">
    ${photo('garden',t('Luméra shower gel in the garden','جل استحمام لوميرا في الحديقة'))}
    <div class="callout"><span class="tag">${t('The Luméra Ritual','روتين لوميرا')}</span><p>${t('Take Luméra from your shower to your last spritz of the day.','رائحة لوميرا من بداية الاستحمام لآخر رشة في يومكِ.')}</p>
    <button class="pill dark" data-scent="lumera">${t('Explore Luméra','اكتشفي لوميرا')}</button></div>
   </div>
  </section>
  <section class="edit" id="products">
   <div class="lead">${productCard(item('lumera-box'),true)}</div>
   <div class="edit-content">
     <div class="section-head"><h2>${t('The Everyday<br>Essentials.','أساسيات<br>العناية اليومية.')}</h2>${arrows('products')}</div>
     <div class="shelf">${['lumera-hair','velia-shampoo','flora-gel','balm','lumera-mist','deodorant','velia-mist','lumera-shampoo','flora-mist','lumera-gel','velia-gel','lumera-box'].map(k=>productCard(item(k))).join('')}</div>
    </div>
    <div class="edit-end">${demo()}<button class="pill" data-action="all">${shopLabel()} ${dots}</button></div>
  </section>
  <section id="contact" class="contact-block">
    <div class="ask">
      <h2>${t('Need Help Choosing<br>Your Scent?','محتارة في اختيار<br>عطركِ؟')}</h2>
      <p>${t('Tell us what you love. Chat with SERA on WhatsApp.','احكي لنا عن الروائح اللي بتحبيها على واتساب.')}</p>
      <form id="question" target="_blank" action="${wa}" method="get" rel="noopener">
        <input aria-label="${t('Message to SERA','رسالتك لسيرا')}" name="text" maxlength="450" placeholder="${t('Type your question…','اكتبي سؤالك هنا…')}">
        <button class="pill dark">${icon('wa')}${t('Let’s Chat','افتحي واتساب')}</button>
      </form>
    </div>
  </section>
 </main>
 <footer>
  <div class="footer-grid">
   <div class="footer-brand"><a class="logo" href="#top">${wordmark}</a><p>${t('Perfume & cosmetics<br>Alexandria, Egypt','للعطور ومستحضرات التجميل<br>الإسكندرية، مصر')}</p></div>
   <div class="foot-shot">${photo('ritual','SERA')}</div>
   <div><strong>${t('Explore','استكشفي')}</strong>${navItems()}</div>
   <div><strong>${t('Help','المساعدة')}</strong><button data-action="how">${t('How to Order','طريقة الطلب')}</button><button data-action="bag">${t('Your Bag','حقيبة التسوّق')}</button><a href="https://wa.me/c/${phone}" target="_blank" rel="noopener">${t('WhatsApp Catalog','كتالوج واتساب')}</a></div>
   <div><strong>${t('Connect','تواصلي معنا')}</strong><a href="${fb}" target="_blank" rel="noopener">Facebook</a><a href="${wa}" target="_blank" rel="noopener">WhatsApp</a><a href="mailto:seracosmeticsco@gmail.com">Email</a><a dir="ltr" href="tel:+${phone}">+20 155 313 9613</a></div>
  </div>
  <div class="legal"><span dir="ltr">© 2026 SERA Cosmetics</span><a href="#top">${t('Back to top','العودة للأعلى')}</a></div>
 </footer>`;
 drawScents(); drawSteps(); clipHero();
 if(document.fonts)document.fonts.ready.then(clipHero);
}
function arrows(group){
 return '<div class="arrows">'+['prev','next'].map((x,i)=>'<button class="circle" data-move="'+group+'" data-dir="'+(i?1:-1)+'" aria-label="'+(i?t('Next','التالي'):t('Previous','السابق'))+'">'+icon(x)+'</button>').join('')+'</div>';
}
function drawScents(){
 const c=[...collections.slice(firstScent),...collections.slice(0,firstScent)];
 $('.scent-cards').innerHTML=c.map(s=>`<button data-scent="${s.id}"><span class="notched">${photo(s.image)}<span>${t(s.en,s.ar)}</span></span><i class="circle">${dots}</i></button>`).join('');
}
function productCard(p,lead=false){
 return `<button class="product" data-product="${p.id}"><span class="product-img">${photo(p.images[0])}${lead?'<span class="tag">'+t('Gift Box','هدية')+'</span>':''}<span class="quick">${icon('plus')}</span></span><span class="product-cap"><span>${nameOf(p,ar)}</span>${price(p.id)}</span></button>`;
}
function drawSteps(){
 const steps = [
 [t('Start With a Scent','اختاري عطركِ'),t('Choose Luméra, Velia or Flora as the starting point for your daily routine.','ابدئي يومكِ بالرائحة اللي بتحبيها من بين لوميرا وفيليا وفلورا.'),'scents','all'],
 [t('Pair Your Shower Essentials','ابدئي بالاستحمام'),t('Choose a shower gel and pair it with the sulfate-free shampoo in Velia or Luméra.','اختاري جل الاستحمام مع شامبو سيرا الخالي من السلفات برائحة فيليا أو لوميرا.'),'pair','gel'],
 [t('Layer Hair & Body Mists','عطّري جسمكِ وشعركِ'),t('Pair your body mist with Luméra hair mist, made with argan oil.','اختاري معطّر الجسم المفضّل لكِ وأضيفي معطّر لوميرا للشعر بزيت الأرجان.'),'ritual','hair'],
 [t('Pack the Little Extras','اللمسات الأخيرة'),t('Keep a bubble gum lip balm and a small jar of deodorant in your everyday bag.','ضعي مرطّب الشفاه بنكهة العلكة ومزيل العرق الصغير في حقيبتكِ.'),'balm','lip']];
 $('.steps').innerHTML=steps.map(([a,b,c,f],i)=>`<div class="step ${activeStep===i?'open':''}">
  <button data-step="${i}" aria-expanded="${i===activeStep}" aria-controls="step-${i}"><span>${a}</span><span class="num">0${i+1}</span></button>
  <div id="step-${i}" ${activeStep===i?'':'hidden'}><p>${b}</p><button class="step-image" aria-label="${a}" data-filter="${f}">${photo(c)}</button></div></div>`).join('');
}

function clipHero(){
 const el=$('.hero-image'); if(!el)return;
 const {width:w,height:h,left,top,right} = el.getBoundingClientRect();
 const tiles=$('.tiles').getBoundingClientRect(),last=$('h1 span').getBoundingClientRect(),cta=$('.discover').getBoundingClientRect();
 const isPhone=window.innerWidth<=700, gap=Math.max(7,w*.009);
 const u=Math.max((ar?right-last.left:last.right-left)+w*.02,w*.15);
 const v2=w-tiles.width-gap;
 const a=Math.max(14,last.bottom-top+gap*.6), b=tiles.bottom-top+gap;
 const x=cta.width+gap, y=cta.top-top-gap;
 const r=Math.min(w*.041,57,isPhone?20:62), ra=Math.min(a/2,r), rb=Math.min(b/2,r), rc=Math.min((h-y)/2,r);
 const path=$('#hero-path');
 path.setAttribute('d',`M0,${a+r} Q0,${a} ${r},${a} H${u-ra} Q${u},${a} ${u},${a-ra}
 V${ra} Q${u},0 ${u+ra},0 H${v2-rb} Q${v2},0 ${v2},${rb}
 V${b-rb} Q${v2},${b} ${v2+rb},${b} H${w-r} Q${w},${b} ${w},${b+r}
 V${h-r} Q${w},${h} ${w-r},${h} H${x+rc} Q${x},${h} ${x},${h-rc}
 V${y+rc} Q${x},${y} ${x-rc},${y} H${r} Q0,${y} 0,${y-r} Z`);
 path.setAttribute('transform',ar?'translate('+w+' 0) scale(-1 1)':'');
 el.style.clipPath='url(#hero-mask)';
}
function openPanel(kind,heading,content,back=''){
 if(!panel.open){lastOpened=document.activeElement;panel.showModal();document.body.classList.add('modal');}
 const same=current===kind;
 current=kind;
 panel.className=kind;
 panel.innerHTML=`<div class="panel-head">${back?'<button class="circle" data-action="'+back+'" aria-label="'+t('Back','رجوع')+'">'+icon('back')+'</button>':''}
 <h2 id="panel-title">${heading}</h2><button class="circle" data-action="close" aria-label="${t('Close','إغلاق')}">${icon('close')}</button></div>${content}`;
 if(!same)panel.scrollTop=0;
 panel.querySelector('[data-action="close"]').focus({preventScroll:true});
}
function closePanel(){panel.close()}
panel.addEventListener('close',()=>{document.body.classList.remove('modal');current='';lastOpened?.focus({preventScroll:true})});
panel.addEventListener('click',e=>{
 const r=panel.getBoundingClientRect();
 if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))closePanel();
});
function catalogue(key='all'){
 filter=key;
 const line=collections.find(c=>c.id===key);
 const title=line?t(line.en,line.ar):shopLabel();
 const items=products.filter(p=>key==='all'||p.type===key||p.scent===key);
 const options=[['all',t('All','الكل')],...collections.map(s=>[s.id,t(s.en,s.ar)]),...Object.entries(categories).map(([k,v])=>[k,v[Number(ar)]])];
 openPanel('catalogue',title,`<div class="filters">${options.map(([k,n])=>'<button aria-pressed="'+(k===key)+'" data-filter="'+k+'">'+n+'</button>').join('')}</div>
 <div class="catalogue-count"><span>${items.length} ${t('products','منتج')}</span>${demo()}</div>
 <div class="grid">${items.map(p=>productCard(p)).join('')}</div>`);
 panel.scrollTop=0;
}
function stepper(n,id=''){
 return `<div dir="ltr" class="quantity"><button data-qty="-1" data-id="${id}" ${n===1?'disabled':''} aria-label="${t('Decrease','تقليل')}">${icon('minus')}</button><b>${n}</b><button data-qty="1" data-id="${id}" ${n>=99?'disabled':''} aria-label="${t('Increase','زيادة')}">${icon('plus')}</button></div>`;
}
function details(id,reset=true){
 if(reset){previous=current==='catalogue'?'browse':current==='bag'?'bag':'';chosen=id;qty=1;slide=0}
 const p=item(id);
 const series=products.filter(o=>p.scent&&p.type===o.type&&o.scent);
 openPanel('detail',t('Product Details','تفاصيل المنتج'),`<div class="product-body">
 <div class="gallery"><div class="main-photo ${slide?'original':''}">${photo(p.images[slide],nameOf(p,ar),true)}</div>
 ${p.images.length>1?'<div class="thumbs">'+p.images.map((src,i)=>'<button aria-pressed="'+(i===slide)+'" data-slide="'+i+'" aria-label="'+t('Photo','الصورة')+' '+(i+1)+'">'+photo(src)+'</button>').join('')+'</div>':''}</div>
 <div class="detail-text">
  <span class="unit">${unit(p,ar)}</span>
  <h3>${nameOf(p,ar)}</h3>
  <div class="detail-price">${price(id)} ${demo()}</div>
  <p>${copy[p.type][Number(ar)]}</p>
  ${series.length>1?`<div class="variants">${series.map(o=>'<button data-variant="'+o.id+'" aria-pressed="'+(id===o.id)+'"><i style="background:'+collections.find(x=>x.id===o.scent).accent+'"></i>'+collections.find(x=>x.id===o.scent)[ar?'ar':'en']+'</button>').join('')}</div>`:''}
  <div class="buy">${stepper(qty)}<button class="pill dark" data-action="add">${icon('bag')}${t('Add to Bag','أضيفي للحقيبة')}</button></div>
  <a class="inquiry" href="${wa}?text=${encodeURIComponent(t('Hi SERA! I’d like to ask about ','أهلًا سيرا، محتاجة أعرف تفاصيل ')+nameOf(p,ar)+' ('+unit(p,ar)+')')}" target="_blank" rel="noopener">${t('Ask about this product','اسألي عن المنتج')}</a>
 </div></div>`,previous);
}
function updateBag(){
 saveLocal('bag',bag);
 $('.count').textContent=count();$('.count').hidden=!count();
 $('#status').textContent=t('Items in bag: ','عدد المنتجات في الحقيبة ')+count();
}
function showBag(){
 const rows=Object.keys(bag).map(id=>item(id));
 const sum=rows.reduce((total,p)=>total+bag[p.id]*Math.round((priceList?.prices[p.id]||0)*100),0)/100;
 const message=[t('Hello SERA, can you confirm availability and delivery for:','أهلًا سيرا، ممكن تأكيد توافر المنتجات دي وتكلفة الشحن؟'),
 ...rows.map(p=>bag[p.id]+' × '+nameOf(p,ar)+' ('+unit(p,ar)+')'),
 priceList&&!priceList.demo?t('Subtotal ','الإجمالي قبل الشحن ')+money(sum,ar):t('Please confirm the current prices.','برجاء تأكيد الأسعار الحالية.')].join('\n');
 openPanel('bag',t('Shopping Bag','حقيبة التسوّق')+' ('+count()+')',rows.length?`<div class="bag-lines">
 ${rows.map(p=>`<div class="bag-item"><button class="bag-thumb" data-product="${p.id}" aria-label="${nameOf(p,ar)}">${photo(p.images[0])}</button>
 <div><strong>${nameOf(p,ar)}</strong><small>${unit(p,ar)}</small>${stepper(bag[p.id],p.id)}</div><div class="line-total"><bdi>${money(priceList?priceList.prices[p.id]*bag[p.id]:null,ar)}</bdi><button data-remove="${p.id}">${t('Remove','حذف')}</button></div></div>`).join('')}</div>
 <div class="summary"><div><strong>${t('Subtotal','الإجمالي قبل الشحن')}</strong><bdi>${money(priceList?sum:null,ar)}</bdi></div>
 <p>${priceList?.demo?t('These prices are illustrative. SERA will confirm prices and shipping on WhatsApp.','الأسعار المعروضة تجريبية. سيرا هتأكد السعر والشحن على واتساب.'):t('Confirm prices, availability and shipping with SERA on WhatsApp.','أكّدي السعر والتوافر وتكلفة الشحن مع سيرا على واتساب.')}</p>
 <a class="pill dark" target="_blank" rel="noopener" href="${wa}?text=${encodeURIComponent(message)}">${icon('wa')}${t('Continue on WhatsApp','متابعة الطلب على واتساب')}</a>
 <button class="more" data-action="all">${t('Continue shopping','تابعي التسوّق')}</button></div>`:
 `<div class="empty">${icon('bag')}<h3>${t('Your bag is empty','حقيبتك فاضية')}</h3><button class="pill dark" data-action="all">${shopLabel()}</button></div>`);
}
function moveShelf(group,dir){
 if(group==='scents'){
  firstScent=(firstScent+dir+3)%3;drawScents();return;
 }
 const el=$('.shelf'), stride=el.children[1].getBoundingClientRect().left-el.children[0].getBoundingClientRect().left;
 const max=el.scrollWidth-el.clientWidth, x=Math.abs(el.scrollLeft);
 el.scrollTo({left:(ar?-1:1)*(dir>0&&x>=max-2?0:dir<0&&x<2?max:x+dir*Math.abs(stride)),behavior:'smooth'});
}
document.addEventListener('click',e=>{
 const control=e.target.closest('a,button');if(!control)return;
 const d=control.dataset;
 if(control.matches('a[href^="#"]')&&panel.open)closePanel();
 if(d.move)moveShelf(d.move,+d.dir);
 if(d.step!==undefined){activeStep=+d.step;drawSteps();$('[data-step="'+activeStep+'"]').focus({preventScroll:true})}
 if(d.filter||d.scent)catalogue(d.filter||d.scent);
 if(d.product)details(d.product);
 if(d.variant){chosen=d.variant;slide=0;details(chosen,false)}
 if(d.slide!==undefined){slide=+d.slide;details(chosen,false)}
 if(d.qty){
  const delta=+d.qty;
  if(d.id){bag[d.id]=Math.max(1,Math.min(99,bag[d.id]+delta));updateBag();showBag()}
  else{qty=Math.min(99,Math.max(1,qty+delta));panel.querySelector('.quantity').outerHTML=stepper(qty)}
 }
 if(d.remove){delete bag[d.remove];updateBag();showBag()}
 switch(d.action){
  case 'lang': ar=!ar;saveLocal('arabic',ar);render();break;
  case 'all':catalogue();break;
  case 'browse':catalogue(filter);break;
  case 'menu':openPanel('drawer',t('Menu','القائمة'),'<div class="drawer-links">'+navItems()+'<a href="#contact">'+t('Get in Touch','تواصلي معنا')+'</a></div>');break;
  case 'close':closePanel();break;
  case 'bag':showBag();break;
  case 'add':bag[chosen]=Math.min(99,(bag[chosen]||0)+qty);updateBag();showBag();break;
  case 'how':openPanel('drawer',t('How to Order','طريقة الطلب'),`<div class="instructions"><ol><li>${t('Choose a product and scent, then add the quantity you want to your bag.','اختاري المنتج والرائحة والكمية وضيفيها لحقيبة التسوق.')}</li><li>${t('Open your bag and select Continue on WhatsApp. Check the message, then tap Send.','افتحي الحقيبة واختاري متابعة الطلب على واتساب. راجعي الرسالة واضغطي إرسال.')}</li><li>${t('SERA will confirm availability, prices, payment and delivery with you directly.','فريق سيرا هيأكد معاكي التوافر والأسعار والدفع والتوصيل.')}</li></ol><button class="pill dark" data-action="all">${shopLabel()}</button></div>`);break;
 }
});
async function refreshPrices(){
 try{
  const {data}=await getPrices();
  if(JSON.stringify(data)===JSON.stringify(priceList))return;
  priceList=data;
  document.querySelectorAll('[data-price]').forEach(el=>el.textContent=money(data.prices[el.dataset.price],ar));
  document.querySelectorAll('.demo').forEach(el=>el.hidden=!data.demo);
  if(current==='bag')showBag();
 }catch{ /* Keep the request-for-price option available while the price list is offline. */ }
}
window.addEventListener('resize',clipHero);
window.addEventListener('focus',refreshPrices);
window.setInterval(()=>{if(!document.hidden)refreshPrices()},45000);
render();refreshPrices();

