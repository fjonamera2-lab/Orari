/* ORARI · faqja kryesore: përshëndetje, butoni i temës dhe karta "Orari im" me Tani / Më pas. */
(function(){
  'use strict';
  var C=window.OrariCore,CF=window.ORARI_CILESIMET||{};
  if(!C)return;
  function lsj(k){try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}}
  function $(s){return document.querySelector(s);}

  var hdr=$('.hdr');
  if(hdr&&window.ORARI_TEMA)hdr.appendChild(ORARI_TEMA.button());
  if(CF.mbyllur)return;

  var greet=document.getElementById('greet');
  function setGreet(){var n=C.nowDate();if(greet)greet.textContent=C.greeting(n)+'! Sot është '+C.dateText(n)+'.';}
  setGreet();

  /* "Orari im": vetëm shkurtore për orarin e zgjedhur (pa "Tani / Më pas" dhe pa njoftime për klasën/mësuesin) */
  var host=document.getElementById('mine'),snap=lsj('orari_snap'),lastHtml='';
  /* shfaqet vetëm nëse ka orar të zgjedhur (orari_im); mbetjet e vjetra pa zgjedhje fshihen */
  var pref=lsj('orari_im');
  if(!pref||!snap||pref.page!==snap.page||pref.type!==snap.type||pref.key!==snap.key){snap=null;try{localStorage.removeItem('orari_snap');}catch(e){}}
  function valid(s){return s&&s.key&&(s.page==='dita'||s.page==='kp');}
  function render(){
    if(!host)return;
    if(!valid(snap)){host.innerHTML='';return;}
    var isT=snap.type==='teacher',parts=String(snap.key).trim().split(/\s+/);
    var badge=isT?(parts[0][0]+(parts[1]?parts[1][0]:'')).toUpperCase():snap.key.replace(/\(KP\)/i,'');
    var sub=(isT?'Mësuesi/ja · '+C.nice(snap.key):'Klasa '+snap.key)+' · '+(snap.page==='kp'?'Kohë e pjesshme':'Orari i ditës');
    var out='<a class="mine mine-slim" href="'+(snap.page==='kp'?'orari_kp.html':'orari_dita.html')+'">'
      +'<div class="mine-hd"><div class="mine-badge">'+C.esc(badge)+'</div><div class="mine-t">Orari im<small>'+C.esc(sub)+'</small></div><div class="mine-go">Hap &rarr;</div></div></a>';
    if(out!==lastHtml){host.innerHTML=out;lastHtml=out;}
  }
  render();

  setInterval(setGreet,30000);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible'){setGreet();}});
})();
