// Quick Joust: independent local game, no entry fees, upkeep.
import {newCareer,rival,careerBout,matchOdds} from './engine.mjs?timing=1';
export const rivals=[
 ['Sir Aldric','The Reckless',40,'#315e8e'],['Lady Isolde','The Silver Lance',46,'#b4bcc9'],['Sir Rowan','The Green Knight',52,'#526d42'],['Sir Gareth','The Bull',58,'#b58c41'],['Lady Eleanor','The Swift',64,'#7d5689'],['Sir Lucan','The Iron Wolf',70,'#696d70'],['Sir Tristan','The Storm',76,'#3d7b82'],['Sir Mordred','The Crownless King',82,'#a88738']
];
export const gear={lance:{name:'Lance',prices:[40,85,150],names:['Ash','Steel-tipped','Tournament','Royal']},armor:{name:'Armor',prices:[40,85,150],names:['Iron','Tempered','Black steel','Gilded plate']},horse:{name:'Horse',prices:[40,85,150],names:['Courser','Charger','Destrier','Royal destrier']}};
export function fresh(){return {version:1,gold:0,wins:0,losses:0,streak:0,best:0,rank:0,crowns:0,gear:{lance:0,armor:0,horse:0},recent:[]}}
export function restore(raw){const d=fresh();if(!raw||raw.version!==1)return d;for(const k of ['gold','wins','losses','streak','best','rank','crowns'])if(Number.isSafeInteger(raw[k])&&raw[k]>=0)d[k]=Math.min(raw[k],1000000000);d.rank=Math.min(d.rank,rivals.length-1);for(const k of Object.keys(gear))if(Number.isInteger(raw.gear?.[k]))d.gear[k]=Math.max(0,Math.min(3,raw.gear[k]));d.recent=Array.isArray(raw.recent)?raw.recent.filter(r=>r&&typeof r.name==='string'&&['win','loss'].includes(r.result)).slice(0,5):[];return d}
export function opponent(s){const [name,title,level,color]=rivals[s.rank];return {name,title,level,color}}
export function fighters(s){const p=newCareer(),o=opponent(s),q=rival(o.name,o.level+Math.min(12,s.crowns*3));p.skill=45+Math.min(18,s.wins*1.2);p.horsemanship=45+s.gear.horse*9;p.horse.speed=45+s.gear.horse*12;p.horse.training=45+s.gear.horse*10;p.horse.courage=45+s.gear.horse*7;p.armor.quality=45+s.gear.armor*16;p.lance.quality=45+s.gear.lance*16;p.strength=45+s.gear.lance*5;return [p,q]}
export function odds(s){const [p,q]=fighters(s);return matchOdds(p,q)}
export function upgrade(s,key){const g=gear[key];if(!g)return false;const n=s.gear[key],price=g.prices[n];if(price===undefined||s.gold<price)return false;s.gold-=price;s.gear[key]++;return true}
export function gradeStrike(x){
 if(x>=40&&x<=60)return {label:'Perfect',points:2,bonus:12};
 if(x>=29&&x<=71)return {label:'Good',points:1,bonus:4};
 if(x>=15&&x<=85)return {label:'Glancing',points:1,bonus:-20};
 return {label:'Miss',points:0,bonus:0};
}
export function playMatch(s,rng=Math.random){
 const match=playPasses(s,rng);
 let step=match.next();
 while(!step.done)step=match.next();
 return step.value;
}
export function* playPasses(s,rng=Math.random){
 const [p,q]=fighters(s),o=opponent(s),passes=[];let scores=[0,0],win;
 for(let i=0;i<3;i++){
  const timing=yield {number:i+1,previous:passes.at(-1)};
  const r=careerBout(p,q,rng,timing);if(!r)break;passes.push(r);scores[0]+=r.player.points;scores[1]+=r.enemy.points;
  if(r.fallen!==r.opponentFallen){win=r.opponentFallen;break}
  if(r.fallen&&r.opponentFallen)break;
 }
 // Resolve a tied match using the same ability-weighted odds, not a guaranteed player win.
 if(win===undefined)win=scores[0]===scores[1]?rng()<matchOdds(p,q):scores[0]>scores[1];
 const crown=win&&s.rank===rivals.length-1,reward=win?24+s.rank*5+(crown?100:0):10;
 s.gold+=reward;if(win){s.wins++;s.streak++;s.best=Math.max(s.best,s.streak);if(crown){s.crowns++;s.rank=0}else s.rank++}else{s.losses++;s.streak=0}
 const result={name:o.name,result:win?'win':'loss',reward,crown,scores,passes,color:o.color};s.recent.unshift({name:o.name,result:result.result,reward,crown});s.recent=s.recent.slice(0,5);return result
}
