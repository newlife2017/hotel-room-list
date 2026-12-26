import { dates, nonnegative, md } from './days.js'

// 首页匹配和房量校验分开。缺少一天就不能报一个看似完整的总价。
export function visibleRooms(hotel, featured, filter = '全部') {
  return hotel.rooms.filter(
    (room) =>
      room.published && featured.includes(room.id) && (filter === '全部' || room.type === filter)
  )
}
export function quote(room, { start, nights, qty, member, breakfast }) {
  const days = dates(start, nights)
  if (!room || !days.length || nights > 7 || ![1, 2, 3].includes(qty))
    return { ok: false, reason: '请核对入住日期和间数' }
  const lines = []
  let least = Infinity
  for (const date of days) {
    const rate = room.rates[date]
    if (!rate || !nonnegative(rate.left) || !nonnegative(rate.price))
      return { ok: false, reason: md(date) + '房价或房量待查' }
    if (rate.left < qty)
      return {
        ok: false,
        reason: md(date) + (rate.left ? '仅剩 ' + rate.left + ' 间' : '已满'),
        left: rate.left,
      }
    least = Math.min(least, rate.left)
    const fixed = member && nonnegative(room.vip)
    const price = fixed ? room.vip : member ? Math.round((rate.price * 9) / 10) : rate.price
    const meal = breakfast ? room.breakfast : 0
    if (!nonnegative(meal)) return { ok: false, reason: '套餐价格待查' }
    lines.push({ date, price, meal, cents: (price + meal) * qty, base: rate.price })
  }
  return {
    ok: true,
    lines,
    left: least,
    total: lines.reduce((sum, row) => sum + row.cents, 0),
    cut: lines.reduce((sum, row) => sum + (row.base - row.price) * qty, 0),
    kind: !member ? '门市价' : nonnegative(room.vip) ? '金卡专价' : '金卡九折',
  }
}
