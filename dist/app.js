const el=id=>document.getElementById(id), say=s=>el('msg').textContent=s
const map=L.map('map').setView([25.646,-100.286],13)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map)
const pins=L.layerGroup().addTo(map)

let db,point,marker,date,rec,reading=false,busy=false,urls=[],draftUrls=[]
let photos=[],clips=[],editing=null,rows=[],mode='day'
function ready(){
 el('save').disabled=!db||(!editing&&!photos.length)||reading||busy||!!rec
 el('cancel').disabled=busy||reading||!!rec
 for(const id of ['camera','videoCamera','upload','clear'])el(id).disabled=reading||busy
}
const isVideo=f=>f.type.startsWith('video/')||/\.(mp4|mov|m4v|webm|avi|3gp|mkv)$/i.test(f.name)
function summary(files){
 const n=files.filter(isVideo).length
 return [files.length-n+' foto(s)',n+' video(s)'].join(' · ')
}
function setupVideo(n,f){
 n.controls=true;n.playsInline=true;n.preload='metadata'
 n.setAttribute('aria-label',f.name||'Video del hallazgo')
 n.addEventListener('error',()=>{
  const link=document.createElement('a')
  link.href=n.src;link.download=f.name||'video'
  link.textContent='Video incompatible con este navegador. Descargar original'
  n.replaceWith(link)
 },{once:true})
}
function draftMedia(tag,blob,parent){
 const n=document.createElement(tag)
 n.src=URL.createObjectURL(blob);draftUrls.push(n.src);n.controls=true
 if(tag==='video')setupVideo(n,blob)
 n.className='photo';parent.append(n)
}
function previews(){
 el('draft').replaceChildren();el('voices').replaceChildren()
 draftUrls.forEach(u=>URL.revokeObjectURL(u));draftUrls=[]
 photos.forEach((f,i)=>{
  draftMedia(isVideo(f)?'video':'img',f,el('draft'))
  const b=document.createElement('button');b.type='button';b.className='light'
  b.textContent=(isVideo(f)?'Quitar video ':'Quitar foto ')+(i+1);b.onclick=()=>{if(reading||busy)return;photos.splice(i,1)
   if(!editing&&!photos.length){date=null;if(point?.source==='GPS de foto')place(null)}
   previews();ready()}
  el('draft').append(b)
 })
 clips.forEach(c=>draftMedia('audio',c,el('voices')))
}
function place(p,source){
 if(marker)marker.remove()
 point=p&&{lat:p[0],lng:p[1],source}
 el('info').textContent=p?source+' · '+p.map(n=>n.toFixed(5)).join(', '):'Sin ubicación. Toca el mapa o guarda sin punto.'
 if(p){marker=L.marker(p).addTo(map);map.setView(p,16)}
}
map.on('click',e=>{if((editing||photos.length)&&!reading&&!busy)place([e.latlng.lat,e.latlng.wrap().lng],'Manual');else say('Primero elige una foto o video.')})
el('clear').onclick=()=>place(null)
for(const name of ['camera','videoCamera','upload'])el(name).onchange=async e=>{

 const files=Array.from(e.target.files).filter(f=>f.size&&(isVideo(f)||f.type.startsWith('image/')||/\.(jpg|jpeg|png|heic|webp|avif)$/i.test(f.name)));e.target.value=''
 if(!files.length)return say('Selecciona fotos o videos válidos.')
 if(reading||busy)return
 photos.push(...files);previews();reading=true;ready();say('Leyendo metadatos…')
 for(const f of files){
  if(isVideo(f))continue
  if(point&&(date||editing))break
  try{
   const m=await exifr.parse(f,{gps:true,exif:true})
   if(!editing&&!date&&m?.DateTimeOriginal instanceof Date&&Number.isFinite(+m.DateTimeOriginal))date=m.DateTimeOriginal
   if(!point&&Number.isFinite(m?.latitude)&&Number.isFinite(m?.longitude)&&Math.abs(m.latitude)<=90&&Math.abs(m.longitude)<=180)place([m.latitude,m.longitude],'GPS de foto')
  }catch{}
 }
 if(!point)place(null)
 say(summary(photos)+' por agregar');reading=false;ready()
}
el('mic').onclick=async()=>{
 if(rec){el('mic').disabled=true;rec.stop();return}
 let stream
 try{
 el('mic').disabled=true;busy=true;ready()
 stream=await navigator.mediaDevices.getUserMedia({audio:true})
 const chunks=[],r=new MediaRecorder(stream)
 r.ondataavailable=e=>chunks.push(e.data)
 r.onstop=()=>{
 stream.getTracks().forEach(t=>t.stop());const clip=new Blob(chunks,{type:r.mimeType})
 if(clip.size){clips.push(clip);previews()}else say('Audio vacío. Vuelve a grabar.')
 rec=null;el('mic').textContent='＋ Otra nota de voz';el('mic').disabled=false;ready()
 }
 r.start();rec=r;el('mic').textContent='■ Detener';say('')
 }catch{stream?.getTracks().forEach(t=>t.stop());say('No se pudo grabar. Revisa el permiso del micrófono.')}
 finally{busy=false;el('mic').disabled=false;ready()}
}
const req=indexedDB.open('decidia',1)
req.onupgradeneeded=()=>req.result.createObjectStore('items',{autoIncrement:true})
req.onerror=()=>say('Almacenamiento local no disponible.')
req.onsuccess=()=>{db=req.result;ready();draw()}
const coord=p=>[p.lat,p.lng]
const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
const tagsOf=s=>[...new Set(s.split(/[,;#]/).map(v=>v.trim().toLocaleLowerCase('es')).filter(Boolean))]
function options(id,values){
 const menu=el(id),before=menu.value
 menu.replaceChildren(new Option('Todas',''))
 for(const v of new Set(values))menu.add(new Option(v,v))
 menu.value=values.includes(before)?before:''
}
function draw(){
 const next=[]
 const q=db.transaction('items').objectStore('items').openCursor()
 q.onsuccess=()=>{
  const c=q.result
  if(c){
   const item=c.value,p=item.point
   if(item.owner&&item.owner!==window.decUser?.id){c.continue();return}
   const when=item.date||item.created
   next.push({...item,key:c.key,when,day:dayKey(when),tags:item.tags||[]})
   c.continue();return
  }
  const zones=[]
  rows=combine(next).map(r=>{
   const p=r.point
   let zone='Sin ubicación'
   if(p){
    let anchor=zones.find(z=>map.distance(coord(z),coord(p))<=100)
    if(!anchor){anchor=p;zones.push(p)}
    zone='Zona '+(zones.indexOf(anchor)+1)+' · '+coord(anchor).map(n=>n.toFixed(4)).join(', ')
   }
   return {...r,zone}
  }).sort((a,b)=>b.when-a.when||b.key-a.key)
  options('folder',rows.map(r=>r.folder))
  options('zone',rows.map(r=>r.zone))
  options('tag',rows.flatMap(r=>r.tags.length?r.tags:['Sin etiqueta']).sort())
  render()
 }
}
function render(){
 syncSelection()
 const list=el('records');list.replaceChildren();pins.clearLayers();urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
 const [day,zone,tag,folder]=['day','zone','tag','folder'].map(id=>el(id).value)
 const visible=rows.filter(r=>(!folder||folder===r.folder)&&(!day||day===r.day)&&(!zone||zone===r.zone)&&(!tag||(tag==='Sin etiqueta'?!r.tags.length:r.tags.includes(tag))))
 el('count').textContent='Mi bitácora · '+visible.length+' de '+rows.length
 if(!visible.length)list.textContent=rows.length?'Sin coincidencias. Cambia los filtros.':'Aquí aparecerán tus hallazgos.'
 const quick=el('joinVisible')
 quick.hidden=visible.length<2
 quick.textContent='Juntar los '+visible.length+' hallazgos visibles'
 quick.onclick=()=>review('join',visible)
 const sections=new Map(),markers=new Map()
 for(const r of visible){
  const keys=mode==='tag'?(tag?[tag]:r.tags.length?r.tags:['Sin etiqueta']):[r[mode]]
  for(const key of keys){
   if(!sections.has(key))sections.set(key,[])
   sections.get(key).push(r)
  }
 }
 for(const [key,items] of sections){
  const h=document.createElement('h3')
  h.textContent=(mode==='day'?items[0].when.toLocaleDateString('es-MX',{dateStyle:'long'}):key)+' · '+items.length
  list.append(h)
  for(const r of items){
   const card=document.createElement('article');list.append(card)
   function add(tag,s,parent=card){const n=document.createElement(tag);n.textContent=s||'';parent.append(n);return n}
   function media(tag,b,parent){const n=add(tag,'',parent);n.src=URL.createObjectURL(b);urls.push(n.src);return n}
   const images=[r.file,...(r.photos||[])],sounds=[r.clip,...(r.clips||[])].filter(Boolean)
   const heading=add('div');heading.className='cardTitle'
   const label=add('label','',heading);label.className='choose'
   const check=add('input','',label);check.type='checkbox';check.dataset.key=r.key;check.checked=chosen.has(r.key)
   check.onchange=()=>{if(check.checked)chosen.add(r.key);else chosen.delete(r.key);syncSelection()}
   check.setAttribute('aria-label','Seleccionar '+eventTitle(r))
   add('b',eventTitle(r),heading)
   const rename=add('button','Editar nombre',heading);rename.className='rename';rename.onclick=()=>renameEvent(r)
   const videos=images.filter(isVideo).length
   const stamp=r.when.toLocaleString('es-MX',{...(mode==='day'?{}:{day:'numeric',month:'short',year:'numeric'}),hour:'2-digit',minute:'2-digit'})
   add('small',[stamp,countText(images.length-videos,'foto'),countText(videos,'video'),countText(sounds.length,'audio')].filter(Boolean).join(' · '))
   const labels=[r.folder===ungrouped?'':r.folder,...r.tags].filter(Boolean)
   if(labels.length)add('small',labels.join(' · '))
   const gallery=add('div');gallery.className='gallery'
   images.forEach((f,i)=>{const img=media(isVideo(f)?'video':'img',f,gallery);if(isVideo(f))setupVideo(img,f);img.className='photo';img.alt=r.group+' '+(i+1);img.loading='lazy'})
   if(r.notes)add('p',r.notes)
   for(const note of r.entries||[]){add('small',note.at.toLocaleString('es-MX'));add('p',note.text)}
   for(const sound of sounds){const a=media('audio',sound);a.controls=true;a.preload='none'}
   if(window.decUser){
    const send=add('button','Enviar copia privada');send.className='light';send.onclick=()=>window.copyEvent(r)
   }
   if(r.parts.length){
    const detail=add('details');add('summary','Detalles de la unión',detail)
    for(const v of [r,...r.parts])add('p',v.when.toLocaleString('es-MX')+(v.point?' · '+coord(v.point).map(n=>n.toFixed(5)).join(', '):''),detail)
    const undo=add('button','Deshacer unión',detail);undo.className='light';undo.onclick=()=>review('undo',[r])
   }
   add('button','Editar y agregar archivos').onclick=()=>edit(r)
   if(r.point){
    const reuse=add('button','Nuevo hallazgo aquí')
    reuse.className='light'
    reuse.onclick=()=>{
     if(editing||busy||reading||rec||point){
      say('Guarda primero o quita el punto actual para elegir otro.');el('msg').scrollIntoView();return
     }
     place(coord(r.point),'Punto reutilizado')
     say('Mismo punto que el hallazgo #'+r.key+'. Agrega una foto o video para guardar.')
     window.scrollTo(0,0)
    }
    const p=coord(r.point),id=p.join(',')
    if(!markers.has(id)){
     const pin=L.circleMarker(p,{color:'#fff',fillColor:'#bb4726',fillOpacity:1,radius:10}).addTo(pins)
     const links=document.createElement('div');pin.bindPopup(links);markers.set(id,links)
    }
    const links=markers.get(id)
    if(!links.querySelector('[data-id="'+r.key+'"]')){
     const link=add('button',eventTitle(r),links);link.dataset.id=r.key;link.onclick=()=>card.scrollIntoView()
    }
    const b=add('button','Ver en mapa · '+r.point.source);b.className='light'
    b.onclick=()=>{map.setView(p,17);el('map').scrollIntoView()}
   }else add('small','Sin ubicación')
  }
 }
 if(!point&&markers.size)map.fitBounds(L.featureGroup(pins.getLayers()).getBounds(),{maxZoom:16,padding:[20,20]})
}
for(const b of document.querySelectorAll('#modes button'))b.onclick=()=>{
 mode=b.dataset.mode
 for(const n of b.parentNode.children)n.setAttribute('aria-pressed',String(n===b))
 render()
}
for(const id of ['day','tag','zone'])el(id).onchange=render
function clearFilters(){for(const id of ['day','tag','zone'])el(id).value=''}
el('reset').onclick=()=>{clearFilters();render()}
function resetForm(){
 editing=null;photos=[];clips=[];date=null;place(null);previews();el('entry').reset()
 document.querySelector('h1').textContent='Nueva observación'
 el('save').textContent='Guardar observación';el('mic').textContent='● Nota de voz';el('cancel').hidden=true;ready()
}
function edit(r){
 if(busy||reading||rec||editing||point||photos.length||clips.length||el('eventName').value||el('notes').value||el('tags').value){
  say('Termina la captura actual antes de abrir otro hallazgo.');el('msg').scrollIntoView();return
 }
 editing=r.key;el('eventName').value=r.title||'';el('group').value=r.group;el('tags').value=r.ownTags.join(', ')
 document.querySelector('h1').textContent='Hallazgo #'+r.key
 el('save').textContent='Guardar cambios';el('cancel').hidden=false
 place(r.point?coord(r.point):null,r.point?.source);ready()
 say('Se conservarán las fotos, videos y notas anteriores.');window.scrollTo(0,0)
}
el('cancel').onclick=()=>{resetForm();say('Edición cancelada.');render()}
el('entry').onsubmit=e=>{
 e.preventDefault();if(el('save').disabled)return
 busy=true;ready()
 const tx=db.transaction('items','readwrite'),store=tx.objectStore('items')
 const fields={title:el('eventName').value.trim(),point,group:el('group').value,tags:tagsOf(el('tags').value)}
 const text=el('notes').value.trim(),at=new Date(),id=editing
 tx.onabort=()=>{busy=false;ready();say('No se pudo guardar. Comprueba el espacio disponible.')}
 tx.oncomplete=()=>{
  busy=false;resetForm();clearFilters();say(id?'Hallazgo actualizado.':'Guardada en este dispositivo.');draw()
 }
 if(!id){
  store.add({...fields,owner:window.decUser?.id||null,file:photos[0],photos:photos.slice(1),date,created:at,clips,notes:text})
 }else{
  const get=store.get(id)
  get.onsuccess=()=>{
   const old=get.result
   if(!old||old.mergedInto){tx.abort();return}
   store.put({...old,...fields,photos:[...(old.photos||[]),...photos],clips:[...(old.clips||[]),...clips],
    entries:[...(old.entries||[]),...(text?[{at,text}]:[])]},id)
  }
 }
}

const chosen=new Set()
const ungrouped='Sin grupo'
function combine(all){
 // Mantener los originales separados en IndexedDB permite revertir sin copiar archivos.
 const children=new Map()
 for(const r of all){
  r.folder=r.folder||ungrouped
  if(!children.has(r.mergedInto))children.set(r.mergedInto,[])
  children.get(r.mergedInto).push(r)
 }
 function descendants(r){return (children.get(r.key)||[]).flatMap(v=>[v,...descendants(v)])}
 return all.filter(r=>!r.mergedInto).map(r=>{
  const parts=descendants(r)
  return {...r,point:r.point||parts.find(v=>v.point)?.point||null,parts,ownTags:r.tags,
   tags:[...new Set([r,...parts].flatMap(v=>v.tags))],
   photos:[...(r.photos||[]),...parts.flatMap(v=>[v.file,...(v.photos||[])])],
   clips:[...(r.clips||[]),...parts.flatMap(v=>[v.clip,...(v.clips||[])].filter(Boolean))],
   entries:[...(r.entries||[]),...parts.flatMap(v=>[...(v.notes?[{at:v.when,text:v.notes}]:[]),...(v.entries||[])])]}
 })
}
function describe(r){
 return eventTitle(r)+' · '+r.when.toLocaleString('es-MX')+' · '+r.folder+' · '+(r.point?coord(r.point).map(v=>v.toFixed(5)).join(', '):'Sin ubicación')
}
function syncSelection(){
 for(const id of chosen)if(!rows.some(r=>r.key===id))chosen.delete(id)
 for(const box of document.querySelectorAll('.choose input'))box.checked=chosen.has(+box.dataset.key)
 el('actions').hidden=!chosen.size
 el('total').textContent=chosen.size+' seleccionado(s) en toda la bitácora'
 el('join').disabled=chosen.size<2
}
el('unpick').onclick=()=>{chosen.clear();syncSelection()}
el('join').onclick=()=>review('join',rows.filter(v=>chosen.has(v.key)))
el('move').onclick=()=>review('move',rows.filter(v=>chosen.has(v.key)))
el('back').onclick=()=>el('review').close()
function review(action,items){
 if(busy||editing||rec||reading){say('Termina la edición antes de organizar.');el('msg').scrollIntoView();return}
 const join=action==='join',move=action==='move'
 if(join&&new Set(items.map(r=>r.owner||0)).size>1){alert('Combina solo hallazgos del mismo perfil.');return}
 el('heading').textContent=join?'Juntar hallazgos':move?'Mover a grupo':'Deshacer unión'
 el('report').textContent=items.map(describe).join('\n')+'\n'+summary(items.flatMap(v=>[v.file,...v.photos]))+' · '+items.reduce((n,v)=>n+v.clips.length+Number(!!v.clip),0)+' audio(s)'
 el('nameRow').style.display=join?'block':'none'
 el('mergedName').value=items.find(v=>v.title)?.title||''
 el('mergedName').setCustomValidity('')
 el('mergedName').oninput=()=>el('mergedName').setCustomValidity('')
 el('targetRow').hidden=!join;el('targetRow').style.display=join?'block':'none'
 el('moveRow').hidden=!move
 el('target').replaceChildren(...items.map(v=>new Option(describe(v),v.key)))
 if(join)el('target').value=(items.find(v=>v.point)||items[0]).key
 const dest=el('destination')
 dest.replaceChildren(new Option('Crear grupo…',''),new Option('Sin grupo',ungrouped),...[...new Set(rows.map(r=>r.folder))].filter(v=>v!==ungrouped).map(v=>new Option(v,v)))
 dest.onchange=()=>el('newFolder').hidden=!!dest.value
 el('newFolder').value='';dest.onchange()
 el('hint').textContent=join?'Se conservarán la fecha, tipo y grupo del principal. Si no tiene ubicación, se usará la de otro registro. Puedes deshacer la unión.':move?'Cada hallazgo conservará su fecha, posición y contenido.':'Se separarán los hallazgos de la última unión. Las adiciones posteriores permanecerán en el principal.'
 el('apply').onclick=()=>{
  const folder=dest.value||el('newFolder').value.trim()
  if(move&&!folder){el('newFolder').focus();return}
  const title=el('mergedName').value.trim()
  if(join&&!title){el('mergedName').setCustomValidity('Escribe un nombre para el hallazgo.');el('mergedName').reportValidity();return}
  const primary=+el('target').value
  const ids=action==='undo'?items[0].parts.filter(v=>v.mergedInto===primary).map(v=>v.key):items.map(v=>v.key)
  const tx=db.transaction('items','readwrite'),store=tx.objectStore('items')
  el('apply').disabled=true
  for(const id of ids){
   const req=store.get(id)
   req.onsuccess=()=>{
    const r=req.result
    if(!r||(action==='undo'?r.mergedInto!==primary:r.mergedInto)){tx.abort();return}
    if(move)r.folder=folder
    else if(join){if(id===primary)r.title=title;else{r.mergedInto=primary;r.batch=batch}}
    else{if(r.batch!==lastBatch)return;delete r.mergedInto;delete r.batch}
    store.put(r,id)
   }
  }
  const batch=Date.now(),lastBatch=Math.max(...items[0].parts.filter(v=>v.mergedInto===primary).map(v=>v.batch))
  tx.onabort=()=>{el('apply').disabled=false;el('hint').textContent='No se aplicaron cambios. Recarga y revisa el espacio disponible.'}
  tx.oncomplete=()=>{
   el('apply').disabled=false;el('review').close();chosen.clear();clearFilters()
   el('feedback').textContent=move?'Destino: '+folder:join?'Unidos en «'+title+'»':'Unión deshecha.'
   if(move)document.querySelector('[data-mode=folder]').click()
   draw();el('count').scrollIntoView()
  }
 }
 el('review').showModal()
}

function countText(n,label){return n?n+' '+label+(n===1?'':'s'):''}
function eventTitle(r){return r.title||r.group}
function renameEvent(r){
 const box=el('renameBox'),input=el('newTitle')
 input.value=eventTitle(r);el('renameError').textContent=''
 el('cancelTitle').onclick=()=>box.close()
 el('renameForm').onsubmit=e=>{
  e.preventDefault()
  const title=input.value.trim()
  if(!title){el('renameError').textContent='Escribe un nombre.';return}
  const tx=db.transaction('items','readwrite'),store=tx.objectStore('items'),q=store.get(r.key)
  q.onsuccess=()=>{
   if(!q.result||q.result.mergedInto){tx.abort();return}
   store.put({...q.result,title},r.key)
  }
  tx.oncomplete=()=>{
   if(editing===r.key)el('eventName').value=title
   box.close();el('feedback').textContent='';draw()
  }
  tx.onabort=()=>el('renameError').textContent='No se pudo guardar. Recarga e intenta de nuevo.'
 }
 box.showModal();input.select()
}
