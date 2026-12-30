import { origin, prefix, assets, languagePath } from './profile.mjs'
import { makeContent } from './content.mjs'
import { icon, escapeText, link, ghLink, header, device, work, sourceProjects, about, inquiry, footer } from './parts.mjs'

function caseBody(p,t,plain=false) {
  const info=`<div class="case-text">
    <span class="kind">${p.kind}</span>
    <h2 data-title>${escapeText(p.title)}</h2>
    <p>${p.summary}</p>
    <div class="stack">${p.stack}</div>
    ${p.links.length?`<div class="case-links">${p.links.map(([title,url])=>link(url,title)).join('')}</div>`:''}
  </div>`
  if(plain)return `${info}
    <div class="plain-nav"><a href="#work">${t('Back to work','返回作品目录')}</a>
     <a href="${languagePath(t('zh','en'))}#project-${p.id}" lang="${t('zh-CN','en')}">${t('中文','English')}</a>
     <a href="#contact">${t('Website services','网站服务')}</a>
    </div>`
  return `${info}
  <div class="case-demo js"><h3>${p.demo}</h3>
    <div class="demo" data-demo="${p.id}"></div><p class="demo-note">${p.note}</p>
  </div>
  <a class="ask" href="#contact" data-ask="${p.id}">${t('Use this project as a reference','以这件作品为参考')} ${icon('arrow',18)}</a>`
}

export function page(lang) {
  const content=makeContent(lang)
  const {t,projects}=content
  const title=t('Rancho Hu — Independent developer & designer','胡启岩 · 兰彻同学 — 独立开发者与设计师')
  const description=t('Explore projects by Rancho Hu, from AI flashcards to native Mac apps. Try the interactive demos or plan a small website.','胡启岩的个人作品与网站设计服务。试用 Anki 制卡、院校地图和 Mac 工具的交互示例，了解小型网站的定制范围。')
  return `<!doctype html>
<html data-base="${prefix}" lang="${t('en','zh-CN')}" data-lang="${lang}">
<head>
 <meta charset="UTF-8">
 <meta name="viewport" content="width=device-width,initial-scale=1">
 <title>${escapeText(title)}</title>
 <meta name="description" content="${escapeText(description)}">
 <link rel="icon" type="image/svg+xml" href="${assets}/icon.svg">
 <link rel="canonical" href="${origin+languagePath(lang)}">
 <link rel="alternate" hreflang="zh-CN" href="${origin+languagePath('zh')}">
 <link rel="alternate" hreflang="en" href="${origin+languagePath('en')}">
 <link rel="alternate" hreflang="x-default" href="${origin+prefix}">
 <meta property="og:url" content="${origin+languagePath(lang)}">
 <meta property="og:image" content="${origin+assets}/share/rancho-${lang}.png">
 <meta property="og:image:width" content="1200">
 <meta property="og:image:height" content="630">
 <meta property="og:image:alt" content="${t('Rancho Hu and a handheld project viewer showing a lighthouse.','胡启岩与显示海边灯塔的立体作品浏览器。')}">
 <meta name="twitter:card" content="summary_large_image">
 <meta property="og:type" content="website">
 <meta property="og:title" content="${escapeText(title)}">
 <meta property="og:description" content="${escapeText(description)}">
 <meta property="og:locale" content="${t('en_US','zh_CN')}">
 <link rel="preload" as="font" href="${assets}/fonts/manrope-latin.woff2" type="font/woff2" crossorigin>
 <link rel="stylesheet" href="${assets}/site.css">
 <link rel="stylesheet" href="${assets}/device.css">
 <link rel="stylesheet" href="${assets}/details.css">
 <link rel="stylesheet" href="${assets}/demos/atlas.css">
 <link rel="stylesheet" href="${assets}/demos/calc.css">
 <link rel="stylesheet" href="${assets}/demos/converter.css">
 <link rel="stylesheet" href="${assets}/demos/study.css">
 <link rel="stylesheet" href="${assets}/demos/clock.css">
 <link rel="stylesheet" href="${assets}/demos/vocabulary.css">
 <script type="module" src="${assets}/app.js"></script>
</head>
<body>
 ${header(content)}
 <main id="main">
  <div class="shell showcase">
   <section class="intro" aria-labelledby="name">
     <h1 id="name">${t('Rancho Hu','胡启岩')}<span class="dot" aria-hidden="true">.</span></h1>
     <p class="role">${t('Independent developer & designer','独立开发者与设计师')}</p>
     <p class="lede">${t('I make AI study tools, Mac apps and websites, often starting with something I need myself.','我做 AI 学习工具、Mac 应用和网站。很多作品，都从我自己遇到的小麻烦开始。')}</p>
     <div class="hero-actions"><a class="primary" href="#work">${t('Explore work','浏览作品')} ${icon('down',19)}</a>${ghLink()}</div>
   </section>
   ${device(content)}
   ${work(content)}
  </div>
  <div class="shell fallback">
   <p>${t('Text view. Reload the page to try the interactive examples when scripts are available.','当前显示文字版。脚本可用后，重新加载页面即可体验交互示例。')}</p>
   ${projects.map(p=>`<article id="project-${p.id}" tabindex="-1">${caseBody(p,t,true)}</article>`).join('')}
  </div>
  ${sourceProjects(content)}
  ${about(content)}
  ${inquiry(content)}
 </main>
 ${footer(content)}
 <dialog id="viewer" aria-labelledby="project-title">
   <div class="case-bar">
    <a class="locale" href="${languagePath(t('zh','en'))}" lang="${t('zh-CN','en')}" data-switch>${t('中文','English')}</a>
    <a href="#contact" class="dialog-contact" data-ask>${t('Plan a website','定制网站')} ${icon('diagonal',16)}</a>
    <button type="button" class="close" data-close aria-label="${t('Close project','关闭作品')}" autofocus>${icon('close',22)}</button>
   </div>
   <div id="case-content"></div>
 </dialog>
 ${projects.map(p=>`<template data-id="${p.id}">${caseBody(p,t)}</template>`).join('')}
</body>
</html>`
}
