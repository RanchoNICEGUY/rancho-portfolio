import test from 'node:test'
import assert from 'node:assert/strict'
import { practiceSession } from '../static/rancho/demos/study.js'

// 独立求解，不依赖题目中标注的答案或解析。
function solve() {
  let sum = 0
  for (let height = 12; height > 1e-12; height /= 3) sum += height
  const curve = x => x * x * Math.log(x)
  const h = 1e-5
  const slope = (curve(1 + h) - curve(1 - h)) / (2 * h)
  let volume = 0
  const dx = 4 / 1000
  for (let i = 0; i < 1000; i++) {
    const radius = Math.sqrt((i + 0.5) * dx)
    volume += Math.PI * radius * radius * dx
  }
  const beads = Array.from({ length: 30 }, (_, i) => ({ blue: i < 20, striped: i < 6 }))
  const blue = beads.filter(bead => bead.blue)
  let detections = 0
  for (let a = 0; a < 10; a++)
    for (let b = 0; b < 10; b++) if (a < 8 || b < 9) detections++
  const variance = 36 * 18 ** 2 / 36 ** 2
  const a = [4, 2], b = a
  b[0] += b[1]
  const integer = 26
  return {
    demo_calc_bc: [Math.round(sum) + ' cm', String(Math.round(slope)), Math.round(volume / Math.PI) + 'π'],
    demo_stats: [100 * blue.filter(bead => bead.striped).length / blue.length + '%', detections + '%', Math.sqrt(variance) + ' s'],
    demo_csa: ['harbor'.slice(1, 4), String(a[0]), String(Math.trunc(integer / 4) + integer % 4)]
  }
}

test('两种语言各有九道独立练习，逐题验算选项和统计', () => {
  const solutions = solve()
  const en = practiceSession('en'), zh = practiceSession('zh')
  const prompts = new Set()
  for (const session of [en, zh]) {
    assert.deepEqual(Object.keys(session.courses), Object.keys(solutions))
    for (const [id, values] of Object.entries(solutions)) {
      session.select(id)
      assert.equal(session.summary.total, values.length)
      for (const [index, value] of values.entries()) {
        const { item } = session.active
        assert.equal(session.active.index, index)
        assert.equal(item.choices.length, 4)
        assert.equal(new Set(item.choices).size, 4)
        const answer = 'ABCD'[item.choices.indexOf(value)]
        assert.ok(answer)
        assert.equal(item.answer, answer)
        assert.ok(item.explanation.length > 15)
        assert.match(item.question, session === en ? /^[^\p{Script=Han}]+$/u : /\p{Script=Han}/u)
        assert.match(item.explanation, session === en ? /^[^\p{Script=Han}]+$/u : /\p{Script=Han}/u)
        prompts.add(item.question)
        session.pick(answer)
        assert.ok(session.check())
        assert.deepEqual(session.summary, { total: 3, checked: index + 1, correct: index + 1, flags: 0 })
        session.move(1)
      }
      assert.equal(session.active.index, 0)
    }
  }
  assert.equal(prompts.size, 18)
})

test('未选或非法选项不计分，核对锁定答案，重做只影响当前题', () => {
  const s = practiceSession()
  s.pick('E')
  assert.equal(s.check(), false)
  s.pick('A')
  assert.equal(s.check(), true)
  s.pick('B')
  assert.equal(s.active.picked, 'A')
  s.check()
  assert.deepEqual(s.summary, { total: 3, checked: 1, correct: 0, flags: 0 })
  s.move(1)
  s.pick('C')
  s.check()
  s.move(-1)
  s.flag()
  s.retry()
  assert.equal(s.active.picked, '')
  assert.deepEqual(s.summary, { total: 3, checked: 1, correct: 1, flags: 1 })
  s.pick('B')
  s.check()
  assert.deepEqual(s.summary, { total: 3, checked: 2, correct: 2, flags: 1 })
})

test('切科保留进度，标记跨科循环，重新挂载没有上次的作答记录', () => {
  const s = practiceSession('zh')
  assert.equal(s.review(), false)
  s.move(-1)
  assert.equal(s.active.index, 2)
  s.pick('D')
  s.flag()
  s.select('demo_csa')
  s.move(1)
  s.flag()
  s.pick('A')
  s.check()
  assert.deepEqual(s.summary, { total: 3, checked: 1, correct: 1, flags: 2 })
  s.select('demo_stats')
  assert.ok(s.review())
  assert.deepEqual([s.active.id, s.active.index, s.active.picked], ['demo_csa', 1, 'A'])
  s.review()
  assert.deepEqual([s.active.id, s.active.index, s.active.picked], ['demo_calc_bc', 2, 'D'])
  assert.equal(s.summary.checked, 0)
  s.flag()
  s.review()
  assert.equal(s.active.id, 'demo_csa')
  assert.equal(s.active.checked, true)
  s.flag()
  assert.equal(s.review(), false)
  s.select('demo_calc_bc')
  assert.equal(s.active.index, 2)
  assert.throws(() => s.select('demo_calc_bc', 3), RangeError)
  assert.throws(() => s.select('unknown'), RangeError)
  const other = practiceSession('zh')
  other.select('demo_csa')
  assert.equal(other.active.picked, '')
  assert.deepEqual(other.summary, { total: 3, checked: 0, correct: 0, flags: 0 })
})
