/* Logjika e përbashkët: ç'ka TANI / ç'vjen MË PAS. Përdoret nga faqja kryesore dhe nga oraret.
   Për prova: shto ?koha=2026-12-08T09:40 te linku për të simuluar një orë tjetër. */
(function(){
  'use strict';
  var DOW=['E Diel','E Hënë','E Martë','E Mërkurë','E Enjte','E Premte','E Shtunë'];
  var MON=['janar','shkurt','mars','prill','maj','qershor','korrik','gusht','shtator','tetor','nëntor','dhjetor'];
  var CATICON={exact:'🔬',lang:'💬',social:'🌐',other:'✨'};
  var ICONS=[
    [/^ed\.? ?fizik|sport/,'⚽'],[/gjuhe shqipe|shqip/,'📝'],[/anglisht|gjermanisht|frengjisht|italisht|spanjisht/,'💬'],
    [/letersi/,'📖'],[/folurit/,'🎤'],[/matematik/,'📐'],[/fizik/,'⚛️'],[/kimi/,'🧪'],[/biolog/,'🧬'],
    [/gjeograf/,'🌍'],[/histori/,'🏛️'],[/filozofi/,'🤔'],[/sociolog/,'👥'],[/psikolog/,'🧠'],[/ekonomi/,'💹'],
    [/qytetari/,'🗳️'],[/^tik\b|informatik|kompjuter/,'💻'],[/turistik|turiz/,'🧭'],[/^art/,'🎨'],[/kompania/,'💼'],[/^ppu/,'📋']
  ];
  function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
  function norm(s){return String(s||'').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');}
  function icon(subj,cat){var n=norm(subj);for(var i=0;i<ICONS.length;i++)if(ICONS[i][0].test(n))return ICONS[i][1];return CATICON[cat]||'📚';}
  function nice(n){return String(n||'').toLowerCase().replace(/(^|[\s-])(\S)/g,function(m,a,b){return a+b.toUpperCase();});}
  function toMin(h){var a=String(h).split(':');return (+a[0])*60+(+a[1]);}
  function nowDate(){
    try{var q=new URLSearchParams(location.search).get('koha');if(q){var d=new Date(q);if(!isNaN(d))return d;}}catch(e){}
    return new Date();
  }
  function dur(m){m=Math.max(1,Math.ceil(m));if(m<60)return m+' min';var h=Math.floor(m/60),r=m%60;return h+' orë'+(r?' '+r+' min':'');}
  function greeting(d){var h=(d||nowDate()).getHours();return h<5?'Natën e mirë':h<11?'Mirëmëngjes':h<18?'Mirëdita':'Mirëmbrëma';}
  function dateText(d){d=d||nowDate();return DOW[d.getDay()].toLowerCase()+', '+d.getDate()+' '+MON[d.getMonth()];}

  /* Pushimet për GJITHË shkollën: fundjava, festat zyrtare, pushimet nga cilesimet.js. Kthen {kind,name} ose null. */
  var FIKSE={'01-01':'Viti i Ri','01-02':'Dita pas Vitit të Ri','03-14':'Dita e Verës','03-22':'Dita e Sulltan Nevruzit',
    '05-01':'Dita Ndërkombëtare e Punëtorëve','09-05':'Dita e Shenjtërimit të Shenjtë Nënë Terezës','11-22':'Dita e Alfabetit',
    '11-28':'Dita e Pavarësisë','11-29':'Dita e Çlirimit','12-08':'Dita Kombëtare e Rinisë','12-25':'Krishtlindjet'};
  function p2(n){return (n<10?'0':'')+n;}
  function dkey(d){return d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate());}
  function addDays(d,n){return new Date(d.getFullYear(),d.getMonth(),d.getDate()+n);}
  function dayOff(d){
    var CF=window.ORARI_CILESIMET||{},k=dkey(d),f=(CF.festa||{})[k]||FIKSE[k.slice(5)];
    if(f)return {kind:'festa',name:f};
    var P=CF.pushime||[];
    for(var i=0;i<P.length;i++)if(P[i].nga&&k>=P[i].nga&&k<=(P[i].deri||P[i].nga))return {kind:'pushim',name:P[i].titulli||'Pushim'};
    var w=d.getDay();
    if(w===0||w===6)return {kind:'fundjave',name:w===6?'E shtunë':'E diel'};
    return null;
  }
  function same(a,b){return !!(a&&b&&a.s===b.s&&a.c===b.c&&(a.t||a.cl)===(b.t||b.cl));}
  function infoOf(e){return e?(e.t?nice(e.t):(e.cl?'Klasa '+e.cl:'')):'';}

  /* o = {periods:[{p,start,end}], days:['1',..], get:function(dita,ora){return {s,t|cl,c}|null}} */
  function lessonsOf(o,d){var out=[];for(var i=0;i<o.periods.length;i++)if(o.get(d,o.periods[i].p))out.push(i);return out;}
  function mk(o,d,i,rel){var P=o.periods[i];return {e:o.get(d,P.p),i:i,p:P.p,start:P.start,end:P.end,dow:d,rel:rel||''};}
  function block(o,d,i){
    var e=o.get(d,o.periods[i].p),a=i,b=i,n=o.periods.length;
    while(a>0&&same(o.get(d,o.periods[a-1].p),e))a--;
    while(b<n-1&&same(o.get(d,o.periods[b+1].p),e))b++;
    return [a,b];
  }
  function after(L,i,incl){for(var k=0;k<L.length;k++)if(incl?L[k]>=i:L[k]>i)return L[k];return null;}

  function state(o,now){
    now=now||nowDate();
    var d=now.getDay(),m=now.getHours()*60+now.getMinutes()+now.getSeconds()/60,P=o.periods;
    var st={dow:d,kind:'off'},off=dayOff(now);
    var school=!off&&o.days.indexOf(String(d))>=0,L=school?lessonsOf(o,d):[],i,nx;
    if(off)st.kind='holiday',st.off=off;
    if(L.length){
      var fs=toMin(P[L[0]].start),le=toMin(P[L[L.length-1]].end),ci=-1;
      for(i=0;i<P.length;i++)if(m>=toMin(P[i].start)&&m<toMin(P[i].end)){ci=i;break;}
      if(m<fs){st.kind='before';st.left=fs-m;st.cur=mk(o,d,L[0]);return st;}
      if(m<le){
        if(ci>=0){
          if(o.get(d,P[ci].p)){
            var r=block(o,d,ci);st.kind='live';st.cur=mk(o,d,ci);st.cur.p1=P[r[0]].p;st.cur.p2=P[r[1]].p;
            st.left=toMin(P[ci].end)-m;st.pct=(m-toMin(P[ci].start))/(toMin(P[ci].end)-toMin(P[ci].start));
            nx=after(L,r[1]);if(nx!=null)st.next=mk(o,d,nx);return st;
          }
          st.kind='free';st.cur={i:ci,p:P[ci].p,start:P[ci].start,end:P[ci].end};st.left=toMin(P[ci].end)-m;
          nx=after(L,ci);if(nx!=null)st.next=mk(o,d,nx);return st;
        }
        var ni=-1;for(i=0;i<P.length;i++)if(toMin(P[i].start)>m){ni=i;break;}
        st.kind='break';st.left=ni>=0?toMin(P[ni].start)-m:0;
        nx=after(L,ni,true);if(nx!=null)st.next=mk(o,d,nx);return st;
      }
      st.kind='done';
    }
    for(var k=1;k<=60;k++){
      var dd=(d+k)%7;
      if(dayOff(addDays(now,k)))continue;
      if(o.days.indexOf(String(dd))>=0){var l2=lessonsOf(o,dd);if(l2.length){st.next=mk(o,dd,l2[0],k===1?'Nesër':(k<7?DOW[dd]:DOW[dd]+' '+addDays(now,k).getDate()+' '+MON[addDays(now,k).getMonth()]));break;}}
    }
    return st;
  }

  function accent(e){var c=e&&e.c;return 'var(--'+(c==='exact'||c==='lang'||c==='social'||c==='other'?c:'gold')+')';}
  function lessonLine(c){var e=c.e;return '<span class="nc-ic" aria-hidden="true">'+icon(e.s,e.c)+'</span><span class="nc-tx"><span class="nc-subj">'+esc(e.s)+'</span><span class="nc-info">'+esc(infoOf(e))+'</span></span>';}

  function html(st){
    var k=st.kind,c=st.cur,e=c&&c.e,pill,left='',main='',bar='',nx='';
    if(k==='live'){
      pill='Tani · Ora '+(c.p1===c.p2?c.p1:c.p1+'–'+c.p2);left='edhe '+dur(st.left);
      main=lessonLine(c);bar='<div class="nc-bar" aria-hidden="true"><i style="width:'+Math.round(Math.min(1,Math.max(0,st.pct))*100)+'%"></i></div>';
    }else if(k==='before'){
      pill='Ora e parë · '+c.start;left='edhe '+dur(st.left);main=lessonLine(c);
    }else if(k==='break'){
      pill='Pushim';left='edhe '+dur(st.left);
      main='<span class="nc-ic" aria-hidden="true">☕</span><span class="nc-tx"><span class="nc-subj">Pushim</span>'+(st.next?'<span class="nc-info">Ora tjetër fillon në '+esc(st.next.start)+'</span>':'')+'</span>';
    }else if(k==='free'){
      pill='Orë e lirë · Ora '+c.p;left='edhe '+dur(st.left);
      main='<span class="nc-ic" aria-hidden="true">🎉</span><span class="nc-tx"><span class="nc-subj">Orë e lirë</span><span class="nc-info">Kohë për ty</span></span>';
    }else if(k==='done'){
      pill='Mësimi mbaroi';
      main='<span class="nc-ic" aria-hidden="true">✅</span><span class="nc-tx"><span class="nc-subj">Mirupafshim sot!</span><span class="nc-info">Mësimi ka mbaruar për sot</span></span>';
    }else if(k==='holiday'){
      var of=st.off,wk=of.kind==='fundjave';
      pill='Sot pa mësim';
      main='<span class="nc-ic" aria-hidden="true">'+(wk?'🌿':'🎉')+'</span><span class="nc-tx"><span class="nc-subj">'+(wk?'Pushim fundjave':'Sot është pushim')+'</span><span class="nc-info">'+(wk?'Nuk zhvillohet mësim':esc(of.name))+'</span></span>';
    }else{
      pill='Sot pa mësim';
      main='<span class="nc-ic" aria-hidden="true">🌿</span><span class="nc-tx"><span class="nc-subj">Ditë pa mësim</span><span class="nc-info">Shijoje pushimin</span></span>';
    }
    if(st.next&&k!=='before'){
      var n=st.next,ne=n.e;
      nx='<div class="nc-next"><b>'+(n.rel?esc(n.rel):'Më pas')+'</b><span class="nc-nt">'+esc(n.start)+'</span><span class="nc-ns"><span aria-hidden="true">'+icon(ne.s,ne.c)+'</span> '+esc(ne.s)+'</span><span class="nc-ni">'+esc(infoOf(ne))+'</span></div>';
    }else if(k==='live'&&!st.next){
      nx='<div class="nc-next"><b>Kjo është ora e fundit</b><span class="nc-nt">mbaron në '+esc(c.end)+'</span></div>';
    }
    return '<div class="nc nc-'+k+'" style="--ac:'+accent(k==='live'||k==='before'?e:null)+'"><div class="nc-top"><span class="nc-pill"><i class="nc-dot"></i>'+esc(pill)+'</span><span class="nc-left">'+esc(left)+'</span></div><div class="nc-main">'+main+'</div>'+bar+nx+'</div>';
  }

  window.OrariCore={state:state,html:html,icon:icon,nice:nice,dayOff:dayOff,addDays:addDays,dkey:dkey,esc:esc,norm:norm,toMin:toMin,nowDate:nowDate,greeting:greeting,dateText:dateText,DOW:DOW,MON:MON};
})();
