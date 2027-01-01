import { editions } from './editions.mjs'
import { widgetList } from './widget-list.mjs'
import { marks, images, archive, assets, prefix } from './profile.mjs'
export const packages=new Map([
  ['vendor/gsap-3151.js','gsap/dist/gsap.min.js'],
  ['vendor/scroll-trigger-3151.js','gsap/dist/ScrollTrigger.min.js'],
  ['fonts/instrument-italic.woff2','@fontsource/instrument-serif/files/instrument-serif-latin-400-italic.woff2'],
  ['fonts/instrument-OFL.txt','@fontsource/instrument-serif/LICENSE']
])
export const expected=new Set([
  ...widgetList.map(([id])=>'widgets/'+id+'.webp'),
  'work/rancho-projects.png','work/awesome-vibe-coding.png',
  'folio.js',
  ...Object.values(editions).flat().map(([key])=>'previews/'+key+'.webp'),
  ...['anki','exam','calc','converter','widgets','vocabulary','templates','cue-between','opaque-frame','quota-calculator','flashcards','rancho-projects','awesome-vibe-coding','clock','atlas','anki-addon','jap-ppt-image','tai-reports','rancho-portfolio','baidu-upload-watch'].map(id=>'prints/'+id+'.webp'),
  'letters.js','playback.js',...['anki','ankien','opaque','cue','jap','exam','widgets'].map(n=>'reels/'+n+'.webp'),
  'plates/fold.webp','plates/tide.webp','plates/folio.webp','logos/resolve.png',
  'site.css','story.css','story.js','stage.js','details.css','app.js','demos.js',
  ...['converter','study','clock','vocabulary','calc','atlas'].flatMap(n=>['demos/'+n+'.js','demos/'+n+'.css']),
  'fonts/manrope-latin.woff2','fonts/OFL.txt','person/rancho.png','person/rancho.webp',
  ...marks.map(n=>'logos/'+n),...Object.keys(images).map(n=>'work/'+n+'.webp'),
  ...archive.map(n=>'archive/shot-'+n+'-800.webp'),
  'share/rancho-zh.png','share/rancho-en.png'
].map(n=>'rancho/'+n))
export const routes=new Map([
 [prefix,'index.html'],[prefix+'/en','en/index.html'],[prefix+'/zh','zh/index.html'],
 ...[...[...expected].map(n=>n.slice(7)),...packages.keys()].map(f=>[assets+'/'+f,'assets/'+f])
])
