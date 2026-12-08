/* Tema e çelët / e errët. Ngarkohet në <head> që faqja të mos "dridhet" gjatë hapjes.
   Pa zgjedhje të ruajtur ndjek cilësimin e telefonit; butoni ☀️/🌙 e ndryshon dhe e mban mend. */
(function(){
  var KEY='orari_tema',root=document.documentElement;
  var mem=null;
  function stored(){var v=null;try{v=localStorage.getItem(KEY);}catch(e){}return v||mem;}
  function sysLight(){return !!(window.matchMedia&&matchMedia('(prefers-color-scheme: light)').matches);}
  function current(){var s=stored();return (s==='light'||s==='dark')?s:(sysLight()?'light':'dark');}
  var SUN='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M18.7 5.3L17 7M7 17l-1.7 1.7"/></svg>';
  var MOON='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7z"/></svg>';
  function apply(){
    var t=current();root.setAttribute('data-theme',t);
    var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='light'?'#f4f1ea':'#0c0e14');
    var bs=document.querySelectorAll('.tema-btn');
    for(var i=0;i<bs.length;i++){bs[i].innerHTML=t==='light'?MOON:SUN;bs[i].setAttribute('aria-label',t==='light'?'Kalo te tema e errët':'Kalo te tema e çelët');bs[i].title=bs[i].getAttribute('aria-label');}
  }
  apply();
  document.addEventListener('DOMContentLoaded',apply);
  try{var mq=matchMedia('(prefers-color-scheme: light)');(mq.addEventListener?mq.addEventListener.bind(mq,'change'):mq.addListener.bind(mq))(function(){if(!stored())apply();});}catch(e){}
  window.ORARI_TEMA={
    button:function(){
      var b=document.createElement('button');b.type='button';b.className='tema-btn';
      b.addEventListener('click',function(){mem=current()==='light'?'dark':'light';try{localStorage.setItem(KEY,mem);}catch(e){}apply();});
      b.innerHTML=current()==='light'?MOON:SUN;apply();return b;
    }
  };
})();
