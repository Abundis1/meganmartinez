(()=>{
'use strict'
const local=['http://127.0.0.1:8791','http://127.0.0.1:8792'].includes(location.origin)
const endpoint=local?location.origin:(location.origin==='https://decidia.onrender.com'?'https://baton-charred-throwback.ngrok-free.dev':'')
if(!endpoint)return
const $=id=>document.getElementById(id)
const area=$('social'),main=document.querySelector('main'),notice=$('socialMessage')
let token=sessionStorage.getItem('decSession')||'',page='local',epoch=0,pictures=[]
const info=s=>notice.textContent=s
const node=(parent,tag,value='')=>{
 const n=document.createElement(tag);n.textContent=value;parent.append(n);return n
}
function button(parent,text,fn){
 const b=node(parent,'button',text);b.type='button'
 b.onclick=async()=>{b.disabled=true;try{await fn()}catch(e){info(e.message)}finally{b.disabled=false}}
 return b
}
function field(form,text,id,type='text',value=''){
 const label=node(form,'label',text),input=node(label,type==='textarea'?'textarea':'input')
 if(type!=='textarea')input.type=type
 input.id=id;input.value=value;input.required=true
 return input
}
function submit(form,text,fn){
 const b=node(form,'button',text)
 form.onsubmit=async e=>{
  e.preventDefault();b.disabled=true
  try{await fn()}catch(err){info(err.message)}finally{b.disabled=false}
 }
}
async function request(path,data){
 const headers={'ngrok-skip-browser-warning':'1'}
 if(token)headers.Authorization='Bearer '+token
 if(data)headers['Content-Type']='application/json'
 let res
 try{res=await fetch(endpoint+path,{method:data?'POST':'GET',headers,body:data?JSON.stringify(data):undefined,credentials:'omit',redirect:'error',cache:'no-store'})}
 catch{throw Error('No se pudo conectar con la PC. Tus originales siguen en este navegador.')}
 if(!res.ok){
  if(res.status===401&&path!='/login'){clearUser();show('profile')}
  const detail=await res.json().catch(()=>({}))
  throw Error(detail.detail||(res.status===413?'El envío es demasiado grande.':'No se completó la operación.'))
 }
 return path.startsWith('/photo/')?res.blob():res.json()
}
function clearUser(){
 token='';sessionStorage.removeItem('decSession');window.decUser=null
 chosen.clear();if(!rec&&!busy&&!reading)resetForm()
 if(db)draw()
}
async function loadUser(){
 window.decUser=await request('/me')
 if(db)draw()
}
async function show(dest){
 page=dest;const turn=++epoch
 info('');pictures.forEach(u=>URL.revokeObjectURL(u));pictures=[]
 area.replaceChildren();area.hidden=dest==='local';main.hidden=!area.hidden
 for(const b of $('tabs').children){
  b.className=b.dataset.page===dest?'':'light'
  b.hidden=b.dataset.page==='admin'&&!window.decUser?.admin
 }
 if(area.hidden){map.invalidateSize();return}
 if(!window.decUser){loginForm();return}
 try{
  if(dest==='profile')profile()
  else if(dest==='feedback')mail()
  else{
   if(dest==='admin'){
    node(area,'h2','Administración')
    const invite=node(area,'output')
    button(area,'Generar invitación',async()=>{
     const data=await request('/invite',{})
     invite.textContent='Código de un uso · 7 días'
     const code=node(invite,'input');code.readOnly=true;code.value=data.code;code.onclick=()=>code.select()
    })
    const inbox=node(area,'details');node(inbox,'summary','Buzón de opiniones')
    const messages=await request('/inbox')
    if(turn!==epoch)return
    if(!messages.length)node(inbox,'p','Sin mensajes todavía.')
    for(const m of messages)node(inbox,'p','@'+m.username+' · '+new Date(m.created).toLocaleString('es-MX')+'\n'+m.message)
   }
   node(area,'h2',dest==='admin'?'Todos los envíos':dest==='mine'?'Mis envíos':'Muro de la comunidad')
   node(area,'small',dest==='wall'?'Publicaciones compartidas con las cuentas invitadas.':'Los envíos privados son visibles para el autor y la administración.')
   await list(dest,turn,0)
  }
 }catch(e){info(e.message)}
}
function loginForm(){
 node(area,'h2','Tu cuenta de Decidia')
 node(area,'p','Usa una invitación para registrarte. Si ya tienes cuenta, deja el código en blanco.')
 const form=node(area,'form')
 const username=field(form,'Usuario · 3 a 32 caracteres','username')
 username.pattern='[a-z0-9_.\\-]{3,32}';username.autocomplete='username';username.autocapitalize='none'
 const pw=field(form,'Contraseña · mínimo 12 caracteres','password','password')
 pw.minLength=12;pw.maxLength=128;pw.autocomplete='current-password'
 const invite=field(form,'Código de invitación · solo al registrarte','invite','password');invite.required=false;invite.autocomplete='off'
 node(form,'p','Los archivos se guardan en tu navegador. Elige Enviar copia privada para compartir fotos con la administración del servidor. Publicar en el muro es opcional.')
 submit(form,'Entrar o crear cuenta',async()=>{
  if(rec||editing||reading||busy||photos.length||clips.length||$('notes').value)throw Error('Termina tu captura antes de cambiar de cuenta.')
  const auth=await request('/login',{username:username.value.trim(),password:pw.value,invite:invite.value.trim()})
  token=auth.token;sessionStorage.setItem('decSession',token);await loadUser();await show('profile')
 })
}
function profile(){
 const u=window.decUser
 node(area,'h2','@'+u.username)
 node(area,'small',u.admin?'Administración':'Mi perfil')
 const form=node(area,'form')
 const name=field(form,'Nombre visible','display','text',u.display_name);name.maxLength=60
 const bio=field(form,'Presentación para el muro','bio','textarea',u.bio);bio.maxLength=300;bio.required=false
 submit(form,'Guardar perfil',async()=>{
  await request('/profile',{name:name.value.trim(),bio:bio.value})
  await loadUser();info('Perfil guardado.')
 })
 button(area,'Cerrar sesión',async()=>{
  if(rec||busy||reading||editing||photos.length||clips.length||$('notes').value)throw Error('Guarda o cancela la captura antes de salir.')
  try{await request('/logout',{})}finally{clearUser();show('profile')}
 }).className='light'
}
function mail(){
 node(area,'h2','Enviar una opinión')
 node(area,'p','Tu usuario y mensaje llegarán al buzón privado de administración.')
 const form=node(area,'form'),msg=field(form,'Comentarios o sugerencias','opinion','textarea')
 msg.maxLength=2000;msg.rows=6
 submit(form,'Enviar opinión',async()=>{await request('/feedback',{message:msg.value.trim()});msg.value='';info('Mensaje recibido.')})
}
async function list(dest,turn,offset){
 const items=await request('/events?view='+dest+'&offset='+offset)
 if(turn!==epoch)return
 if(!items.length&&!offset)node(area,'p',dest==='mine'?'Elige «Enviar copia privada» en un hallazgo de tu bitácora.':'Aún no hay publicaciones.')
 for(const v of items){
  const card=node(area,'article')
  node(card,'b',v.title)
  node(card,'small',v.display_name+' · @'+v.username+' · '+new Date(v.seen).toLocaleDateString('es-MX')+' · '+(v.shared?'Muro':'Privado'))
  if(v.bio){const d=node(card,'details');node(d,'summary','Sobre el autor');node(d,'p',v.bio)}
  const gallery=node(card,'div');gallery.className='gallery'
  for(const id of v.photos){
   const img=node(gallery,'img');img.className='photo';img.alt=v.title
   const observer=new IntersectionObserver(async entries=>{
    if(!entries[0].isIntersecting)return
    observer.disconnect()
    try{
     const blob=await request('/photo/'+id)
     if(turn!==epoch)return
     img.src=URL.createObjectURL(blob);pictures.push(img.src)
    }catch{img.alt='Foto no disponible'}
   })
   observer.observe(img)
  }
  if(v.body)node(card,'p',v.body)
  if(v.lat!=null&&dest!=='wall')node(card,'small','Ubicación privada · '+v.lat.toFixed(5)+', '+v.lng.toFixed(5))
  if(v.mine)button(card,v.shared?'Retirar del muro':'Publicar en el muro',async()=>{
   if(!v.shared&&!confirm('¿Compartir título, fotos, fecha y texto con las cuentas invitadas? Las coordenadas no se publicarán.'))return
   await request('/events/'+v.id+'/visibility',{shared:!v.shared});await show(page)
  })
 }
 if(items.length===15){
  const more=button(area,'Ver más',async()=>{await list(dest,turn,offset+items.length);more.remove()})
 }
}
async function jpeg(file){
 const img=await createImageBitmap(file)
 try{
  const size=Math.min(1,1600/Math.max(img.width,img.height))
  const canvas=document.createElement('canvas')
  canvas.width=Math.max(1,Math.round(img.width*size));canvas.height=Math.max(1,Math.round(img.height*size))
  canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height)
  const data=canvas.toDataURL('image/jpeg',0.80).split(',')[1]
  if(!data)throw Error('No se pudo convertir la foto.')
  return data
 }finally{img.close()}
}
function localId(key){
 const k='decidia-event-'+window.decUser.id+'-'+key
 let id=localStorage.getItem(k)
 if(!id){id=crypto.randomUUID();localStorage.setItem(k,id)}
 return id
}
window.copyEvent=r=>{
 const box=$('sendCopy'),files=[r.file,...r.photos].filter(f=>!isVideo(f))
 $('copyTitle').value=eventTitle(r);$('copyBody').value=r.notes||''
 $('copyInfo').textContent=files.length+' fotos en JPEG de hasta 1600 px. Revisa el texto. Los originales, videos, audios y demás notas quedan en el dispositivo.'
 $('includeGPS').checked=false;$('geoLabel').hidden=!r.point;$('copyStatus').textContent=''
 $('noCopy').onclick=()=>box.close()
 box.oncancel=e=>{if($('yesCopy').disabled)e.preventDefault()}
 $('yesCopy').onclick=async()=>{
  const title=$('copyTitle').value.trim(),gps=$('includeGPS').checked&&r.point
  $('yesCopy').disabled=$('noCopy').disabled=true
  try{
   if(!title)throw Error('Escribe un nombre.')
   if(files.length>80)throw Error('El límite por copia es de 80 fotos.')
   const images=[];let bytes=0
   for(const f of files){
    $('copyStatus').textContent='Preparando foto '+(images.length+1)+' de '+files.length
    const data=await jpeg(f);bytes+=data.length
    if(bytes>23*1024*1024)throw Error('El envío supera 23 MB. No se ha subido ninguna foto.')
    images.push(data)
   }
   $('copyStatus').textContent='Enviando…'
   await request('/events',{title,local_id:localId(r.key),body:$('copyBody').value,seen:r.when.toISOString(),
    lat:gps?gps.lat:null,lng:gps?gps.lng:null,photos:images,replaces:r.parts.map(v=>localId(v.key))})
   box.close();await show('mine');window.scrollTo(0,0)
  }catch(e){$('copyStatus').textContent=e.message}
  finally{$('yesCopy').disabled=$('noCopy').disabled=false}
 }
 box.showModal()
}
$('tabs').hidden=false
for(const b of $('tabs').children)b.onclick=()=>show(b.dataset.page)
if(token)loadUser().then(()=>show('local')).catch(()=>{clearUser();show('profile')})
})()

