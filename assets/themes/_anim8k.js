/* ₹8k designs - upgraded motion layer (2026-12-10). Stagger, heading mask, photo wipe, hero parallax, progress bar, ripple. */
(function(){
 var b=document.body; if(!b)return; b.classList.add('th8');
 var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
 var main=document.querySelector('main')||b;
 var secs=main.querySelectorAll(':scope > section'); var hero=secs[0]||null;
 // 1) stagger siblings that reveal together
 var groups=new Map();
 main.querySelectorAll('.th-rv').forEach(function(el){var p=el.parentElement;if(!groups.has(p))groups.set(p,[]);groups.get(p).push(el)});
 groups.forEach(function(list){if(list.length<2)return;list.forEach(function(el,i){if(!el.style.transitionDelay)el.style.transitionDelay=(Math.min(i,6)*0.09).toFixed(2)+'s'})});
 // campaign bars fill when visible
 main.querySelectorAll('.th-camp .th-bar i').forEach(function(i){var w=i.style.width;if(w){i.style.setProperty('--w',w);i.style.width=''}});
 if(reduce)return;
 var watch=[];
 // 2) section headings rise from a mask (not hero, not core-animated ones)
 main.querySelectorAll('section h2').forEach(function(h){if(hero&&hero.contains(h))return;if(h.closest('.rv,.th-lb'))return;h.classList.add('th8-h');watch.push(h)});
 // 3) photos wipe in (skip hero, sliders, moving strips, tiny images)
 main.querySelectorAll('section img').forEach(function(im){
  if(hero&&hero.contains(im))return;
  if(im.closest('[class*="slide"],[class*="track"],[class*="marquee"],[class*="orbit"],.th-lb,[class*="flip"],[class*="faces"],[class*="thumbs"]'))return;
  var r=im.getBoundingClientRect(); if(r.width&&r.width<120)return;
  if(r.top<innerHeight*0.9&&r.bottom>0)return; // already on screen: leave it
  im.classList.add('th8-img'); watch.push(im)});
 // 4) shared cards without their own reveal
 main.querySelectorAll('.th-nc,.th-camp,.th-notice').forEach(function(el){if(!el.classList.contains('th-rv')){el.classList.add('th8-rv');watch.push(el)}else{watch.push(el)}});
 if('IntersectionObserver' in window){
  // clipped/hidden targets never count as intersecting, so watch an unclipped stand-in (the parent) instead
  var map=new Map();
  watch.forEach(function(el){var ref=(el.classList.contains('th8-img')||el.classList.contains('th8-h'))?(el.parentElement||el):el;if(!map.has(ref))map.set(ref,[]);map.get(ref).push(el)});
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){(map.get(x.target)||[]).forEach(function(el){el.classList.add('in')});io.unobserve(x.target)}})},{rootMargin:'0px 0px -60px 0px',threshold:0});
  map.forEach(function(v,ref){io.observe(ref)});
 } else watch.forEach(function(el){el.classList.add('in')});
 // 5) scroll progress + gentle hero parallax
 var bar=document.createElement('div');bar.className='th8-prog';b.appendChild(bar);
 var hImgs=[];if(hero){hero.querySelectorAll('img').forEach(function(im){var r=im.getBoundingClientRect();if(r.width>220){if(getComputedStyle(im).position==='absolute')im.style.scale='1.1';hImgs.push(im)}})}
 var tick=false,upd=function(){tick=false;var h=document.documentElement,max=h.scrollHeight-innerHeight,y=scrollY;bar.style.transform='scaleX('+(max>0?Math.min(1,y/max):0)+')';
  if(hImgs.length&&y<innerHeight*1.2){hImgs.forEach(function(im,i){im.style.translate='0 '+(y*(i===0?0.07:0.12)).toFixed(1)+'px'})}};
 addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd)}},{passive:true});upd();
 // 6) ripple on buttons
 b.addEventListener('pointerdown',function(e){var t=e.target.closest('main a[class*="-btn"],main button[class*="-btn"],header a[class*="-btn"],.th-btn,form button[type=submit]');if(!t)return;
  var cs=getComputedStyle(t);if(cs.position==='static')t.style.position='relative';t.style.overflow='hidden';
  var r=t.getBoundingClientRect(),s=Math.max(r.width,r.height)*2.2,sp=document.createElement('span');sp.className='th8-rip';
  sp.style.width=sp.style.height=s+'px';sp.style.left=(e.clientX-r.left-s/2)+'px';sp.style.top=(e.clientY-r.top-s/2)+'px';t.appendChild(sp);setTimeout(function(){sp.remove()},700)});
})();
