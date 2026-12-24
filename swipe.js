/* FoxSpeak — swipe.js: свайп по строке списка. Вправо — быстрое действие, влево — открыть кнопки под карточкой.
   Разметка: .sw > .sw-go (подсказка вправо) + .sw-tray (кнопки [data-va]) + .sw-card. Вертикальный скролл не перехватывается. */
'use strict';
const FoxSwipe=(()=>{
 const LOCK=10,GO=96,SNAP=56;
 let openRow=null;
 function set(row,x){
  row.querySelector('.sw-card').style.transform=x?'translateX('+x+'px)':'';
  row.classList.toggle('to-r',x>0);
  row.classList.toggle('to-l',x<0);
  row.classList.toggle('armed',x>=GO&&!!row.getAttribute('data-go'));
 }
 function close(){
  if(openRow){set(openRow,0);openRow.classList.remove('open');openRow=null}
 }
 function bind(row,onGo){
  const card=row.querySelector('.sw-card'),tray=row.querySelector('.sw-tray');
  let id=null,x0=0,y0=0,from=0,x=0,drag=false,moved=false;
  card.addEventListener('pointerdown',e=>{
   if(id!==null||e.button>0||e.target.closest('button'))return;
   if(openRow&&openRow!==row)close();
   id=e.pointerId;x0=e.clientX;y0=e.clientY;drag=moved=false;
   from=x=openRow===row?-tray.offsetWidth:0;
  });
  card.addEventListener('pointermove',e=>{
   if(e.pointerId!==id)return;
   const dx=e.clientX-x0,dy=e.clientY-y0;
   if(!drag){
    if(Math.abs(dy)>LOCK&&Math.abs(dy)>=Math.abs(dx)){id=null;return}
    if(Math.abs(dx)<=LOCK)return;
    drag=moved=true;row.classList.add('drag');
    try{card.setPointerCapture(id)}catch(err){}
   }
   const max=row.getAttribute('data-go')?row.offsetWidth*.6:0;
   x=Math.max(-tray.offsetWidth,Math.min(max,from+dx));
   set(row,x);
  });
  function end(e){
   if(e.pointerId!==id)return;
   id=null;
   if(!drag)return;
   drag=false;row.classList.remove('drag');
   const ok=e.type==='pointerup';
   if(ok&&x>=GO&&row.getAttribute('data-go')){openRow=null;set(row,row.offsetWidth);onGo();return}
   if(ok&&x<=-SNAP){openRow=row;row.classList.add('open');set(row,-tray.offsetWidth)}
   else{if(openRow===row)openRow=null;row.classList.remove('open');set(row,0)}
  }
  card.addEventListener('pointerup',end);
  card.addEventListener('pointercancel',end);
  /* Клик после жеста не открывает карточку; тап по сдвинутой карточке только закрывает её. */
  card.addEventListener('click',e=>{
   if(e.target.closest('button'))return;
   if(moved||openRow===row){e.stopPropagation();if(!moved)close();moved=false}
  });
 }
 return{bind:bind,close:close};
})();
window.FoxSwipe=FoxSwipe;
