import { origin, prefix, assets, avatar, portraitImage, languagePath, socials } from './profile.mjs'
import { makeContent } from './content.mjs'
import { introduction, journey, background, collaboration, learning, contact } from './story.mjs'
import { widgetLab } from './widget-lab.mjs'
import { catalog } from './library.mjs'
import { exhibition } from './exhibition.mjs'
import { icon, escapeText, link, header, language, projectShots } from './parts.mjs'

function caseBody(p,t,plain=false) {
  const info=`<div class="case-text">
    <span class="kind">${p.kind}</span>
    <h2 data-title>${escapeText(p.title)}</h2>
    <p>${p.summary}</p>
    <div class="stack">${p.stack}</div>
    ${p.links.length?`<div class="case-links">${p.links.map(([title,url])=>link(url,title)).join('')}</div>`:''}
  </div>`
  const shots=projectShots(p,t)
  if(plain)return `${info}${shots}
    <div class="plain-nav"><a href="#catalog">${t('Back to projects','返回项目索引')}</a>
     <a href="${languagePath(t('zh','en'))}#project-${p.id}" lang="${t('zh-CN','en')}">${t('中文','English')}</a>
    </div>`
  return `${info}
  ${shots?`<button class="to-example" type="button" data-go-demo>${t('Jump to the interactive example','跳到本站交互示例')} ${icon('down',17)}</button>${shots}`:''}
  <section class="case-demo js" aria-labelledby="example-heading-${p.id}">
    <h3 id="example-heading-${p.id}" data-example-title tabindex="-1"><span>${t('Interactive example for this site','本站独立交互示例')}</span>${p.demo}</h3>
    <p class="demo-note">${p.note}</p>
    <div class="demo" data-demo="${p.id}"></div>
  </section>`
}

function structured(t,title,description,url) {
 const person={'@id':origin+'/#rancho-hu'}
 const graph=[
   {'@type':'Person',...person,name:'胡启岩',alternateName:['Rancho Hu','兰彻同学'],url:origin+prefix,
    image:origin+avatar,sameAs:socials.map(row=>row[3]),
    knowsAbout:['Web design','Front-end development','UI/UX','Anki','DaVinci Resolve','AI tools']},
   {'@type':'WebSite','@id':origin+prefix+'#website',name:'Rancho Hu · 胡启岩',url:origin+prefix,
    inLanguage:['en','zh-CN'],author:person},
   {'@type':'ProfilePage',url,name:title,description,inLanguage:t('en','zh-CN'),mainEntity:person,
    isPartOf:{'@id':origin+prefix+'#website'}},
   {'@type':'WebSite',name:'组件室',alternateName:'Widget Studio',url:'https://widgets.lanche.website/',inLanguage:'zh-CN'}
 ]
 return JSON.stringify({'@context':'https://schema.org','@graph':graph}).replaceAll('<','\\u003c')
}

export function page(lang) {
  const content=makeContent(lang)
  const {t,projects}=content
  const title=t('Rancho Hu — Independent web designer and developer','胡启岩 Rancho Hu · 兰彻同学 — 独立网站设计与开发')
  const desc=t('I’m Rancho Hu, an independent designer and developer building my own business at 16. Explore my work, try my tools and get in touch about your website.','我是胡启岩，兰彻同学。16 岁开始独立创业，为个人和小团队设计、开发网站。看看我的成长经历、实际作品和交互演示，聊聊你的网站。')
  const url=origin+languagePath(lang)
  const share=origin+assets+'/share/rancho-'+lang+'.png'
  const alt=t('Rancho Hu and his web design work','胡启岩与他设计开发的网站')
  return `<!doctype html>
<html data-base="${prefix}" lang="${t('en','zh-CN')}" data-lang="${lang}" data-build="__SITE_BUILD__">
<head>
 <meta charset="UTF-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${escapeText(title)}</title>
 <meta name="description" content="${escapeText(desc)}">
 <link rel="stylesheet" href="${assets}/site.css">
 <link rel="preload" href="${portraitImage}" as="image" type="image/webp" fetchpriority="high">
 <link rel="icon" type="image/webp" href="${portraitImage}">
 <link rel="apple-touch-icon" href="${avatar}">
 <link rel="canonical" href="${url}">
 <link rel="alternate" hreflang="zh-CN" href="${origin+languagePath('zh')}">
 <link rel="alternate" hreflang="en" href="${origin+languagePath('en')}">
 <link rel="alternate" hreflang="x-default" href="${origin+prefix}">
 <meta property="og:url" content="${url}">
 <meta property="og:image" content="${share}">
 <meta property="og:image:type" content="image/png">
 <meta property="og:image:width" content="1200">
 <meta property="og:image:height" content="630">
 <meta property="og:image:alt" content="${alt}">
 <meta name="twitter:card" content="summary_large_image">
 <meta name="twitter:title" content="${escapeText(title)}">
 <meta name="twitter:description" content="${escapeText(desc)}">
 <meta name="twitter:image" content="${share}">
 <meta name="twitter:image:alt" content="${alt}">
 <meta property="og:type" content="website">
 <meta property="og:title" content="${escapeText(title)}">
 <meta property="og:description" content="${escapeText(desc)}">
 <meta property="og:locale" content="${t('en_US','zh_CN')}">
 <script id="schema" type="application/ld+json">${structured(t,title,desc,url)}</script>
 <link rel="preload" as="font" href="${assets}/fonts/manrope-latin.woff2" type="font/woff2" crossorigin>
 <link rel="preload" as="font" href="${assets}/fonts/instrument-italic.woff2" type="font/woff2" crossorigin>
 <link rel="modulepreload" href="${assets}/story.js">
 <link rel="modulepreload" href="${assets}/folio.js">
 <link rel="modulepreload" href="${assets}/stage.js">
 <link rel="modulepreload" href="${assets}/demos.js">
 <script defer src="${assets}/vendor/gsap-3151.js"></script>
 <script defer src="${assets}/vendor/scroll-trigger-3151.js"></script>
 <script type="module" src="${assets}/app.js"></script>
</head>
<body>
 ${header(content)}
 <main id="main">
  ${introduction(content)}
  ${journey(content)}
  ${background(content)}
  ${collaboration(content)}
  ${exhibition(content)}
  <div class="archive-night">
   ${catalog(content)}
   <div class="shell fallback">
    <p>${t('Text view. Enable JavaScript to try the interactive examples.','当前显示文字版。脚本可用后即可体验交互示例。')}</p>
    ${projects.map(p=>`<article id="project-${p.id}" tabindex="-1">${caseBody(p,t,true)}</article>`).join('')}
   </div>
  </div>
  ${widgetLab(content)}
  ${learning(content)}
 </main>
 ${contact(content)}
 <dialog id="viewer" aria-labelledby="project-title">
   <div class="case-bar">
    ${language(t)}
    <button type="button" class="close" data-close aria-label="${t('Close project','关闭作品')}" autofocus>${icon('close',22)}</button>
   </div>
   <div id="case-content"></div>
 </dialog>
 ${projects.map(p=>`<template data-id="${p.id}">${caseBody(p,t)}</template>`).join('')}
</body>
</html>`
}
