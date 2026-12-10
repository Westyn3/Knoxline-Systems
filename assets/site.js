document.documentElement.classList.add('js');
(function(){
  var els = document.querySelectorAll('.reveal');
  if(!('IntersectionObserver' in window)){
    els.forEach ? els.forEach(function(e){e.classList.add('in')}) : null;
    for(var i=0;i<els.length;i++){els[i].classList.add('in')}
    return;
  }
  var io = new IntersectionObserver(function(entries){
    entries.forEach(function(en){
      if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); }
    });
  }, {threshold:.12, rootMargin:'0px 0px -40px 0px'});
  for(var i=0;i<els.length;i++){ io.observe(els[i]); }
})();

// Track click-to-call and booking clicks as GA4 events (shows up as lead signals in Analytics)
document.addEventListener('click', function(e){
  var a = e.target.closest ? e.target.closest('a') : null;
  if(!a || typeof gtag !== 'function') return;
  var href = a.getAttribute('href') || '';
  if(href.indexOf('tel:') === 0){
    gtag('event', 'phone_call_click', { link_url: href, page_path: location.pathname });
  } else if(href.indexOf('mailto:') === 0){
    gtag('event', 'email_click', { link_url: href, page_path: location.pathname });
  }
});

// Track contact form submissions as leads
document.addEventListener('submit', function(e){
  var f = e.target;
  if(!f || typeof gtag !== 'function') return;
  if((f.getAttribute('action') || '').indexOf('formspree.io') !== -1){
    gtag('event', 'generate_lead', { form: 'contact', page_path: location.pathname });
  }
});

// Homepage showcase hero: rotating client scenes
(function(){
  var wrap=document.querySelector('.sx-stage-wrap'), stage=document.getElementById('sx-stage');
  if(!wrap||!stage) return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DUR=7000, n=document.querySelectorAll('.sx-caption .dot').length, cur=0, timer=null;
  wrap.style.setProperty('--dur',DUR+'ms');
  function setSh(){
    document.querySelectorAll('.sx-stage .screen').forEach(function(s){ s.style.setProperty('--sh', s.clientHeight+'px'); });
  }
  setSh(); window.addEventListener('resize', setSh);
  function show(i){
    cur=(i+n)%n;
    document.querySelectorAll('.sx-stage [data-scene], .sx-caption [data-scene]').forEach(function(el){
      var on=+el.getAttribute('data-scene')===cur;
      if(el.classList.contains('scroll')){ el.classList.remove('on'); void el.offsetWidth; }
      el.classList.toggle('on',on);
    });
    document.querySelectorAll('.sx-caption .dot').forEach(function(d,k){
      d.classList.remove('on'); void d.offsetWidth;
      d.classList.toggle('on',k===cur); d.classList.toggle('done',k<cur);
    });
    if(!reduce){ clearTimeout(timer); timer=setTimeout(function(){ show(cur+1); }, DUR); }
  }
  document.querySelectorAll('.sx-caption .dot').forEach(function(d){
    d.addEventListener('click',function(){ show(+d.getAttribute('data-go')); });
  });
  // pause while the hero is off screen or the tab is hidden
  if('IntersectionObserver' in window){
    new IntersectionObserver(function(es){ es.forEach(function(e){
      if(e.isIntersecting){ wrap.classList.remove('paused'); if(!reduce&&!timer) show(cur);} else { wrap.classList.add('paused'); clearTimeout(timer); timer=null; }
    }); },{threshold:.15}).observe(wrap);
  }
  // pointer parallax (desktop only)
  if(!reduce && window.matchMedia('(pointer: fine)').matches){
    var hero=document.querySelector('.sx-hero'), raf=null, tx=0, ty=0;
    hero.addEventListener('pointermove',function(e){
      var r=stage.getBoundingClientRect();
      tx=Math.max(-1,Math.min(1,(e.clientX-(r.left+r.width/2))/(r.width/2)));
      ty=Math.max(-1,Math.min(1,(e.clientY-(r.top+r.height/2))/(r.height/2)));
      if(!raf) raf=requestAnimationFrame(function(){ stage.style.setProperty('--px',tx.toFixed(3)); stage.style.setProperty('--py',ty.toFixed(3)); raf=null; });
    });
    hero.addEventListener('pointerleave',function(){ stage.style.setProperty('--px',0); stage.style.setProperty('--py',0); });
  }
  show(0);
})();

// Count numbers up when they scroll into view (stat bands and app mockups)
(function(){
  if(!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var els=document.querySelectorAll('.stat b, .mock-kpi b');
  var io=new IntersectionObserver(function(es){es.forEach(function(e){
    if(!e.isIntersecting) return; io.unobserve(e.target);
    var t=e.target.firstChild; if(!t||t.nodeType!==3) return;
    var m=t.nodeValue.match(/^(\D*)([\d,]+)(.*)$/); if(!m) return;
    var end=parseInt(m[2].replace(/,/g,''),10); if(!(end>=10)) return;
    var t0=null, dur=1200, comma=m[2].indexOf(',')>-1;
    function f(ts){ if(!t0) t0=ts; var p=Math.min(1,(ts-t0)/dur), v=Math.round(end*(1-Math.pow(1-p,3)));
      t.nodeValue=m[1]+(comma?v.toLocaleString('en-US'):v)+m[3]; if(p<1) requestAnimationFrame(f); }
    requestAnimationFrame(f);
  });},{threshold:.4});
  els.forEach(function(el){io.observe(el)});
})();

// Background videos (homepage hero and page headers): right size for the screen, pause when off screen
(function(){
  var vids=document.querySelectorAll('.hv-video'); if(!vids.length) return;
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var save=navigator.connection && navigator.connection.saveData;
  if(reduce||save) return;
  var mobile=window.matchMedia('(max-width:700px)').matches;
  Array.prototype.forEach.call(vids,function(v){
    v.src=mobile?v.getAttribute('data-mobile'):v.getAttribute('data-desktop');
    v.addEventListener('playing',function(){ v.classList.add('ready'); },{once:true});
    function play(){ var p=v.play(); if(p&&p.catch) p.catch(function(){}); }
    play();
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){ es.forEach(function(e){ e.isIntersecting?play():v.pause(); }); },{threshold:.05}).observe(v);
    }
    document.addEventListener('visibilitychange',function(){ document.hidden?v.pause():play(); });
  });
})();

// Command Center showcase tabs
document.querySelectorAll('[data-cc]').forEach(function(cc){
  cc.querySelectorAll('.cc-side button').forEach(function(b){
    b.addEventListener('click',function(){
      cc.querySelectorAll('.cc-side button').forEach(function(x){x.classList.toggle('on',x===b)});
      cc.querySelectorAll('.cc-panel').forEach(function(p){p.classList.toggle('on',p.getAttribute('data-panel')===b.getAttribute('data-tab'))});
    });
  });
});
