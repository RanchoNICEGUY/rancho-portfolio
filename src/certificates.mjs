import {base} from './content.mjs'
import {assets} from './profile.mjs'
import {icon} from './parts.mjs'
export function evidence(t) {
  const proofs=[
    ['color',t('Colorist','调色'),'The Colorist’s Guide','M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM7 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8ZM17 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'],
    ['edit',t('Editor','剪辑'),'The Editor’s Guide','M4 4h6v16H4zM14 4h6v16h-6zM2 8h3m3 0h2m4 0h2m3 0h3M2 16h3m3 0h2m4 0h2m3 0h3'],
    ['fusion',t('Visual effects','特效合成'),'The Visual Effects Guide','M2 6h7v5H2zM14 14h8v5h-8zM9 8h7v6M6 11v6h8']
  ]
  return `<div class="proofs" id="certs">
    <div class="proof-head">
      <img class="resolve-mark" alt="" src="${assets}/logos/resolve.png" width="64" height="64" loading="lazy" fetchpriority="low" decoding="async">
      <div><h3>DaVinci Resolve 20</h3><p>${t('Blackmagic Design certification · October 26, 2026','Blackmagic Design 官方认证 · 2026 年 10 月 26 日')}</p></div>
    </div>
    <ul>${proofs.map(([slug,title,subtitle,path])=>`<li><a data-proof="${slug}" href="${base}/images/certs/${slug}.png" target="_blank" rel="noopener noreferrer">
      <svg class="seal" aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"><path d="${path}"/></svg>
      <span><strong>${title}</strong><span lang="en">${subtitle}</span></span>
      <span class="proof-open">${t('Certificate','查看证书')} ${icon('diagonal',14)}</span>
    </a></li>`).join('')}</ul>
    <template id="proof-window">
      <dialog class="proof-modal" aria-labelledby="proof-title">
       <div class="proof-toolbar"><strong id="proof-title" aria-live="polite"></strong>
        <button type="button" data-hide-proof autofocus aria-label="${t('Close certificate','关闭证书')}">${icon('close')}</button>
       </div>
       <div class="proof-body"><span role="status">${t('Loading certificate…','正在加载证书…')}</span></div>
       <div class="proof-toolbar">
         <span data-link-label>${t('Open original','打开原件')} ${icon('diagonal',14)}</span>
         <button type="button" data-previous-proof aria-label="${t('Previous certificate','上一张证书')}">${icon('left')}</button>
         <button type="button" data-next-proof aria-label="${t('Next certificate','下一张证书')}">${icon('right')}</button>
       </div>
      </dialog>
    </template>
  </div>`
}
