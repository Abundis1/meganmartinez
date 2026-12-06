from __future__ import annotations

import hashlib
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LAKE = ROOT / 'src' / 'data-lake'
PROJECTS = [
 {'id':'demo-jardin-luz','name':'Jardín de luz','discipline':'Naturaleza','description':'Proyecto de muestra sobre formas botánicas y luz de tarde.','palette':['#e9d8b7','#bb876d','#596b4e','#80556a'],'motif':'garden','labels':['botánica','luz cálida','estudio','demo'],'titles':['Semilla de sol','Hojas en pausa','Verde temprano','Ventana botánica','Sombra de helecho','Tallo de cobre','Un brote nuevo','La mesa del jardín','Pétalos al viento','Rama de invierno','Luz entre hojas','Cuaderno verde','Flor de sobremesa','Después de la lluvia','Maceta azul','Ritmo vegetal','El último rayo','Herbario imaginado','Jardín pequeño','Calma silvestre']},
 {'id':'demo-costa-papel','name':'Costa de papel','discipline':'Paisaje','description':'Proyecto de muestra con horizontes, agua y formas costeras inventadas.','palette':['#f1d3a1','#6c9c9a','#385d6b','#d78f68'],'motif':'coast','labels':['paisaje','horizonte','agua','demo'],'titles':['Orilla quieta','Marea de cobre','Isla mínima','Línea del mar','Arena clara','Nube costera','Barca de papel','Agua de invierno','La bahía lenta','Sal y cielo','Piedras tibias','Viento del este','Azul profundo','Duna abierta','Eco de marea','Costa sin mapa','Espuma breve','Última luz marina','Horizonte suave','Pequeño archipiélago']},
 {'id':'demo-casa-silenciosa','name':'Casa silenciosa','discipline':'Arquitectura','description':'Proyecto de muestra de interiores y arquitectura ilustrados.','palette':['#e5d6c3','#b28a67','#657065','#48545c'],'motif':'architecture','labels':['arquitectura','interiores','geometría','demo'],'titles':['Patio en calma','Arco de mañana','La casa abierta','Ventana al sur','Escalera lenta','Muro de arcilla','Cuarto de luz','Persiana verde','Pasillo largo','Techo de verano','Banco de entrada','Puerta entreabierta','Luz cenital','Sala vacía','Umbral cálido','Rincón de lectura','Paredes tranquilas','Plano doméstico','Casa entre árboles','La última habitación']},
]

def svg(p,i):
 bg,accent,dark,flower=p['palette']; n=i+1; x=215+(i*37)%175; y=105+(i*19)%85; v=i%5
 if p['motif']=='garden':
  art=f'<path d="M190 440 Q{120+v*10} 290 {90+i*7%90} 190 M190 440 Q230 270 {x} 175 M190 440 Q280 320 {370-i*5%80} 260" fill="none" stroke="{dark}" stroke-width="8" stroke-linecap="round"/><path d="M{100+i*7%90} 210 q-65 -44 -50 -92 q53 2 70 57 q30 -49 57 -34 q-3 58 -77 69 M{x} 190 q-49 -44 -28 -96 q50 11 57 58 q37 -39 59 -17 q-17 52 -88 55 M{370-i*5%80} 270 q-53 -48 -25 -86 q48 17 47 58 q38 -28 57 -2 q-25 45 -79 30" fill="{flower}"/>'
 elif p['motif']=='coast':
  art=f'<circle cx="{x}" cy="{y}" r="58" fill="{bg}"/><path d="M0 280 Q95 {230+v*12} 190 278 T400 270 V500 H0Z" fill="{dark}" opacity=".88"/><path d="M0 335 Q100 {300+v*8} 210 337 T400 328 V500 H0Z" fill="{accent}"/><path d="M0 395 Q105 {360+v*7} 205 395 T400 390 V500 H0Z" fill="{bg}"/><path d="M{55+i*11%270} 310 q34 -38 70 0 q-37 20 -70 0" fill="{flower}"/>'
 else:
  bx=82+(i*17)%110
  art=f'<rect x="{bx}" y="150" width="210" height="290" fill="{accent}"/><path d="M{bx} 230 L{bx+105} 155 L{bx+210} 230" fill="{dark}"/><rect x="{bx+29}" y="255" width="58" height="78" fill="{bg}"/><rect x="{bx+123}" y="255" width="58" height="78" fill="{bg}"/><rect x="{bx+87}" y="350" width="42" height="90" fill="{dark}"/><path d="M0 442 H400" stroke="{dark}" stroke-width="7"/><circle cx="{x}" cy="{y}" r="45" fill="{bg}" opacity=".8"/>'
 return f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 500" role="img" aria-labelledby="title desc"><title id="title">Ilustración de ejemplo {n}: {p['name']}</title><desc id="desc">Ilustración vectorial generada para demostración. No es una fotografía.</desc><rect width="400" height="500" fill="{bg}"/><circle cx="{x}" cy="{y}" r="76" fill="#fff8eb" opacity=".38"/>{art}<rect x="12" y="458" width="156" height="25" rx="2" fill="#262a25" opacity=".78"/><text x="20" y="475" font-family="Arial,sans-serif" font-size="10" letter-spacing="1" fill="#fff">MUESTRA · NO ES FOTO</text></svg>'''

bronze=[]; projects=[]; tags={}
for p in PROJECTS:
 photos=[]
 for i,title in enumerate(p['titles']):
  iid=f"{p['id']}-img-{i+1:02d}"; rel=f"images/data-lake/{p['id']}/{iid}.svg"; target=ROOT/'public'/rel; target.parent.mkdir(parents=True,exist_ok=True); raw=svg(p,i).encode(); target.write_bytes(raw); sha=hashlib.sha256(raw).hexdigest(); labels=list(dict.fromkeys(p['labels']+['ilustración-svg','contenido-sintético',f"colección-{i//5+1:02d}"]))
  photo={'id':iid,'projectId':p['id'],'title':title,'asset':'/'+rel,'mediaType':'image/svg+xml','kind':'illustration-demo','alt':f'Ilustración vectorial de ejemplo para {title.lower()}, no es una fotografía real.','labels':labels,'captureDate':f"2025-{i%12+1:02d}-{i%27+1:02d}",'dimensions':{'width':400,'height':500},'rights':{'status':'project-authored-demo-asset','realPhoto':False},'integrity':{'algorithm':'SHA-256','digest':sha},'demo':True}; photos.append(photo); bronze.append({'sourceId':iid,'sourceLayer':'synthetic-demo-ingest','ingestedAt':'2026-12-05T00:00:00Z','asset':photo['asset'],'mediaType':photo['mediaType'],'sha256':sha,'demo':True})
  for label in labels: tags.setdefault(label,[]).append(iid)
 projects.append({'id':p['id'],'name':p['name'],'discipline':p['discipline'],'description':p['description'],'status':'example','labels':p['labels'],'visibility':'public-demo-only','demo':True,'photos':photos})
for name,data in [('bronze/ingest-manifest.json',{'layer':'bronze','description':'Ingesta sintética sin datos EXIF reales.','records':bronze}),('silver/projects.json',{'layer':'silver','description':'Proyectos normalizados con imágenes ilustrativas y etiquetas.','projects':projects}),('gold/tag-index.json',{'layer':'gold','description':'Índice agregado de etiquetas para filtros y analítica de muestra.','tags':[{'label':k,'imageIds':v} for k,v in sorted(tags.items())]})]:
 path=LAKE/name; path.parent.mkdir(parents=True,exist_ok=True); path.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print('Generated',sum(len(p['photos']) for p in projects),'demo images in',len(projects),'projects.')
