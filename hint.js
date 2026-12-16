/* FoxSpeak — hint.js: «Забыл слово». Слово на родном языке → английский вариант из локальной базы (без сети). */
'use strict';
const FoxHint=(()=>{
 const norm=s=>String(s).toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9әіңғүұқөһҙҡғәөүҫӣӯҳқҷ' -]/g,' ').replace(/\s+/g,' ').trim();
 /* Грубый корень: отрезаем окончание, чтобы «билета» находило «билет». */
 const stem=w=>w.length>=10?w.slice(0,-4):w.length>=8?w.slice(0,-3):w.length===7?w.slice(0,-2):w.length>=5?w.slice(0,-1):w;
 const trOf=p=>(S.myTr&&S.myTr[p.id+'|'+S.lang])||p[S.lang]||p.ru||'';
 function matches(text,stems){
  var toks=norm(text).split(' ');
  return stems.every(function(s){return toks.some(function(w){return w.indexOf(s)===0})});
 }
 /* find: до n вариантов [{en,tr}], короткие переводы выше. */
 function find(q,n){
  n=n||4;
  var words=norm(q).split(' ').filter(function(w){return w.length>1});
  if(!words.length)return [];
  var st=words.map(stem),out=[],seen={};
  function put(en,tr,score){var k=en.toLowerCase();if(seen[k])return;seen[k]=1;out.push({en:en,tr:tr,s:score})}
  var v=(typeof S!=='undefined'&&S.vocab)||{};
  Object.keys(v).forEach(function(k){var w=v[k];if(w&&w.en&&w.tr&&matches(w.tr,st))put(w.en,w.tr,0)});
  if(typeof PHRASES!=='undefined'){
   for(var i=0;i<PHRASES.length;i++){
    var p=PHRASES[i],tr=trOf(p);
    if(!tr)continue;
    if(matches(tr,st)||(p.ru&&p.ru!==tr&&matches(p.ru,st))){
     var en=p.e.join(' '),len=en.split(' ').length;
     put(en,tr,len*10+Math.min(tr.length,80)/10);
    }
   }
  }
  out.sort(function(a,b){return a.s-b.s});
  return out.slice(0,n);
 }
 function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
 /* mount: кнопка «Забыл слово» внутри host; раскрывает поле и результаты. */
 function mount(host){
  if(!host||host.querySelector('.hfbox'))return;
  var box=document.createElement('div');
  box.className='hfbox';
  box.innerHTML='<button class="sgt-s hfbtn" type="button">'+t('hfg')+'</button>'
   +'<div class="hfpanel" hidden><input class="hfin" type="text" autocomplete="off" placeholder="'+esc(t('hfp'))+'" aria-label="'+esc(t('hfp'))+'">'
   +'<div class="hfres" aria-live="polite"></div></div>';
  host.appendChild(box);
  var btn=box.querySelector('.hfbtn'),pan=box.querySelector('.hfpanel'),inp=box.querySelector('.hfin'),res=box.querySelector('.hfres');
  function run(){
   var r=find(inp.value,4);
   if(!inp.value.trim()){res.innerHTML='';return}
   res.innerHTML=r.length?r.map(function(x,i){
    return '<button class="pill hfpick" data-i="'+i+'" type="button" style="width:100%;margin:4px 0;text-align:left">'+esc(x.en)+' <span class="mut">· '+esc(x.tr)+'</span></button>';
   }).join(''):'<div class="mut">'+t('hfn')+'</div>';
   res.querySelectorAll('.hfpick').forEach(function(b){
    b.onclick=function(){var x=r[+b.getAttribute('data-i')];if(typeof say==='function')say(x.en,'en-US')};
   });
  }
  btn.onclick=function(){pan.hidden=!pan.hidden;if(!pan.hidden)inp.focus()};
  inp.oninput=run;
  inp.onkeydown=function(e){if(e.key==='Enter')run()};
 }
 return{find:find,mount:mount};
})();
window.FoxHint=FoxHint;
