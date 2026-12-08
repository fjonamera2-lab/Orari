/* ORARI · njoftimet për GJITHË shkollën në faqen kryesore: fundjavë, festa zyrtare, pushime, mesazhe të lira.
   Nuk del asgjë për klasa ose mësues të veçantë. Për prova: ?koha=2026-12-24T09:00 */
(function(){
  'use strict';
  var C=window.OrariCore,CF=window.ORARI_CILESIMET||{};
  var host=document.getElementById('shkolla');
  if(!C||!host||CF.mbyllur)return;

  var key=C.dkey,addDays=C.addDays,dayInfo=C.dayOff;
  function item(cls,ic,t,sm){return '<div class="sh '+cls+'"><div class="sh-ic" aria-hidden="true">'+ic+'</div><div class="sh-tx">'+C.esc(t)+(sm?'<small>'+C.esc(sm)+'</small>':'')+'</div></div>';}

  function render(){
    var now=C.nowDate(),out=[],t=dayInfo(now),tm=addDays(now,1),n=dayInfo(tm),w=now.getDay();

    /* SOT */
    if(t){
      if(t.kind==='fundjave')out.push(item('wk','🌿','Sot është pushim për fundjavë','Nuk zhvillohet mësim.'));
      else if(t.kind==='festa')out.push(item('','🎉','Sot është pushim: '+t.name,'Festë zyrtare, nuk zhvillohet mësim.'));
      else out.push(item('','🏖️','Sot është pushim: '+t.name,'Nuk zhvillohet mësim.'));
    }
    /* NESËR (fundjava e radhës nuk shfaqet si lajm, vetëm festat dhe pushimet) */
    if(n&&n.kind!=='fundjave'&&!(t&&t.kind===n.kind&&t.name===n.name&&n.kind==='pushim')){
      if(n.kind==='festa')out.push(item('','📅','Nesër është pushim: '+n.name,'Festë zyrtare, nuk zhvillohet mësim.'));
      else out.push(item('','📅','Nesër është pushim: '+n.name,''));
    }
    /* Fundjavë: nëse e hëna është festë/pushim, thuaje */
    if(w===6||w===0){
      var mon=addDays(now,w===6?2:1),m=dayInfo(mon);
      if(m&&m.kind!=='fundjave'&&!(n&&n.kind!=='fundjave'&&w===0))out.push(item('','📅','E hëna është pushim: '+m.name,''));
    }
    /* Mesazhe të lira nga cilesimet.js */
    var k=key(now),L=CF.njoftime||[];
    for(var i=0;i<L.length;i++){
      var x=L[i];if(!x||!x.tekst)continue;
      if((!x.nga||k>=x.nga)&&(!x.deri||k<=x.deri))out.push(item('info','📢',x.tekst,''));
    }
    var html=out.join('');
    if(host.innerHTML!==html)host.innerHTML=html;
  }
  render();
  setInterval(render,60000);
  document.addEventListener('visibilitychange',function(){if(document.visibilityState==='visible')render();});
})();
