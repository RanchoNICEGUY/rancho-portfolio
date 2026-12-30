// 只在当前标签页的内存中整理需求。用户自行复制、下载或打开已配置的邮件应用。
export function mountForm(lang,signal,draft={}) {
  const t=(en,zh)=>lang==='zh'?zh:en
  const get=id=>document.getElementById(id)
  const form=get('brief'), result=get('result'), preview=get('draft-text')
  const fields=['kind','languages','reference','goal','timing']
  const value=id=>get(id).value
  const label=id=>get(id).selectedOptions[0].text
  const on=(node,type,fn)=>node.addEventListener(type,fn,{signal})
  const save=()=>Object.fromEntries(fields.map(id=>[id,value(id)]))
  for(const id of fields) {
    const defaultValue=id==='languages'?lang:null
    if((draft?.[id]??defaultValue)!=null)get(id).value=draft?.[id]??defaultValue
  }
  function update() {
    const lines=[t('Website brief','网站需求'),'',label('kind')+' · '+label('languages')]
    if(value('reference'))lines.push(t('Reference — ','参考作品 · ')+label('reference'))
    if(value('goal').trim())lines.push('',t('Visitor goal','期望访客完成的操作'),value('goal').trim())
    if(value('timing').trim())lines.push('',t('Timing and notes','上线时间及其他说明'),value('timing').trim())
    preview.value=lines.join('\n')+'\n'
    result.textContent=''
  }
  form.hidden=false
  on(form,'input',update)
  on(form,'change',update)
  update()
  on(get('copy-brief'),'click',async()=>{
    const snapshot=preview.value
    try {
      await navigator.clipboard.writeText(snapshot)
      if(!signal.aborted&&preview.value===snapshot)result.textContent=t('Copied. Your brief hasn’t been sent.','已复制草稿，尚未发送。')
    }catch{
      if(signal.aborted)return
      get('draft').open=true
      preview.focus()
      preview.select()
      result.textContent=t('The browser blocked clipboard access. Copy the selected text.','浏览器限制了剪贴板访问，请手动复制选中的文字。')
    }
  })
  on(get('download-brief'),'click',()=>{
    const link=document.createElement('a')
    const url=URL.createObjectURL(new Blob(['\uFEFF',preview.value],{type:'text/plain;charset=utf-8'}))
    link.href=url
    link.download='website-brief-'+lang+'.txt'
    document.body.append(link)
    link.click()
    link.remove()
    setTimeout(()=>URL.revokeObjectURL(url),15000)
    result.textContent=t('Check your downloads. The draft stays on your device.','请在下载中查看，草稿只保存在本机。')
  })
  const compose=get('compose')
  if(compose)on(compose,'click',()=>{
    const subject=encodeURIComponent(t('Website inquiry','网站定制咨询'))
    const body=encodeURIComponent(preview.value.replaceAll('\n','\r\n'))
    const url='mailto:'+compose.dataset.mailbox+'?subject='+subject+'&body='+body
    if(url.length>1850) {
      result.textContent=t('This brief is long. Copy it into your email to '+compose.dataset.mailbox+' instead.','草稿较长，请复制到邮件正文，收件人为 '+compose.dataset.mailbox+'。')
      return
    }
    location.href=url
  })
  return {save,suggest(id){
    if([...get('reference').options].some(item=>item.value===id))get('reference').value=id
    update()
  }}
}
