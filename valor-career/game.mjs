import * as e from './engine.mjs';
import {artCinema as cinema} from './art-cinema.mjs';
const $=id=>document.getElementById(id), key='valor-career-v2';
let k;try{k=e.restore(JSON.parse(localStorage.getItem(key)))}catch{k=e.newCareer()}
let busy=false, saveOK=true, message='Prepare your champion. Enter a tournament when ready.';
const view=cinema(document.querySelector('canvas'),$('shot'));
const colorMap={Crimson:'#8f2b32',Azure:'#315e8e',Gold:'#cba24e',Silver:'#a9adb3',Green:'#4f7650'};
function save(){try{localStorage.setItem(key,JSON.stringify(k));saveOK=true}catch{saveOK=false}}
function action(fn,yes='Completed.',no='Unavailable: check gold, health or tournament status.'){if(busy)return;const r=fn();message=r===false||r==null?no:yes;save();render()}
function button(parent,label,fn,disabled=false){const b=document.createElement('button');b.textContent=label;b.disabled=busy||disabled;b.onclick=fn;parent.append(b);return b}
function meter(parent,label,val,bad=false){const d=document.createElement('div');d.className='meter'+(bad?' bad':'');const a=document.createElement('span');a.textContent=label;const v=document.createElement('span');v.textContent=Math.round(val)+'%';const i=document.createElement('i'),b=document.createElement('b');b.style.width=e.clamp(val)+'%';i.append(b);d.append(a,v,i);parent.append(d)}
function render(){
 const o=k.event?.opponent||e.opponent(k), reg=e.regions[k.location];
 $('stats').replaceChildren();for(const [name,val] of [['Gold',k.gold],['Day',k.day],['Prestige',k.reputation],['Lances',k.lances]]){const d=document.createElement('div');d.className='stat';const v=document.createElement('strong'),n=document.createElement('small');v.textContent=val;n.textContent=name;d.append(v,n);$('stats').append(d)}
 $('region').textContent=reg.name+' • '+(k.event?'Round '+(k.event.round+1)+' of 3 · Pass '+(k.event.pass+1):'Entry '+reg.fee+' gold · Prize '+reg.prize);
 $('playerdetail').textContent='Readiness '+Math.round(e.readiness(k))+'%';$('opponent').textContent=o.name;$('opponentdetail').textContent=o.horse.name||'Tournament charger';
 if(k.event)$('opponentdetail').textContent+=' · '+k.event.score.join('–');
 $('status').textContent=message+(saveOK?'':' · Saving unavailable');$('joust').textContent=busy?'The charge…':k.event?'JOUST':'ENTER TOURNAMENT';$('joust').disabled=busy||!e.available(k)||(!k.event&&k.gold<reg.fee);$('withdraw').disabled=busy||!k.event;
 for(const id of ['knight','training','horse','stable','armor','shop','history'])$(id).replaceChildren();
 for(const [label,val,bad] of [['Lance mastery',k.skill],['Strength',k.strength],['Horsemanship',k.horsemanship],['Fitness',k.fitness],['Fatigue',k.fatigue,true],['Injury',k.injury,true]])meter($('knight'),label,val,bad);
 const lock=!!k.event||k.retired;
 for(const [label,type] of [['Lance drill','skill'],['Strength','strength'],['Riding','horsemanship'],['Conditioning','fitness']])button($('training'),label,()=>action(()=>e.train(k,type),'Training day completed.'),lock);
 button($('training'),'Rest day',()=>action(()=>e.rest(k,1),'Rested one day.'),lock);
 button($('training'),'Work +8 gold',()=>action(()=>e.recoveryWork(k),'Earned 8 gold; one day passed.'),lock);
 for(const [label,val,bad] of [['Horse health',k.horse.health],['Training',k.horse.training],['Courage',k.horse.courage],['Feed',k.horse.feed],['Horse fatigue',k.horse.fatigue,true],['Squire skill',k.squire?.skill||0]])meter($('horse'),label,val,bad);
 for(const item of ['feed','horseTraining','vet','horse','barding','squireTraining']){const [cost,label]=e.shop[item];button($('stable'),label+' · '+cost,()=>action(()=>e.purchase(k,item),label+' complete.'),lock||k.gold<cost)}
 button($('stable'),k.squire?'Squire hired':'Hire squire · 30',()=>action(()=>e.hireSquire(k),'Squire hired.'),lock||!!k.squire||k.gold<30);
 for(const z of e.zones){meter($('armor'),z,k.plates[z]);button($('armor'),'Repair '+z,()=>action(()=>e.repairZone(k,z),'Armor repaired.'),lock||k.plates[z]>=100)}
 for(const item of ['lance','armorUpgrade','lanceUpgrade','physician','rehab']){const [cost,label]=e.shop[item];button($('shop'),label+' · '+cost,()=>action(()=>e.purchase(k,item),label+' complete.'),lock||k.gold<cost)}
 for(const color of Object.keys(colorMap))button($('shop'),color+' · 10',()=>action(()=>e.purchase(k,'heraldry',color),'Heraldry updated.'),lock||k.gold<10||k.colors===color);
 $('location').textContent='Camp: '+reg.name+' · '+(k.squire?'Squire wages: '+k.squire.wage+' per week':'No squire hired.');
 const prev=$('travel').value;$('travel').replaceChildren();e.regions.forEach((x,i)=>{const opt=new Option(x.name+' · '+x.mile+' mi',i);$('travel').add(opt)});$('travel').value=prev||String(k.location);$('travel').disabled=busy||lock;$('travelgo').disabled=busy||lock;travelCost();
 for(const h of k.history.slice(-6).reverse()){const p=document.createElement('p');p.textContent=h.opponent+': '+(h.winner===0?'Won pass':h.winner===1?'Lost pass':'Tied pass')+' · '+h.zone+' damage '+h.damage;$('history').append(p)}
}
function travelCost(){const dest=e.regions[Number($('travel').value)]||e.regions[k.location],d=Math.ceil(Math.abs(dest.mile-e.regions[k.location].mile)/40);$('travelcost').textContent=d+' travel days · '+d*5+' gold · fatigue increases.'}
$('travel').onchange=travelCost;$('travelgo').onclick=()=>action(()=>e.travelTo(k,Number($('travel').value)),'Arrived at destination.');$('withdraw').onclick=()=>action(()=>e.withdraw(k),'Withdrew from tournament.');
$('joust').onclick=async()=>{if(busy)return;if(!k.event){action(()=>e.enter(k),'Tournament entered. Press Joust to begin.');return}const o=structuredClone(k.event.opponent),r=e.compete(k);if(!r){message='Unable to compete. Withdraw and recover.';render();return}busy=true;message='Both riders are charging.';save();render();let animationFailed=false;try{await view.play(r,colorMap[k.colors],colorMap[o.colors])}catch{animationFailed=true}finally{busy=false;message=(animationFailed?'Animation unavailable; result saved. ':'')+(r.fallen&&r.opponentFallen?'Both riders were unhorsed. ':r.fallen?'You were unhorsed. ':r.opponentFallen?'Opponent unhorsed. ':'Both riders remained mounted. ')+r.outcome+' · '+r.player.points+'–'+r.enemy.points+' points · '+r.zone+' damage '+r.damage+(r.purse?' · Earned '+r.purse+' gold':'');save();render()}};
await view.ready;
view.draw(0,null,colorMap[k.colors],'#315e8e');save();render();
