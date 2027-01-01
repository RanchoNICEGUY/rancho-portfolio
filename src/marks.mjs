import { assets, brand, portraitImage } from './profile.mjs'

// These small index symbols belong to this edition. They do not stand in for
// the marks of third-party services or claim to be application icons.
const drawings={
 clock:['#FFBB75',Array.from({length:12},(_,i)=>`<path d="M20 3v7" transform="rotate(${i*30} 20 20)" stroke-width="3.4"/>`).join('')+'<path d="M20 12v8l7 4"/><circle cx="20" cy="20" r="2" fill="currentColor"/>'],
 atlas:['#83DDC3','<circle cx="20" cy="20" r="17"/><path d="M4 20h32M20 3c-11 6-11 28 0 34 11-6 11-28 0-34ZM7 10q13 7 26 0M7 30q13-7 26 0" transform="rotate(-28 20 20)"/>'],
 'quota-calculator':['#EDAB6B','<path d="M6 29a17 17 0 1 1 28 0" stroke-width="5"/><path d="M20 21 30 9" stroke-width="3"/><circle cx="20" cy="21" r="4" stroke="none" fill="currentColor"/>'],
 flashcards:['#9BBFFF','<rect x="10" y="6" width="24" height="28" rx="4" fill="currentColor" stroke="none" transform="rotate(12 22 20)"/><path d="M17 4 6 7q-4 1-3 5l4 20q1 4 5 3l6-1"/><path stroke="#152656" d="m18 17 10 2m-11 3 6 1"/>'],
 'jap-ppt-image':['#FBAE99','<rect x="3" y="5" width="34" height="30" rx="5"/><circle cx="26" cy="14" r="4" fill="currentColor" stroke="none"/><path d="M4 29 14 18l10 10 5-4 7 6v3H5Z" fill="currentColor"/>'],
 'tai-reports':['#EBBFE7','<path d="M5 31v-9M15 31V8M25 31V17M35 31V5" stroke-width="5"/>'],
 'rancho-projects':['#AECEFF','<path d="m2 14 18-10 18 10-18 9Z" fill="currentColor" stroke="none"/><path d="m3 21 17 9 17-9M3 28l17 9 17-9" stroke-width="3"/>'],
 'awesome-vibe-coding':['#F9CB79','<path d="m12 11-9 9 9 9m16 0 9-9-9-9M24 4l-8 32" stroke-width="3.7"/>'],
 'baidu-upload-watch':['#A5D9EF','<path d="M11 31C0 31 1 17 9 16a12 12 0 0 1 23 3c8 1 7 12-3 12M20 36V17m-7 7 7-7 7 7" stroke-width="2.5"/>']
}
export function symbol(id){
 const key=id==='anki-addon'?'anki':id
 const url=id==='rancho-portfolio'?portraitImage:brand[key]?assets+'/logos/'+brand[key]:''
 if(url)return `<img width="40" height="40" alt="" loading="lazy" decoding="async" src="${url}">`
 const [color,svg]=drawings[id]
 return `<svg width="40" height="40" viewBox="0 0 40 40" color="${color}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${svg}</svg>`
}
export function insignia(id){
 return `<span class="entry-icon" aria-hidden="true">${symbol(id)}</span>`
}
export const plateURL=id=>assets+'/prints/'+id+'.webp'
