/* FoxSpeak — data-extra.js: полезные данные и логика из старого Foxspeak (Downloads/OldFox).
   SUGGEST — настоящая Google-форма «предложить перевод» (в новом проекте была заглушка).
   ALPHA_IPA / DIG_IPA — алфавит и диграфы с IPA-транскрипцией и примерами.
   PR2 / CO2 / cf2 — конструктор с модальными (can / want to / need to / going to) и правильной грамматикой.
   syl — деление слова на слоги для ритм-караоке; IDIOMS — 47 идиом из шпаргалки SH[27]. */
'use strict';
const SUGGEST={
 form:'https://docs.google.com/forms/d/e/1FAIpQLScJz3Vaj9oF4bVEVk8V6kWBa33b3chLFjCPrFuzCsgphCSnhA/viewform',
 entry:{id:'entry.559079827',lang:'entry.805235011',en:'entry.1865426698',cur:'entry.131562226',own:'entry.921468941'}
};
function suggestUrl(d){
 if(!SUGGEST.form)return '';
 var q=['usp=pp_url'];
 Object.keys(SUGGEST.entry).forEach(function(k){
  if(SUGGEST.entry[k]&&d[k]!=null)q.push(SUGGEST.entry[k]+'='+encodeURIComponent(d[k]));
 });
 return SUGGEST.form+(SUGGEST.form.indexOf('?')<0?'?':'&')+q.join('&');
}
const ALPHA_IPA="A [æ] Apple,B [b] Boy,C [k] Cat,D [d] Dog,E [e] Egg,F [f] Fox,G [g] Girl,H [h] Hat,I [ɪ] Ink,J [dʒ] Jam,K [k] King,L [l] Lion,M [m] Moon,N [n] Nose,O [ɒ] Orange,P [p] Pen,Q [kw] Queen,R [r] Red,S [s] Sun,T [t] Tea,U [ʌ] Up,V [v] Van,W [w] Water,X [ks] Box,Y [j] Yes,Z [z] Zoo".split(',');
const DIG_IPA=[["th","[θ]","think"],["sh","[ʃ]","ship"],["ch","[tʃ]","chair"],["ph","[f]","phone"],["oo","[uː]","moon"],["ee","[iː]","tree"]];
const PR2=['I','You','We','They','He','She'];
const CO2=['can','want to','need to','going to'];
function cf2(p,c){
 var t3=(p==='He'||p==='She');
 if(c==='want to'||c==='need to')return p+' '+c.replace(/^(\w+)/,function(m){return t3?m+'s':m});
 if(c==='going to'){
  var be={I:"I'm",You:"You're",We:"We're",They:"They're",He:"He's",She:"She's"}[p];
  return be+' going to';
 }
 return p+' '+c;
}
function syl(w){return w.match(/[^aeiouy]*[aeiouy]+(?:[^aeiouy]+$)?|[^aeiouy]+$/gi)||[w];}
var IDIOMS=(function(){
 var s=(typeof SH!=='undefined'&&SH[26])?SH[26]:'';
 var parts=s.split('~');
 if(parts.length<2)return [];
 return parts[1].split(';').map(function(x){
  var kv=x.split('|');
  return {ru:kv[0],en:kv[1]};
 }).filter(function(x){return x.en});
})();
window.SUGGEST=SUGGEST;window.suggestUrl=suggestUrl;
window.ALPHA_IPA=ALPHA_IPA;window.DIG_IPA=DIG_IPA;
window.PR2=PR2;window.CO2=CO2;window.cf2=cf2;
window.syl=syl;window.IDIOMS=IDIOMS;