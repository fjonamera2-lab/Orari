/* ORARI · përmirësimet e përditshme për orari_dita.html dhe orari_kp.html.
   Ngarkohet pas skriptit kryesor të orarit; nuk e prek të dhënat, vetëm e "mbulon" pamjen. */
(function(){
  'use strict';
  var C=window.OrariCore;
  if(!C||typeof renderTable!=='function'||typeof selectClass!=='function')return;
  var PAGE=/orari_kp/.test(location.pathname)?'kp':'dita';
  function lsg(k){try{return localStorage.getItem(k);}catch(e){return null;}}
  function lss(k,v){try{localStorage.setItem(k,v);}catch(e){}}
  function lsj(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
  function $(s,r){return (r||document).querySelector(s);}
  function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
  function el(tag,cls){var e=document.createElement(tag);if(cls)e.className=cls;return e;}
  var tm=C.toMin;
  var pIdx={};PERIODS.forEach(function(P,i){pIdx[P.p]=i;});

  /* ── 0. Butoni i temës në krye ── */
  (function(){
    var ms=$('.header-top .mode-switch');
    if(ms&&window.ORARI_TEMA){var w=el('div','hdr-actions');ms.parentNode.insertBefore(w,ms);w.appendChild(ms);w.appendChild(ORARI_TEMA.button());}
  })();

  /* ── 1. Të dhënat e klasës/mësuesit aktual ── */
  function ctxFor(type){
    var key=type==='class'?currentClass:currentTeacher;if(!key)return null;
    var data=type==='class'?CLASS_DATA[key]:TEACHER_DATA[key];if(!data)return null;
    return {key:key,data:data,o:{periods:PERIODS,days:DAYS,get:function(d,p){var x=data[d];return (x&&x[p])||null;}}};
  }
  function bestDay(o){
    var s=C.state(o);
    if(s.kind==='done'||s.kind==='off'||s.kind==='holiday'){return s.next?s.next.dow:parseInt(DAYS[0],10);}
    return s.dow;
  }

  /* ── 2. Kujtesa: klasa e fundit, "Orari im", pamja e fundit ── */
  var MY='orari_im';
  function myPref(){var m=lsj(MY,null);return m&&m.page===PAGE?m:null;}
  function pushRecent(c){var r=lsj('orari_klasat_'+PAGE,[]);if(!Array.isArray(r))r=[];r=[c].concat(r.filter(function(x){return x!==c;})).slice(0,4);lss('orari_klasat_'+PAGE,JSON.stringify(r));}
  function saveSnap(type,key){
    try{
      var m=lsj(MY,null);
      if(!m||!(m.page===PAGE&&m.type===type&&m.key===key))return;      /* vetëm orari i zgjedhur ruhet për faqen kryesore; shfletimi nuk e prek */
      var data=type==='class'?CLASS_DATA[key]:TEACHER_DATA[key];if(!data)return;
      var u=$('.upd');u=u?u.textContent.replace(/^\s*Përditësuar:\s*/,'').trim():'';
      localStorage.setItem('orari_snap',JSON.stringify({page:PAGE,type:type,key:key,upd:u,periods:PERIODS,days:DAYS,data:data,ts:Date.now()}));
    }catch(e){}
  }
  var toastEl=null,toastT=0;
  function toast(msg){
    if(!toastEl){toastEl=el('div','toast');toastEl.setAttribute('role','status');document.body.appendChild(toastEl);}
    toastEl.textContent=msg;toastEl.classList.add('show');clearTimeout(toastT);toastT=setTimeout(function(){toastEl.classList.remove('show');},2200);
  }
  function currentKey(type){return type==='class'?currentClass:currentTeacher;}
  function syncPins(){
    var m=lsj(MY,null);
    $$('.pin-btn').forEach(function(b){
      var type=b.dataset.type,k=currentKey(type);
      var on=!!(m&&m.page===PAGE&&m.type===type&&k&&m.key===k);
      b.setAttribute('aria-pressed',on?'true':'false');
      b.setAttribute('aria-label',on?'Hiqe nga Orari im':'Bëje këtë orarin tim');
      b.title=b.getAttribute('aria-label');
      b.querySelector('.st').textContent=on?'★':'☆';
    });
  }
  function mountPins(){
    $$('.sch-header').forEach(function(h,i){
      var type=i===0?'class':'teacher',id=h.querySelector('.sch-identity');if(!id)return;
      var b=el('button','pin-btn');b.type='button';b.dataset.type=type;
      b.innerHTML='<span class="st">☆</span><span class="lb">Orari im</span>';
      b.addEventListener('click',function(){
        var k=currentKey(type);if(!k)return;
        var m=lsj(MY,null);
        if(m&&m.page===PAGE&&m.type===type&&m.key===k){try{localStorage.removeItem(MY);localStorage.removeItem('orari_snap');}catch(e){}toast('U hoq nga “Orari im”');}
        else{lss(MY,JSON.stringify({page:PAGE,type:type,key:k}));saveSnap(type,k);toast('✓ Tani ky është orari yt kryesor');}
        syncPins();
      });
      var dl=h.querySelector('.dl-actions');
      if(type==='teacher'&&dl)dl.insertBefore(b,dl.firstChild);   /* te mësuesit: ylli bashkë me butonat, jo mbi emrin e gjatë */
      else id.appendChild(b);
    });
    syncPins();
  }

  /* ── 3. Pasurimi i pamjes pas çdo vizatimi ── */
  function periodsOfRow(r){var n=r.querySelectorAll('.slot-nr');return [n[0].textContent.trim(),n[n.length-1].textContent.trim()];}
  function enhance(type){
    var mob=document.getElementById(type==='class'?'classMobile':'teacherMobile');
    var tbl=document.getElementById(type==='class'?'classTableWrap':'teacherTableWrap');
    var now=C.nowDate(),dow=now.getDay(),tomorrow=(dow+1)%7;

    /* ikona + emra të bukur */
    $$('.cell-subj,.slot-subj',document.getElementById(type==='class'?'viewClass':'viewTeacher')).forEach(function(s){
      if(s.querySelector('.ic')||s.closest('.empty')||s.closest('.is-free')||s.closest('.is-off'))return;
      var host=s.closest('[class*="cat-"]'),m=host&&/cat-(\w+)/.exec(host.className);
      s.insertAdjacentHTML('afterbegin','<span class="ic" aria-hidden="true">'+C.icon(s.textContent,m&&m[1])+'</span>');
    });
    if(type==='class')$$('.cell-info,.slot-info',document.getElementById('viewClass')).forEach(function(s){s.textContent=C.nice(s.textContent);});

    /* tabela (kompjuter): harta e qelizave me rowspan */
    if(tbl){
      var occ=DAYS.map(function(){return 0;});
      $$('tbody tr',tbl).forEach(function(tr,ri){
        var tds=$$(':scope > td',tr),ti=1;
        if(tds[0])tds[0].dataset.pi=ri;
        for(var c=0;c<DAYS.length;c++){
          if(occ[c]>0){occ[c]--;continue;}
          var td=tds[ti++];if(!td)break;
          td.dataset.day=DAYS[c];td.dataset.r=ri;td.dataset.span=td.rowSpan||1;
          if(td.rowSpan===2)occ[c]=1;
        }
      });
    }

    /* tabela: rreshti i orës 6/7 fshihet nëse është bosh në të gjitha ditët */
    if(tbl){
      var trs=$$('tbody tr',tbl);
      trs.forEach(function(tr,ri){
        var ptd=tr.querySelector('.ora-nr'),pn=ptd?parseInt(ptd.textContent,10):0;
        if(!(pn>=6))return;
        var used=$$('td[data-day]',tbl).some(function(td){var r0=+td.dataset.r,sp=+td.dataset.span||1;return /cat-/.test(td.className)&&ri>=r0&&ri<r0+sp;});
        tr.style.display=used?'':'none';
      });
    }

    if(!mob)return;
    /* butonat e ditëve: sot */
    $$('.day-nav-btn',mob).forEach(function(b){if(+b.dataset.day===dow){b.classList.add('is-today');b.setAttribute('aria-current','date');}});
    var nav=$('.day-nav',mob);
    if(nav&&!lsg('orari_swipe')){var h=el('div','swipe-hint show');h.textContent='← rrëshqit majtas/djathtas për ditën tjetër →';nav.insertAdjacentElement('afterend',h);}

    $$('.day-panel',mob).forEach(function(panel){
      var d=+panel.dataset.day,rows=$$('.slot-row',panel),firstI=-1,lastI=-1,count=0,sp=null,ep=null;
      rows.forEach(function(r,i){
        var pp=periodsOfRow(r);r.dataset.p1=pp[0];r.dataset.p2=pp[1];r.style.setProperty('--i',i);
        var has=!r.querySelector('.slot-cell.empty');r.dataset.has=has?'1':'0';
        if(has){if(firstI<0)firstI=i;lastI=i;count+=pIdx[pp[1]]-pIdx[pp[0]]+1;if(!sp)sp=PERIODS[pIdx[pp[0]]].start;ep=PERIODS[pIdx[pp[1]]].end;}
      });
      rows.forEach(function(r,i){
        if(r.dataset.has==='1')return;
        var mid=i>firstI&&i<lastI&&firstI>=0;r.classList.add(mid?'is-free':'is-off');
        /* ora 6 ose 7 bosh (pa mësim) nuk shfaqet fare */
        if(!mid&&parseInt(r.dataset.p1,10)>=6){r.classList.add('is-hide');r.style.display='none';}
        var s=$('.slot-subj',r);if(s){s.removeAttribute('style');s.textContent=firstI<0?'Pa mësim':(mid?'Orë e lirë':'Pa mësim');}
      });
      /* pushimi i madh si vijë e hollë */
      rows.forEach(function(r,i){
        if(i===0||r.classList.contains('is-off')||rows[i-1].classList.contains('is-off'))return;
        var P=PERIODS[pIdx[r.dataset.p1]];
        if(P&&P.brk){var m=tm(P.brk.e)-tm(P.brk.s);if(m>=15)r.insertAdjacentHTML('beforebegin','<div class="brk-line"><span>☕ Pushim · '+m+' min</span></div>');}
      });
      $$('.slot-row.dbl .slot-subj',panel).forEach(function(s){if(!s.querySelector('.dbl-tag'))s.insertAdjacentHTML('beforeend','<span class="dbl-tag">2 orë</span>');});
      /* përmbledhja e ditës */
      var tag=d===dow?'<em class="tag">Sot</em>':(d===tomorrow?'<em class="tag">Nesër</em>':'');
      panel.insertAdjacentHTML('afterbegin','<div class="day-sum"><span><b>'+DAY_NAMES[d]+'</b>'+tag+'</span><span class="sum-r">'+(count?count+' orë · '+sp+'–'+ep:'Pa mësim')+'</span></div>');
    });
  }

  /* ── 4. Tani / më pas dhe shënimi i orës aktuale ── */
  var hosts={},last={};
  function mountCards(){
    var a=$('#viewClass .sch-header');if(a){hosts['class']=el('div','nowcard-wrap');a.parentNode.insertBefore(hosts['class'],a);}
    var t=document.getElementById('codeChange');if(t){hosts.teacher=el('div','nowcard-wrap');t.parentNode.insertBefore(hosts.teacher,t);}
  }
  function renderCards(){
    ['class','teacher'].forEach(function(type){
      var h=hosts[type];if(!h)return;
      var ctx=ctxFor(type),out=ctx?C.html(C.state(ctx.o)):'';
      if(last[type]!==out){h.innerHTML=out;last[type]=out;}
    });
  }
  function markNow(){
    var now=C.nowDate(),dow=now.getDay(),m=now.getHours()*60+now.getMinutes()+now.getSeconds()/60,ci=-1;
    PERIODS.forEach(function(P,i){if(m>=tm(P.start)&&m<tm(P.end))ci=i;});
    $$('thead tr').forEach(function(tr){$$('th',tr).forEach(function(th,i){if(i>0)th.classList.toggle('is-today',+DAYS[i-1]===dow);});});
    $$('td[data-day]').forEach(function(td){
      var d=+td.dataset.day,r=+td.dataset.r,sp=+td.dataset.span||1;
      td.classList.toggle('col-today',d===dow);
      td.classList.toggle('now-cell',d===dow&&ci>=r&&ci<r+sp&&/cat-/.test(td.className));
    });
    $$('td.ora-td[data-pi]').forEach(function(td){td.classList.toggle('now-row',+td.dataset.pi===ci);});
    $$('.day-panel').forEach(function(panel){
      var isT=+panel.dataset.day===dow;
      $$('.slot-row',panel).forEach(function(r){
        var a=pIdx[r.dataset.p1],b=pIdx[r.dataset.p2];
        r.classList.toggle('is-now',isT&&r.dataset.has==='1'&&ci>=a&&ci<=b);
        r.classList.toggle('is-past',isT&&m>=tm(PERIODS[b].end));
      });
    });
  }
  function tick(){renderCards();markNow();}

  /* ── 5. Mbështjellja e funksioneve ekzistuese ── */
  var _render=window.renderTable;
  window.renderTable=function(type,key){_render.apply(this,arguments);enhance(type);tick();syncPins();};
  var _setDay=window.setActiveDay;
  window.setActiveDay=function(d){
    var prev=activeDay;_setDay.apply(this,arguments);
    var dir=DAYS.indexOf(String(d))-DAYS.indexOf(String(prev));
    $$('.day-panel.active').forEach(function(p){p.classList.remove('sl-l','sl-r');void p.offsetWidth;if(dir)p.classList.add(dir>0?'sl-l':'sl-r');});
    $$('.swipe-hint').forEach(function(h){h.remove();});lss('orari_swipe','1');
  };
  var _selC=window.selectClass;
  window.selectClass=function(c){
    _selC.apply(this,arguments);
    if(!c)return;
    lss('orari_klasa_'+PAGE,currentClass);pushRecent(currentClass);saveSnap('class',currentClass);renderRecent();syncPins();
  };
  var _selT=window.selectTeacher;
  window.selectTeacher=function(n){_selT.apply(this,arguments);if(n){saveSnap('teacher',n);syncPins();tick();}};
  var _mode=window.switchMode;
  window.switchMode=function(m){_mode.apply(this,arguments);lss('orari_mode_'+PAGE,m);syncPins();tick();};

  /* ── 6. Rrëshqitja majtas/djathtas ── */
  var sx=null,sy=0,st0=0;
  document.addEventListener('touchstart',function(e){
    if(e.touches.length!==1||!e.target.closest||!e.target.closest('.day-panel')){sx=null;return;}
    sx=e.touches[0].clientX;sy=e.touches[0].clientY;st0=Date.now();
  },{passive:true});
  document.addEventListener('touchend',function(e){
    if(sx==null)return;var t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;
    if(Math.abs(dx)<55||Math.abs(dx)<Math.abs(dy)*1.5||Date.now()-st0>800)return;
    var i=DAYS.indexOf(String(activeDay))+(dx<0?1:-1);
    if(i>=0&&i<DAYS.length)setActiveDay(parseInt(DAYS[i],10));
  },{passive:true});

  /* ── 7. Zgjedhësi i klasës: kërkim + të fundit ── */
  var panel=document.getElementById('classPanel'),srch=null,recEl=null,noneEl=null;
  function normC(s){return C.norm(s).replace(/[^a-z0-9]/g,'');}
  function renderRecent(){
    if(!recEl)return;
    var r=lsj('orari_klasat_'+PAGE,[]);if(!Array.isArray(r))r=[];
    r=r.filter(function(c){return CLASS_DATA[c];});
    recEl.innerHTML=r.length>1?'<div class="cls-grp">Së fundmi</div><div class="cls-grid">'+r.map(function(c){return '<button type="button" class="cls-item'+(c===currentClass?' active':'')+'" data-cls="'+C.esc(c)+'" onclick="selectClass(this.dataset.cls)">'+C.esc(c)+'</button>';}).join('')+'</div>':'';
  }
  function filterClasses(){
    var q=normC(srch.value),any=false;
    recEl.style.display=q?'none':'';
    $$('.cls-grid',panel).forEach(function(g){
      if(recEl.contains(g))return;
      var vis=0;$$('.cls-item',g).forEach(function(b){var ok=!q||normC(b.dataset.cls).indexOf(q)>=0;b.style.display=ok?'':'none';if(ok)vis++;});
      g.style.display=vis?'':'none';if(g.previousElementSibling&&g.previousElementSibling.classList.contains('cls-grp'))g.previousElementSibling.style.display=vis?'':'none';
      if(vis)any=true;
    });
    noneEl.style.display=any?'none':'block';
  }
  if(panel){
    srch=el('input','cls-search');srch.type='search';srch.placeholder='Kërko klasën, p.sh. 11c';srch.autocomplete='off';srch.setAttribute('aria-label','Kërko klasën');
    recEl=el('div','cls-recent');noneEl=el('div','cls-none');noneEl.textContent='Nuk u gjet asnjë klasë';
    panel.insertBefore(recEl,panel.firstChild);panel.insertBefore(srch,panel.firstChild);panel.appendChild(noneEl);
    srch.addEventListener('input',filterClasses);
    srch.addEventListener('keydown',function(e){if(e.key==='Enter'){var f=$$('.cls-grid .cls-item',panel).filter(function(b){return !recEl.contains(b)&&b.style.display!=='none';})[0];if(f)f.click();}});
    var cb=document.getElementById('classBtn');
    if(cb)cb.addEventListener('click',function(){setTimeout(function(){
      if(!panel.classList.contains('open'))return;
      srch.value='';filterClasses();renderRecent();
      if(window.matchMedia&&matchMedia('(pointer:fine)').matches)srch.focus();
    },0);});
  }

  /* ── 8. Nisja: orari im / klasa e fundit, dita e sotme, pamja e fundit ── */
  /* Butoni "Ndaj": dërgon JPEG-un e orarit përmes menusë së ndarjes së telefonit (WhatsApp, Viber...) */
  function mountShare(){
    var ok=false;try{ok=!!(navigator.share&&navigator.canShare&&navigator.canShare({files:[new File([''],'a.jpg',{type:'image/jpeg'})]}));}catch(e){}
    if(!ok||typeof window.downloadSchedule!=='function')return;
    var orig=window.saveFile;
    window.saveFile=function(blob,name){
      var f=window.__ndaj;
      if(f&&/\.jpg$/i.test(name)){window.__ndaj=null;f(blob,name);return;}
      return orig.apply(this,arguments);
    };
    $$('.sch-header').forEach(function(h,i){
      var type=i===0?'class':'teacher',box=h.querySelector('.dl-actions');if(!box||box.querySelector('.ndaj-btn'))return;
      var b=el('button','ndaj-btn');b.type='button';b.innerHTML='&#128228; Ndaj';
      b.addEventListener('click',function(){
        b.disabled=true;
        window.__ndaj=function(blob,name){
          try{navigator.share({files:[new File([blob],name,{type:'image/jpeg'})],title:'Orari '+currentKey(type)}).catch(function(){});}catch(e){}
        };
        Promise.resolve(window.downloadSchedule(type,'jpg')).catch(function(){}).then(function(){window.__ndaj=null;b.disabled=false;});
      });
      var j=box.querySelector('button:not(.pin-btn):not(.ndaj-btn)');j?j.insertAdjacentElement('afterend',b):box.appendChild(b);
      if(j)j.style.display='none';   /* ku ka "Ndaj", JPEG nuk nevojitet */
    });
  }
  mountCards();mountPins();mountShare();
  (function init(){
    var my=myPref(),cls=lsg('orari_klasa_'+PAGE);
    if(my&&my.type==='class'&&CLASS_DATA[my.key])cls=my.key;
    if(!(cls&&CLASS_DATA[cls]))cls=currentClass;
    var d0=CLASS_DATA[cls];
    activeDay=bestDay({periods:PERIODS,days:DAYS,get:function(d,p){var x=d0[d];return (x&&x[p])||null;}});
    selectClass(cls);
    var mode=lsg('orari_mode_'+PAGE);
    if(my)mode=my.type;
    if(mode==='teacher'&&typeof TEACHER_ENC!=='undefined'&&TEACHER_ENC){
      var name=(my&&my.type==='teacher'&&TEACHER_LIST.indexOf(my.key)>=0)?my.key:recentTeachers()[0];
      if(name){switchMode('teacher');pickTeacher(name);}
    }
  })();
  setInterval(tick,20000);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')tick();});
})();

/* ── Përshtatje me ekranin: nëse faqja nuk hyn në ekranin e telefonit, e ngushton hap pas hapi (nivelet fit-1…fit-4 në CSS) ── */
(function(){
  'use strict';
  var MAXL=5,t=null,lastW=0,lastH=0,root=document.documentElement;
  function mobile(){return window.innerWidth<=640;}
  /* lartësia e dukshme kur shiriti i adresës është i shfaqur (svh), që të mos lëvizë as kur ai shfaqet */
  var probe=document.createElement('div');probe.style.cssText='position:fixed;top:0;left:0;width:0;height:100vh;visibility:hidden;pointer-events:none';
  try{if(window.CSS&&CSS.supports&&CSS.supports('height','100svh'))probe.style.height='100svh';}catch(e){}
  document.documentElement.appendChild(probe);
  function fits(){var H=probe.offsetHeight||window.innerHeight;return document.body.scrollHeight<=H+1;}
  function fit(){
    for(var i=0;i<=MAXL;i++)root.classList.remove('fit-'+i);
    if(!mobile())return;
    for(var l=0;l<=MAXL;l++){
      if(l>0)root.classList.add('fit-'+l);
      if(fits())break;
    }
  }
  function later(){clearTimeout(t);t=setTimeout(fit,120);}
  window.addEventListener('load',function(){lastW=window.innerWidth;lastH=window.innerHeight;fit();setTimeout(fit,600);});
  /* resize: injoro ndryshimet e vogla të lartësisë (shiriti i shfletuesit që fshihet/shfaqet) */
  window.addEventListener('resize',function(){
    var w=window.innerWidth,h=window.innerHeight;
    if(w!==lastW||Math.abs(h-lastH)>150){lastW=w;lastH=h;later();}
  });
  window.addEventListener('orientationchange',function(){setTimeout(function(){lastW=window.innerWidth;lastH=window.innerHeight;fit();},300);});
  /* kur ndryshon klasa, dita ose mësuesi */
  new MutationObserver(later).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','style','hidden']});
  document.addEventListener('click',later,true);
})();
