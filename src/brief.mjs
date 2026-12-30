import { contactMailbox } from './profile.mjs'

export function briefBuilder({t,projects},escapeText) {
  if(contactMailbox&&!/^[\w.+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(contactMailbox))throw Error('Invalid contact address')
  const scope=[
    ['personal',t('Personal website','个人网站')],
    ['portfolio',t('Portfolio','作品集')],
    ['landing',t('Product page','产品介绍页')],
    ['other',t('Other small website','其他小型网站')]
  ]
  const languages=[['en','English'],['zh','中文'],['both',t('English and Chinese','中英双语')],['other',t('Other','其他')]]
  const options=choices=>choices.map(([id,label])=>`<option value="${id}">${escapeText(label)}</option>`).join('')
  const reminder=contactMailbox
    ? t('Check your draft, then send it from your mail app. This page never submits the form.','先检查草稿，再到自己的邮件应用中发送。页面不会代发。')
    : t('Copy or save your brief and share it with me where we’re already in touch. Nothing is sent from this page.','复制或保存需求，再通过我们已有的联系渠道发给我。页面不会代发。')
  return `<div class="contact-card">
    <p class="notice" id="notice">${reminder}</p>
    <div class="js" id="brief" role="group" aria-label="${t('Website brief','网站需求草稿')}" aria-describedby="notice" hidden>
      <div class="form-row">
        <label>${t('Site type','网站类型')}<select id="kind">${options(scope)}</select></label>
        <label>${t('Page language','页面语言')}<select id="languages">${options(languages)}</select></label>
      </div>
      <label>${t('Reference project','参考作品')}<select id="reference">${options([['',t('No preference','暂不指定')],...projects.map(p=>[p.id,p.title])])}</select></label>
      <label>${t('What should visitors do?','希望访客做什么？')}<textarea id="goal" dir="auto" rows="4" maxlength="960" autocomplete="off" spellcheck="false" placeholder="${t('For example, browse six photography projects and book a studio visit.','例如，浏览六组摄影作品，然后预约参观工作室。')}"></textarea></label>
      <label>${t('Target date or other notes (optional)','期望上线日期或其他说明（选填）')}<input id="timing" dir="auto" maxlength="150" autocomplete="off"></label>
      <details id="draft"><summary>${t('Preview brief','预览需求')}</summary>
        <textarea rows="7" dir="auto" id="draft-text" aria-label="${t('Draft to copy','待复制的草稿')}" readonly></textarea>
      </details>
      <div class="draft-actions">
       <button type="button" class="primary" id="copy-brief">${t('Copy brief','复制需求')}</button>
       <button type="button" class="text-link" id="download-brief">${t('Save as text','保存为文本')}</button>
       ${contactMailbox?`<button class="text-link" type="button" id="compose" data-mailbox="${contactMailbox}">${t('Open mail app','打开邮件应用')}</button>`:''}
      </div>
      <p id="result" role="status" aria-live="polite" aria-atomic="true"></p>
    </div>
    <p class="static-note">${t('Include the site type, a reference project, the languages and the action visitors should take. Share these details where we’re already in touch.','请整理网站类型、参考作品、页面语言和期望访客完成的操作，通过我们已有的联系渠道发给我。')}</p>
  </div>`
}
