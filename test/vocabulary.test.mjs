import test from 'node:test'
import assert from 'node:assert/strict'
import { crc32 } from 'node:zlib'
import { posix } from 'node:path'
import { vocabularyPptx } from '../static/rancho/demos/vocabulary.js'

// 独立按 ZIP 中央目录读取各个部件，不调用导出实现中的 CRC 或目录逻辑。
function unpack(bytes) {
  const buf = Buffer.from(bytes)
  const end = buf.length - 22
  assert.equal(buf.readUInt32LE(end),0x06054b50)
  const count = buf.readUInt16LE(end+10)
  const start = buf.readUInt32LE(end+16)
  assert.equal(start+buf.readUInt32LE(end+12),end)
  const map = new Map()
  let i = start
  for (let n = 0; n < count; n++) {
    assert.equal(buf.readUInt32LE(i),0x02014b50)
    const offset = buf.readUInt32LE(i+42)
    assert.equal(buf.readUInt32LE(offset),0x04034b50)
    assert.equal(buf.readUInt16LE(offset+8),0)
    const length = buf.readUInt16LE(i+28)
    const name = buf.toString('utf8',i+46,i+46+length)
    assert.equal(name,buf.toString('utf8',offset+30,offset+30+length))
    assert(!map.has(name))
    assert.match(name,/^(?:\[Content_Types\]\.xml|(?:ppt|_rels)\/[\w/]+\.(?:xml|xml\.rels)|_rels\/\.rels)$/)
    const from = offset+30+length+buf.readUInt16LE(offset+28)
    const body = buf.subarray(from,from+buf.readUInt32LE(i+20))
    assert.equal(crc32(body),buf.readUInt32LE(i+16))
    assert.equal(crc32(body),buf.readUInt32LE(offset+14))
    map.set(name,body.toString('utf8'))
    i += 46+length+buf.readUInt16LE(i+30)+buf.readUInt16LE(i+32)
  }
  assert.equal(i,end)
  return map
}

test('词汇课件使用可编辑的宽屏文本框，保留课次、字号和逐页顺序', () => {
  const text = '\n朝焼け｜あさやけ｜朝霞\r\n潮風\tしおかぜ\t海风\n\n月明かり'
  const bytes = vocabularyPptx(text,7,112,'zh')
  assert.deepEqual(bytes,vocabularyPptx(text,'007','112','zh'))
  const zip = unpack(bytes)
  assert.equal(zip.size,15)
  assert.match(zip.get('[Content_Types].xml'), /presentationml\.presentation\.main\+xml/)
  assert.match(zip.get('ppt/presentation.xml'), /cx="12192000" cy="6858000" type="screen16x9"/)
  const first = zip.get('ppt/slides/slide1.xml')
  assert.match(first,/<a:t>第 07 课<\/a:t>/)
  assert.match(first,/<a:t>01 \/ 03<\/a:t>/)
  assert.match(first,/<a:rPr lang="ja-JP" sz="11200" b="1">/)
  assert.deepEqual([...first.matchAll(/<a:t>([^<]*)<\/a:t>/g)].map(m=>m[1]),['第 07 课','01 / 03','あさやけ','朝焼け','朝霞'])
  assert.equal(first.match(/txBox="1"/g).length,5)
  assert.match(zip.get('ppt/slides/slide2.xml'),/<a:t>海风<\/a:t>/)
  assert.match(zip.get('ppt/slides/slide3.xml'),/<a:t>月明かり<\/a:t>/)
})

test('所有 PPTX 关系都指向包内的现存部件，禁止宏和远程资源', () => {
  const zip = unpack(vocabularyPptx('空 | そら | https://example.invalid\n雨 | あめ | rain'))
  for (const [name, xml] of zip) {
    assert.doesNotMatch(xml,/<\!DOCTYPE|<\!ENTITY|TargetMode="External"|vbaProject|macroEnabled|<a:hlinkClick/i)
    if (!name.endsWith('.rels')) continue
    const base = posix.dirname(posix.dirname(name))
    const ids = new Set()
    for (const rel of xml.matchAll(/<Relationship Id="(rId\d+)" Type="[^"]+\/(\w+)" Target="([^"]+)"/g)) {
      const [,id,kind,target] = rel
      assert.match(kind,/^(officeDocument|slideMaster|slideLayout|slide|theme)$/)
      assert(!ids.has(id))
      ids.add(id)
      assert(zip.has(posix.join(base,target)),target)
    }
    assert(ids.size>0)
  }
})

test('词汇内容按文本转义，混合符号和补充平面汉字不丢失', () => {
  const zip = unpack(vocabularyPptx('𠮷野 | よしの | <script>&"test"</script>\''))
  const first = zip.get('ppt/slides/slide1.xml')
  assert.match(first,/<a:t>Lesson 01<\/a:t>/)
  assert.match(first,/<a:t>𠮷野<\/a:t>/)
  assert.match(first,/&lt;script&gt;&amp;&quot;test&quot;&lt;\/script&gt;&apos;/)
  assert.doesNotMatch(first,/<script>/)
})

test('24 页长词自动缩小字号，最大样例小于 1 MiB', () => {
  const row = ['空'.repeat(20),'あ'.repeat(32),'风'.repeat(48)].join('|')
  const bytes = vocabularyPptx(Array(24).fill(row).join('\n'),999,112,'zh')
  assert(bytes.length<1024*1024)
  const zip = unpack(bytes)
  assert.equal(zip.size,57)
  const last = zip.get('ppt/slides/slide24.xml')
  assert.match(last,/<a:t>24 \/ 24<\/a:t>/)
  assert.doesNotMatch(last,/sz="11200"/)
})

test('拒绝无效课次、超长输入、空词及不可写入 XML 的字符', () => {
  for (const [text, lesson, size, code, line=0] of [
    [' \n',1,96,'empty'],['木',0,96,'lesson'],['木',1000,96,'lesson'],['木','1.2',96,'lesson'],
    ['木',1,5,'size'],['木',1,999,'size'],['木\n|き',1,96,'word',2],['a|b|c|d',1,96,'fields',1],
    ['木'.repeat(21),1,96,'length',1],['木|'+'き'.repeat(33),1,96,'length',1],
    ['木||'+'x'.repeat(49),1,96,'length',1],['木\n'.repeat(25),1,96,'large'],
    [' '.repeat(3073),1,96,'large'],['\0',1,96,'control',1],['\uD800',1,96,'control',1],
    ['雨\n雪\u202E',1,96,'control',2],['\uFFFF',1,96,'control',1]
  ]) assert.throws(()=>vocabularyPptx(text,lesson,size),{name:'RangeError',code,line})
})
