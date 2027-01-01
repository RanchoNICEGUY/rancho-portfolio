// The public originals and the preview builds have independent assets.
// Keeping the two URLs distinct prevents a recording being mistaken for the preview.
import { assets } from './profile.mjs'

export const editions={
 'cue-between':[
   ['cue-workspace','Workspace','工作区',
    'A lighthouse clip, a filmstrip with caption timings and the dialogue editor.',
    '句间字幕校时台，左侧为灯塔样片，下方为胶片与分句时间轴，右侧编辑对白。'],
   ['cue-anchors','Timing','双锚点',
    'Cue Between aligns two spoken lines with the beginning and end of a film.',
    '句间双锚点校时工具，用两处对白对齐视频起止位置。']
 ],
 'opaque-frame':[
   ['opaque-workspace','Masks','遮挡',
    'Opaque Frame masks a sample ticket and adjusts the margins.',
    '遮页截图工作区，在合成票根上标出遮挡范围并调整留边。'],
   ['opaque-proof','Export','导出',
    'The exported PNG reopened to check each opaque mask.',
    '遮页重新打开导出的 PNG，逐处核对画面上的实色遮挡。']
 ],
 vocabulary:[
   ['jap-live','Editor','制课',
    'A Japanese word list on the left with the corresponding slide on the right.',
    '日语制课工具，按行编辑示例词表，右侧预览对应课件。']
 ]
}
export const previewImage=key=>assets+'/previews/'+key+'.webp'
export const editionLabel=t=>t('Preview build','新版预览')
export const launchLabel=t=>t('Open live version','打开线上原版')
export function previewShots(id,t){
 if(!editions[id])return ''
 const name=editionLabel(t)
 return `<template class="edition" data-preview="${id}">${editions[id].map(([key,en,zh,desc,description])=>
  `<img width="1440" height="${id==='cue-between'?1000:960}" src="${previewImage(key)}" data-tab-name="${name} · ${t(en,zh)}" alt="${name} · ${t(desc,description)}" loading="lazy" decoding="async">`).join('')}</template>`
}
