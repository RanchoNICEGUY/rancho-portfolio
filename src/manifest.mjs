import { makeContent } from './content.mjs'
import { marks, assets, prefix } from './profile.mjs'

export const expected = new Set([
  'rancho/site.css','rancho/story.css','rancho/story.js','rancho/device.js','rancho/device.css','rancho/details.css','rancho/icon.svg','rancho/app.js','rancho/demos.js',
  'rancho/demos/converter.js','rancho/demos/converter.css','rancho/demos/study.js','rancho/demos/study.css',
  'rancho/demos/clock.js','rancho/demos/clock.css',
  'rancho/demos/vocabulary.js','rancho/demos/vocabulary.css',
  'rancho/demos/calc.js','rancho/demos/calc.css','rancho/demos/atlas.js','rancho/demos/atlas.css',
  'rancho/fonts/manrope-latin.woff2','rancho/fonts/OFL.txt',
  ...marks.map(name=>'rancho/logos/'+name),
  ...['zh','en'].flatMap(lang=>makeContent(lang).projects.map(p=>'rancho/previews/'+p.id+'-'+lang+'.png')),
  ...makeContent('en').projects.map(p=>'rancho/media/'+p.id+'-small.webp'),
  ...makeContent('en').projects.map(p=>'rancho/media/'+p.id+'.webp'),
  'rancho/share/rancho-zh.png','rancho/share/rancho-en.png'
])

export const routes=new Map([
  [prefix,'index.html'],[prefix+'/en','en/index.html'],[prefix+'/zh','zh/index.html'],
  ...[...expected].map(name=>{
    const file=name.slice('rancho/'.length)
    return [assets+'/'+file,'assets/'+file]
  })
])
