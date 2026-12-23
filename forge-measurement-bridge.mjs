// Private measurement import for the existing device-local Forge store.
// Never transmits values to a server. Imported records are additive and idempotent.
export const fields=Object.freeze({bicepsLRelax:'Left biceps relaxed',bicepsLFlex:'Left biceps flexed',bicepsRRelax:'Right biceps relaxed',bicepsRFlex:'Right biceps flexed',forearmLRelax:'Left forearm relaxed',forearmLFlex:'Left forearm flexed',forearmRRelax:'Right forearm relaxed',forearmRFlex:'Right forearm flexed',abdomen:'Belly / abdomen',chest:'Chest'});
const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
export function validateMeasurementPacket(input){
 if(!input||input.type!=='knight-forge-measurements'||input.version!==1||input.units!=='in')throw Error('Choose a valid Forge measurement packet in inches.');
 if(typeof input.requestId!=='string'||!/^[A-Za-z0-9_-]{1,100}$/.test(input.requestId))throw Error('Missing or invalid measurement record ID.');
 if(typeof input.date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(input.date))throw Error('Measurement date is required.');
 const t=Date.parse(input.date+'T20:00:00Z');if(!Number.isFinite(t)||new Date(t).toISOString().slice(0,10)!==input.date)throw Error('Invalid measurement date.');
 const values={};if(!input.values||typeof input.values!=='object'||Array.isArray(input.values))throw Error('No measurements found.');
 for(const [key,v] of Object.entries(input.values)){if(!own(fields,key)||typeof v!=='number'||!Number.isFinite(v)||v<=0||v>150)throw Error('Invalid measurement: '+key);values[key]=v;}
 if(!Object.keys(values).length)throw Error('No measurements found.');
 const a=input.approximate??[];if(!Array.isArray(a)||a.some(k=>typeof k!=='string'||!own(values,k)))throw Error('Invalid approximate-measurement labels.');
 return {requestId:input.requestId,date:input.date,time:t,values,approximate:[...new Set(a)],notes:typeof input.notes==='string'?input.notes.slice(0,500):'',source:'Jarvis'};
}
const identical=(a,b)=>Object.keys(a??{}).length===Object.keys(b??{}).length&&Object.entries(a??{}).every(([k,v])=>own(b??{},k)&&b[k]===v);
function recordDate(record){if(typeof record.date==='string')return record.date;try{return new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(record.time)).filter(x=>['year','month','day'].includes(x.type)).sort((a,b)=>['year','month','day'].indexOf(a.type)-['year','month','day'].indexOf(b.type)).map(x=>x.value).join('-');}catch{return null;}}
export function appendMeasurement(existing,input){
 if(!Array.isArray(existing))throw Error('Existing Forge data is invalid; nothing changed.');
 const entry=validateMeasurementPacket(input);
 const match=existing.find(x=>x?.requestId===entry.requestId);
 if(match){if(match.date!==entry.date||!identical(match.values,entry.values))throw Error('Record ID conflicts with an existing entry; nothing changed.');return {records:existing,added:false,entry:match};}
 const same=existing.find(x=>x&&recordDate(x)===entry.date&&identical(x.values,entry.values));
 if(same)return {records:existing,added:false,entry:same};
 return {records:[...existing,entry],added:true,entry};
}
export function installForgeMeasurementBridge(doc=globalThis.document,loc=globalThis.location,history=globalThis.history,store=globalThis.forgeMeasurementStore){
 if(!doc||!store)return;const file=doc.getElementById('jarvisMeasurementFile'),status=doc.getElementById('jarvisMeasurementStatus'),preview=doc.getElementById('jarvisMeasurementPreview'),apply=doc.getElementById('jarvisMeasurementApply'),cancel=doc.getElementById('jarvisMeasurementCancel'),panel=doc.getElementById('forgeMeasurements');if(!file||!status||!preview||!apply||!cancel||!panel)return;
 let packet=null;
 function reset(msg){packet=null;preview.replaceChildren();apply.hidden=true;cancel.hidden=true;file.value='';status.textContent=msg;}
 function review(raw){try{const entry=validateMeasurementPacket(raw);packet=raw;store.reveal?.();panel.open=true;preview.replaceChildren();const heading=doc.createElement('strong');heading.textContent='Measurement checkpoint · '+entry.date;preview.append(heading);for(const [key,v] of Object.entries(entry.values)){const row=doc.createElement('div');row.className='history-row';const label=doc.createElement('span'),value=doc.createElement('small');label.textContent=fields[key];value.textContent=(entry.approximate.includes(key)?'≈ ':'')+v+' in';row.append(label,value);preview.append(row);}if(entry.notes){const note=doc.createElement('p');note.className='note';note.textContent=entry.notes;preview.append(note);}apply.hidden=false;cancel.hidden=false;status.textContent='Review the entry, then save. Existing workout and measurement history will remain intact.';panel.scrollIntoView({block:'start',behavior:'smooth'});}catch(e){reset(e.message);store.reveal?.();panel.open=true;}}
 file.addEventListener('change',async()=>{const f=file.files?.[0];if(!f)return;if(f.size>8192){reset('Measurement packet is too large.');return;}try{review(JSON.parse(await f.text()));}catch{reset('Could not read the measurement packet.');}});
 apply.addEventListener('click',()=>{if(!packet)return;try{const result=appendMeasurement(store.read(),packet);if(result.added&&!store.write(result.records))throw Error('The device could not save this checkpoint. Please keep the private import file.');reset(result.added?'Saved to your Forge measurement history.':'This checkpoint is already in your Forge. No duplicate added.');}catch(e){status.textContent=e.message;}});
 cancel.addEventListener('click',()=>reset('Import cancelled. Nothing changed.'));
 const prefix='#measurements=';function consumeLink(){if(!loc.hash.startsWith(prefix))return;const encoded=loc.hash.slice(prefix.length);try{history.replaceState(null,'',loc.pathname+loc.search);if(encoded.length>8192)throw Error('Measurement link is too long.');review(JSON.parse(decodeURIComponent(encoded)));}catch(e){reset('Could not read measurement link: '+e.message);store.reveal?.();panel.open=true;}}consumeLink();globalThis.addEventListener?.('hashchange',consumeLink);
}
if(typeof document!=='undefined')installForgeMeasurementBridge();
