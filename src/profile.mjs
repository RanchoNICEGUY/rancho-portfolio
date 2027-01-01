export const origin='https://www.lanche.website'
export const prefix='/rancho'
export const assets=prefix+'/assets'
export const avatar=assets+'/person/rancho.png'
export const portraitImage=assets+'/person/rancho.webp'
export const languagePath=lang=>prefix+'/'+lang
export const images={
 'quota-en':[1280,900],'quota':[1280,900], 'flashcards':[1280,900],
 'anki-choice':[1200,866], 'anki-intro-live':[1440,960], 'anki-overview':[1600,975], 'anki-vocab':[1200,348],
 'ap-local-answer':[1600,1067], 'ap-local-review':[1600,1067], 'calc-offscreen-picker':[1520,632],
 'converter-batch':[780,1020],'converter-queue':[780,1020],'cue-anchors':[1440,1000],'cue-workspace':[1440,1000],
 'jap-live':[1440,960],'opaque-proof':[1440,960],'opaque-workspace':[1440,960],
 'templates-choice':[1600,1101],'templates-qa':[1600,624],'templates-vocab':[1600,806],
 'widgets-live':[1440,960],'widgets-local':[1600,1133]
}
export const archive=['app-overview','card-choice','card-qa','card-vocab']
export const brand={
  anki:'anki-logo.svg',templates:'anki-logo.svg',exam:'ap-icon.svg',vocabulary:'jap-mark.svg',
  calc:'realcalc-icon.svg',converter:'converter-appicon.png',widgets:'widgets-favicon.svg',
  'cue-between':'cue-logo.svg','opaque-frame':'opaque-logo.svg'
}
export const socials=[
 ['GitHub','GitHub','github.svg','https://github.com/RanchoNICEGUY'],
 ['Bilibili','哔哩哔哩','bilibili.svg','https://space.bilibili.com/3546729284634796'],
 ['YouTube · Today Academy','YouTube · Today Academy','youtube-color.svg','https://www.youtube.com/@Today-academy-151'],
 ['TikTok','TikTok','tiktok-color.svg','https://www.tiktok.com/@ranchodoge151'],
 ['Kuaishou','快手','kuaishou.png','https://www.kuaishou.com/profile/3xhbiwef668wzts'],
 ['Xiaohongshu','小红书','xiaohongshu.svg','https://www.xiaohongshu.com/user/profile/68a80156000000001802e2fd']
]
export const marks=[...new Set(['css.svg','html5.svg','git.svg','anki-wordmark.svg',...Object.values(brand),...socials.map(s=>'social-'+s[2])])]
export const sourceImages={
  anki:['anki-overview','anki-intro-live','anki-choice','anki-vocab'],
  exam:['ap-local-answer','ap-local-review'],
  calc:['calc-offscreen-picker'],
  converter:['converter-batch','converter-queue'],
  widgets:['widgets-live','widgets-local'],
  vocabulary:['jap-live'],
  templates:['templates-choice','templates-qa','templates-vocab'],
  'cue-between':['cue-workspace','cue-anchors'],
  'opaque-frame':['opaque-workspace','opaque-proof']
}
