import test from 'node:test'
import assert from 'node:assert/strict'
import * as lib from '../components/shoubian-roomlist/logic.js'
const room = {
  id: 'lake',
  type: '大床',
  published: true,
  vip: 26800,
  breakfast: 3800,
  rates: {
    '2028-02-28': { price: 36000, left: 3 },
    '2028-02-29': { price: 40000, left: 1 },
    '2028-03-01': { price: 36000, left: 0 },
  },
}
const p = { start: '2028-02-28', nights: 2, qty: 1, member: true }
test('已发布、被选中且匹配筛选才展示', () => {
  const m = { rooms: [room, { ...room, id: 'other', published: false }] }
  assert.equal(lib.visibleRooms(m, []).length, 0)
  assert.deepEqual(lib.visibleRooms(m, ['lake', 'other']), [room])
  assert.equal(lib.visibleRooms(m, ['lake'], '双床').length, 0)
})
test('金卡专价不再九折，早餐按间夜加', () => {
  assert.equal(lib.quote(room, p).total, 53600)
  assert.equal(lib.quote(room, { ...p, breakfast: true }).total, 61200)
  assert.equal(lib.quote({ ...room, vip: null }, p).total, 68400)
})
test('离店日满房仍可订，增加一间或加一晚拦截', () => {
  assert.equal(lib.quote(room, p).left, 1)
  assert.equal(lib.quote(room, { ...p, nights: 3 }).ok, false)
  assert.match(lib.quote(room, { ...p, qty: 2 }).reason, /仅剩/)
})
test('库存缺失不当零价', () =>
  assert.equal(lib.quote(room, { ...p, start: '2030-01-02' }).ok, false))
