const el=id=>document.getElementById(id), say=s=>el('msg').textContent=s
const map=L.map('map').setView([25.646,-100.286],13)
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map)
const pins=L.layerGroup().addTo(map)
let db,file,point,marker,date,rec,clip,reading=false,busy=false,urls=[]
function ready(){el('save').disabled=!db||!file||reading||busy||!!rec}
function place(p,source){
 if(marker)marker.remove()
 point=p&&{lat:p[0],lng:p[1],source}
 el('info').textContent=p?source+' · '+p.map(n=>n.toFixed(5)).join(', '):'Sin ubicación. Toca el mapa o guarda sin punto.'
 if(p){marker=L.marker(p).addTo(map);map.setView(p,16)}
}
map.on('click',e=>{if(file&&!reading&&!busy)place([e.latlng.lat,e.latlng.wrap().lng],'Manual');else say('Primero elige una foto.')})
el('clear').onclick=()=>place(null)
for(const name of ['camera','upload'])el(name).onchange=async e=>{
 const f=e.target.files[0];if(!f||reading||busy)return
 reading=true;file=f;ready();say('Leyendo foto…');place(null)
 const img=el('preview');URL.revokeObjectURL(img.src);img.src=URL.createObjectURL(f);img.hidden=false
 date=null
 try{
 const m=await exifr.parse(f,{gps:true,exif:true})
 date=m?.DateTimeOriginal
 if(Number.isFinite(m?.latitude)&&Number.isFinite(m?.longitude)&&Math.abs(m.latitude)<=90&&Math.abs(m.longitude)<=180)place([m.latitude,m.longitude],'GPS de foto')
 }catch{}
 say(point?'Ubicación recuperada.':'GPS ausente o ilegible.');reading=false;ready()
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
 stream.getTracks().forEach(t=>t.stop());clip=new Blob(chunks,{type:r.mimeType})
 const a=el('voice');URL.revokeObjectURL(a.src);a.src=URL.createObjectURL(clip);a.hidden=false
 rec=null;el('mic').textContent='Volver a grabar';el('mic').disabled=false;ready()
 }
 r.start();rec=r;el('mic').textContent='■ Detener';say('')
 }catch{stream?.getTracks().forEach(t=>t.stop());say('No se pudo grabar. Revisa el permiso del micrófono.')}
 finally{busy=false;el('mic').disabled=false;ready()}
}
const req=indexedDB.open('decidia',1)
req.onupgradeneeded=()=>req.result.createObjectStore('items',{autoIncrement:true})
req.onerror=()=>say('Almacenamiento local no disponible.')
req.onsuccess=()=>{db=req.result;ready();draw()}
function draw(){
 const q=db.transaction('items').objectStore('items').getAll()
 q.onsuccess=()=>{
 const list=el('records');list.replaceChildren();pins.clearLayers();urls.forEach(u=>URL.revokeObjectURL(u));urls=[]
 el('count').textContent='Mi bitácora · '+q.result.length
 for(const item of q.result.reverse()){
 const card=document.createElement('article');list.append(card)
 function add(tag,s){let n=document.createElement(tag);n.textContent=s||'';card.append(n);return n}
 function media(tag,b){const n=add(tag);n.src=URL.createObjectURL(b);urls.push(n.src);return n}
 add('b',item.group+' · '+(item.date||item.created).toLocaleString('es-MX'))
 const img=media('img',item.file);img.className='photo';img.alt=item.group;img.loading='lazy'
 add('p',item.notes)
 if(item.clip)media('audio',item.clip).controls=true
 if(item.point){
 const p=[item.point.lat,item.point.lng]
 L.circleMarker(p,{color:'#fff',fillColor:'#bb4726',fillOpacity:1,radius:9}).addTo(pins).on('click',()=>card.scrollIntoView())
 add('button','Ver en mapa · '+item.point.source).onclick=()=>{map.setView(p,17);el('map').scrollIntoView()}
 }else add('small','Sin ubicación')
 }
 if(!point&&pins.getLayers().length)map.fitBounds(L.featureGroup(pins.getLayers()).getBounds(),{maxZoom:16,padding:[20,20]})
 }
}
el('entry').onsubmit=e=>{
 e.preventDefault();if(el('save').disabled)return
 busy=true;ready()
 const tx=db.transaction('items','readwrite')
 tx.onabort=()=>{busy=false;ready();say('No se pudo guardar. Comprueba el espacio disponible.')}
 tx.oncomplete=()=>{
 el('entry').reset();file=clip=date=null;place(null)
 for(const id of ['preview','voice']){const n=el(id);URL.revokeObjectURL(n.src);n.removeAttribute('src');n.hidden=true}
 el('mic').textContent='● Nota de voz';busy=false;ready();say('Guardada en este dispositivo.');draw()
 }
 tx.objectStore('items').add({file,point,date:date instanceof Date?date:null,created:new Date(),clip,group:el('group').value,notes:el('notes').value})
}
