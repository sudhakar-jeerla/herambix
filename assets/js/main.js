/* Herambix – interactions & motion */
(function(){
  var $=function(s,c){return (c||document).querySelector(s)};
  var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};
  var root=document.documentElement;
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =====================================
   HERAMBIX - INDEPENDENT COUNTER ENGINE
===================================== */

function animateOneCounter(el) {

    if (el.dataset.counterStarted === 'true') return;

    el.dataset.counterStarted = 'true';

    var target = parseInt(el.getAttribute('data-count'), 10);

    if (!Number.isFinite(target)) return;

    // Respect reduced-motion preference
    if (reduce) {
        el.textContent = target;
        return;
    }

    var duration = 2200;
    var startTime = null;

    el.textContent = '0';

    function frame(timestamp) {

        if (startTime === null) {
            startTime = timestamp;
        }

        var progress = Math.min(
            (timestamp - startTime) / duration,
            1
        );

        var ease = 1 - Math.pow(1 - progress, 4);

        el.textContent = Math.floor(target * ease);

        if (progress < 1) {
            requestAnimationFrame(frame);
        } else {
            el.textContent = target;
        }
    }

    requestAnimationFrame(frame);
}

function countUp(elements) {
    elements.forEach(animateOneCounter);
}

/* Start counters when they enter the viewport */

function initCounters() {

    var counters = $$('[data-count]');

    if (!counters.length) return;

    if (reduce) {
        counters.forEach(animateOneCounter);
        return;
    }

    if (!('IntersectionObserver' in window)) {
        countUp(counters);
        return;
    }

    var observer = new IntersectionObserver(function(entries) {

        entries.forEach(function(entry) {

            if (entry.isIntersecting) {
                animateOneCounter(entry.target);
                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.2
    });

    counters.forEach(function(el) {
        observer.observe(el);
    });
}

// Initialize independently of GSAP
initCounters();


  /* ================= Vanilla UI (works without GSAP) ================= */
  var yr=$('#yr'); if(yr) yr.textContent=new Date().getFullYear();

  var menu=$('#menu'),burger=$('#burger');
  if(burger) burger.addEventListener('click',function(){menu.classList.toggle('open')});

  $$('.fq').forEach(function(f){
    var b=$('button',f);
    b.addEventListener('click',function(){
      var open=f.classList.toggle('open'); b.setAttribute('aria-expanded',open);
      if(window.ScrollTrigger) setTimeout(function(){ScrollTrigger.refresh()},600);
    });
  });

  $$('.filters').forEach(function(box){
    var items=$$(box.getAttribute('data-target'));
    $$('button',box).forEach(function(btn){
      btn.addEventListener('click',function(){
        $$('button',box).forEach(function(x){x.classList.remove('on')}); btn.classList.add('on');
        var f=btn.getAttribute('data-f');
        items.forEach(function(it){
          var show=f==='all'||it.getAttribute('data-cat')===f;
          it.style.display=show?'':'none';
          if(show&&window.gsap&&!reduce) gsap.fromTo(it,{opacity:0,y:30},{opacity:1,y:0,duration:.6,ease:'power3.out'});
        });
        if(window.ScrollTrigger) setTimeout(function(){ScrollTrigger.refresh()},700);
      });
    });
  });

  var form=$('#contactForm');
  if(form){
    var emailRe=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    form.addEventListener('submit',function(e){
      e.preventDefault(); var ok=true;
      $$('.fld[data-req]',form).forEach(function(f){
        var inp=$('input,select,textarea',f),v=inp.value.trim(),bad=!v;
        if(inp.type==='email'&&v&&!emailRe.test(v)) bad=true;
        f.classList.toggle('err',bad); if(bad) ok=false;
      });
      if(!ok){ var first=$('.fld.err input,.fld.err select,.fld.err textarea',form); if(first) first.focus(); return; }
      var g=function(n){return form.elements[n]?form.elements[n].value.trim():''};
      var body='Name: '+g('name')+'\nEmail: '+g('email')+'\nPhone: '+g('phone')+'\nService: '+g('service')+'\nBudget: '+g('budget')+'\n\n'+g('message');
      /* No backend yet: opens the visitor's email app. Replace with your form endpoint when ready. */
      window.location.href='mailto:hello@herambix.com?subject='+encodeURIComponent('New project enquiry from '+g('name'))+'&body='+encodeURIComponent(body);
      $('.form-card').classList.add('sent');
    });
    $$('.fld input,.fld select,.fld textarea',form).forEach(function(i){
      i.addEventListener('input',function(){i.closest('.fld').classList.remove('err')});
    });
  }

  /* ================= Motion (GSAP) – falls back to static ================= */
  
/* Counter animation fallback - works without GSAP */

function animateFallbackCounter(el) {
    var end = Number(el.getAttribute('data-count'));
    var duration = 2000;
    var startTime = null;

    el.textContent = '0';

    function animate(timestamp) {
        if (startTime === null) startTime = timestamp;

        var progress = Math.min(
            (timestamp - startTime) / duration,
            1
        );

        // Smooth ease-out effect
        var eased = 1 - Math.pow(1 - progress, 4);

        el.textContent = Math.round(end * eased);

        if (progress < 1) {
            requestAnimationFrame(animate);
        } else {
            el.textContent = end;
        }
    }

    requestAnimationFrame(animate);
}

function plain(){
    root.classList.remove('js');
    initCounters();
}

  if(!window.gsap||!window.ScrollTrigger||reduce){ plain(); return; }

  gsap.registerPlugin(ScrollTrigger);
  var fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  var hero=$('.hero')||$('.phero');
  var curtain=$('.curtain');
  var arrived=false;
  try{arrived=sessionStorage.getItem('hb_t')==='1';sessionStorage.removeItem('hb_t')}catch(e){}

  /* ---------- Smooth scroll ---------- */
  var lenis=null;
  if(window.Lenis){
    lenis=new Lenis({lerp:.085,wheelMultiplier:.95,smoothWheel:true});
    lenis.on('scroll',ScrollTrigger.update);
    gsap.ticker.add(function(t){lenis.raf(t*1000)});
    gsap.ticker.lagSmoothing(0);
  }
  function goTo(hash){
    var t=$(hash); if(!t) return;
    if(menu) menu.classList.remove('open');
    if(lenis) lenis.scrollTo(t,{offset:-70,duration:1.4,easing:function(x){return 1-Math.pow(1-x,4)}});
    else t.scrollIntoView({behavior:'smooth'});
  }

  /* ---------- Page transitions ---------- */
  gsap.set(curtain,{yPercent:100});
  function leave(url){
    try{sessionStorage.setItem('hb_t','1')}catch(e){}
    if(lenis) lenis.stop();
    gsap.to(curtain,{yPercent:0,duration:.75,ease:'expo.inOut',onComplete:function(){location.href=url}});
  }
  document.addEventListener('click',function(e){
    var a=e.target.closest&&e.target.closest('a'); if(!a) return;
    var href=a.getAttribute('href'); if(!href||a.target==='_blank'||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
    if(href.charAt(0)==='#'){ if(href.length>1){e.preventDefault();goTo(href)} return; }
    if(/^(mailto:|tel:|https?:|javascript:)/i.test(href)) return;
    var u; try{u=new URL(a.href,location.href)}catch(err){return}
    if(u.pathname===location.pathname){ if(u.hash){e.preventDefault();goTo(u.hash)} return; }
    e.preventDefault(); leave(a.href);
  });
  addEventListener('pageshow',function(e){ if(e.persisted){ gsap.set(curtain,{yPercent:100}); if(lenis) lenis.start(); } });

  /* ---------- Helpers ---------- */
  function splitWords(el){
    var out='';
    Array.prototype.forEach.call(el.childNodes,function(n){
      if(n.nodeType===3){
        n.textContent.trim().split(/\s+/).forEach(function(w){ if(w) out+='<span class="w"><span>'+w+'</span></span> '; });
      } else if(n.nodeType===1){ out+='<span class="w"><span>'+n.outerHTML+'</span></span> '; }
    });
    el.setAttribute('aria-label',el.textContent.trim());
    el.innerHTML=out;
    return $$('.w>span',el);
  }
 
intro.add(function(){ countUp($$('.hero [data-count], .phero [data-count]')) },.9);


  /* ---------- Hero intro ---------- */
  var heroItems=$$('.hero .eyebrow, .hero .lead, .hero-cta, .hero .stats, .phero .eyebrow, .phero .lead, .phero .hero-cta, .phero .mini-stats, .crumbs');
  var h1lines=$$('#h1 .ln>span');
  var art=$('#heroArt');
  var header=$('#header');
  gsap.set(h1lines,{yPercent:115,rotate:3});
  gsap.set(heroItems,{opacity:0,y:34});
  if(art) gsap.set(art,{opacity:0,scale:.88,y:60});
  gsap.set(header,{yPercent:-100});

  var intro=gsap.timeline({paused:true});
  intro.to(header,{yPercent:0,duration:.9,ease:'power3.out'},0)
       .to(h1lines,{yPercent:0,rotate:0,duration:1.1,stagger:.12,ease:'power4.out'},.1)
       .to(heroItems,{opacity:1,y:0,duration:.9,stagger:.1,ease:'power3.out'},.2);
  if(art) intro.to(art,{opacity:1,scale:1,y:0,duration:1.5,ease:'expo.out'},.15);
  intro.add(function(){ countUp($$('.hero [data-count], .phero [data-count]')) },.9);

  var pre=$('#pre'),seen=false;
  try{seen=sessionStorage.getItem('hb_seen')==='1'}catch(e){}
  if(pre&&!arrived&&!seen){
    try{sessionStorage.setItem('hb_seen','1')}catch(e){}
    var num=$('.num',pre),bar=$('.bar i',pre),st={v:0};
    var pl=gsap.timeline({onComplete:function(){
      gsap.to(pre,{yPercent:-100,duration:1,ease:'expo.inOut',onComplete:function(){pre.style.display='none'}});
      intro.play(.35);
    }});
    pl.to($$('svg rect, svg path',pre),{strokeDashoffset:0,duration:1.1,stagger:.15,ease:'power2.inOut'},0)
      .to(st,{v:100,duration:1.3,ease:'power1.inOut',onUpdate:function(){
        num.textContent=Math.round(st.v)+'%'; bar.style.transform='scaleX('+(st.v/100)+')';
      }},0);
    setTimeout(function(){ if(pre.style.display!=='none'&&pl.progress()<1) pl.progress(1) },4500);
  } else {
    if(pre) pre.style.display='none';
    if(arrived){
      gsap.set(curtain,{yPercent:0});
      gsap.to(curtain,{yPercent:-100,duration:.9,ease:'expo.inOut',delay:.05,onComplete:function(){gsap.set(curtain,{yPercent:100})}});
      intro.play(.5);
    } else { intro.play(.15); }
  }

  /* ---------- Background orbs + progress + header ---------- */
  var full={trigger:document.body,start:'top top',end:'bottom bottom'};
  gsap.to('.orb.a',{yPercent:60,xPercent:-20,ease:'none',scrollTrigger:Object.assign({scrub:1.2},full)});
  gsap.to('.orb.b',{yPercent:-70,xPercent:30,ease:'none',scrollTrigger:Object.assign({scrub:1.5},full)});
  gsap.to('.orb.c',{yPercent:-120,xPercent:-40,ease:'none',scrollTrigger:Object.assign({scrub:2},full)});

  var bar2=$('#progress');
  ScrollTrigger.create({start:0,end:'max',onUpdate:function(self){
    bar2.style.transform='scaleX('+self.progress+')';
    var y=self.scroll();
    header.classList.toggle('scrolled',y>20);
    if(intro.progress()<1) return;
    var hide=self.direction===1&&y>500&&!menu.classList.contains('open');
    gsap.to(header,{yPercent:hide?-100:0,duration:.5,ease:'power3.out',overwrite:'auto'});
  }});

  /* ---------- Hero scroll-out + tilt ---------- */
  if(hero){
    var grid=$('.hero-grid,.phero-grid');
    if(grid) gsap.to(grid,{yPercent:-10,opacity:.25,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
    if($('#tilt')) gsap.to('#tilt',{yPercent:-12,scale:1.05,ease:'none',scrollTrigger:{trigger:hero,start:'top top',end:'bottom top',scrub:true}});
    if(fine&&$('#tilt')){
      var rx=gsap.quickTo('#tilt','rotationX',{duration:.8,ease:'power3'}),
          ry=gsap.quickTo('#tilt','rotationY',{duration:.8,ease:'power3'});
      var gl=$('.hero-glow'),tx=gl&&gsap.quickTo(gl,'x',{duration:1.2,ease:'power3'}),ty=gl&&gsap.quickTo(gl,'y',{duration:1.2,ease:'power3'});
      hero.addEventListener('mousemove',function(e){
        var x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
        ry(x*14); rx(-y*10); if(gl){tx(x*60);ty(y*40)}
      });
      hero.addEventListener('mouseleave',function(){rx(0);ry(0);if(gl){tx(0);ty(0)}});
    }
  }

  /* ---------- Generic reveals ---------- */
  $$('main h2').forEach(function(h){
    var w=splitWords(h);
    gsap.from(w,{yPercent:110,rotate:4,duration:1,stagger:.07,ease:'power4.out',scrollTrigger:{trigger:h,start:'top 90%',once:true}});
  });
  $$('main .eyebrow').forEach(function(e){
    if(e.closest('.hero,.phero')) return;
    gsap.from(e,{opacity:0,x:-24,duration:.8,ease:'power3.out',scrollTrigger:{trigger:e,start:'top 93%',once:true}});
  });
  $$('.rv, .services-box > p, .sec-head p, .why p, #process .wrap > p, .cta p, .sec-title p, .split p, .article p, .legal p').forEach(function(p){
    gsap.from(p,{opacity:0,y:28,duration:.9,ease:'power3.out',scrollTrigger:{trigger:p,start:'top 93%',once:true}});
  });
  $$('.rvg').forEach(function(g){
    gsap.from(g.children,{y:80,opacity:0,duration:1,stagger:.12,ease:'power4.out',scrollTrigger:{trigger:g,start:'top 86%',once:true}});
  });
  $$('[data-count]').forEach(function(el){
    if(el.closest('.hero,.phero')) return;
    ScrollTrigger.create({trigger:el,start:'top 92%',once:true,onEnter:function(){countUp([el])}});
  });

  /* ---------- Home specifics ---------- */
  if($('.services-box')){
    gsap.from('.services-box',{scale:.94,borderRadius:60,opacity:.2,ease:'none',scrollTrigger:{trigger:'.services-box',start:'top 95%',end:'top 45%',scrub:true}});
    gsap.from('.cards3 .card',{y:90,opacity:0,rotateX:14,transformPerspective:900,duration:1.1,stagger:.14,ease:'power4.out',scrollTrigger:{trigger:'.cards3',start:'top 85%',once:true}});
  }
  if($('.feat-grid')){
    gsap.from('.feat',{opacity:0,y:40,scale:.9,duration:.9,stagger:.12,ease:'back.out(1.5)',scrollTrigger:{trigger:'.feat-grid',start:'top 85%',once:true}});
  }
  if($('.why .team')){
    gsap.from('.why .team',{clipPath:'circle(0% at 70% 50%)',scale:1.1,duration:1.6,ease:'expo.out',scrollTrigger:{trigger:'.why .team',start:'top 85%',once:true}});
  }
  $$('.team img').forEach(function(img){
    gsap.fromTo(img,{yPercent:-5},{yPercent:5,ease:'none',scrollTrigger:{trigger:img.parentNode,start:'top bottom',end:'bottom top',scrub:true}});
  });

  /* ---------- Work cards ---------- */
  $$('.work-grid').forEach(function(grid){
    $$('.work',grid).forEach(function(w,i){
      gsap.from(w,{clipPath:'inset(100% 0% 0% 0% round 16px)',y:60,duration:1.3,ease:'expo.out',delay:(i%3)*.1,scrollTrigger:{trigger:w,start:'top 90%',once:true}});
      gsap.fromTo($('img',w),{yPercent:-6},{yPercent:6,ease:'none',scrollTrigger:{trigger:w,start:'top bottom',end:'bottom top',scrub:true}});
    });
  });

  /* ---------- Card spotlight + tilt ---------- */
  if(fine) $$('.card').forEach(function(c){
    var qx=gsap.quickTo(c,'rotationY',{duration:.6,ease:'power3'}),qy=gsap.quickTo(c,'rotationX',{duration:.6,ease:'power3'});
    c.addEventListener('mousemove',function(e){
      var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      c.style.setProperty('--mx',x*100+'%'); c.style.setProperty('--my',y*100+'%');
      qx((x-.5)*10); qy(-(y-.5)*10);
    });
    c.addEventListener('mouseleave',function(){qx(0);qy(0)});
  });

  /* ---------- Process (pinned, scrubbed) ---------- */
  var steps=$$('.step'),wires=$$('.wire');
  if(steps.length){
    var mm=gsap.matchMedia();
    mm.add('(min-width:981px)',function(){
      gsap.set('.step .dot',{scale:.7,opacity:.35});
      gsap.set('.step h4,.step p',{opacity:.3,y:14});
      gsap.set(wires,{scaleX:0,transformOrigin:'0 50%'});
      var tl=gsap.timeline({defaults:{ease:'none'},scrollTrigger:{trigger:'#process',start:'top 12%',end:'+=1100',scrub:.8,pin:true,anticipatePin:1}});
      steps.forEach(function(s,i){
        tl.to($('.dot',s),{scale:1,opacity:1,duration:.5,ease:'back.out(2)'},i)
          .to($$('h4,p',s),{opacity:1,y:0,duration:.5},i+.05)
          .add(function(){s.classList.add('on')},i+.1);
        if(wires[i]) tl.to(wires[i],{scaleX:1,duration:.55},i+.4);
      });
      tl.to({},{duration:.4});
      return function(){steps.forEach(function(s){s.classList.remove('on')})};
    });
    mm.add('(max-width:980px)',function(){
      gsap.from(steps,{opacity:0,y:50,duration:.9,stagger:.12,ease:'power3.out',scrollTrigger:{trigger:'.steps',start:'top 85%',once:true}});
    });
  }

  /* ---------- CTA + footer ---------- */
  if($('.cta')){
    gsap.from('.cta',{scale:.9,borderRadius:80,y:60,opacity:.3,ease:'none',scrollTrigger:{trigger:'.cta',start:'top 100%',end:'top 55%',scrub:true}});
  }
  gsap.from('footer .f-grid > div',{opacity:0,y:50,duration:1,stagger:.1,ease:'power3.out',scrollTrigger:{trigger:'footer',start:'top 92%',once:true}});

  /* ---------- Magnetic buttons ---------- */
  if(fine) $$('.mag').forEach(function(b){
    var mx=gsap.quickTo(b,'x',{duration:.5,ease:'power3'}),my=gsap.quickTo(b,'y',{duration:.5,ease:'power3'});
    b.addEventListener('mousemove',function(e){
      var r=b.getBoundingClientRect();
      mx((e.clientX-(r.left+r.width/2))*.28); my((e.clientY-(r.top+r.height/2))*.4);
    });
    b.addEventListener('mouseleave',function(){mx(0);my(0)});
  });

  /* ---------- Custom cursor ---------- */
  if(fine){
    root.classList.add('cursor-on');
    var cx=gsap.quickTo('.cur','x',{duration:.08,ease:'none'}),cy=gsap.quickTo('.cur','y',{duration:.08,ease:'none'}),
        fx=gsap.quickTo('.cur-f','x',{duration:.5,ease:'power3'}),fy=gsap.quickTo('.cur-f','y',{duration:.5,ease:'power3'});
    addEventListener('mousemove',function(e){cx(e.clientX);cy(e.clientY);fx(e.clientX);fy(e.clientY)});
    $$('a,button,.card,.work,.post-card,.fq').forEach(function(el){
      el.addEventListener('mouseenter',function(){$('.cur-f').classList.add('hot')});
      el.addEventListener('mouseleave',function(){$('.cur-f').classList.remove('hot')});
    });
  }

  addEventListener('load',function(){ScrollTrigger.refresh()});
})();
