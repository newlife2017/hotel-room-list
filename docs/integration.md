# 酒店预订小程序怎么接房型列表接口？从首页展示到会员价

接酒店预订小程序的房型列表接口，先统一房型编号，再用展示开关和首页名单筛选卡片。剩余间数按入住日传，会员专属价按分传。余量为零的房型可以留在列表上标明已满，便于客人改期。

在仓库根目录把下面的适配函数存为 map.mjs，用 node map.mjs 看它返回的卡片。字段名是示例，接口返回的数值字符串先做校验。

```js
import { visibleRooms, quote } from './components/shoubian-roomlist/logic.js'
const day = '2027-05-06'
const integer = s => Number.isSafeInteger(s) && s >= 0 ? s :
  typeof s === 'string' && /^\d+$/.test(s) ? Number(s) : null

function mapRoom(row) {
  return {
    id: String(row.code), type: row.bed, published: row.show === 1,
    vip: integer(row.gold_fen), breakfast: 3800,
    rates: { [day]: {left: integer(row.available), price: integer(row.price_fen)} }
  }
}
const source = [
  {code: 16, bed:'大床', show:1, available:'0', price_fen:36000},
  {code: 19, bed:'双床', show:1, available:'2', price_fen:29800}
]
const rooms = source.map(mapRoom)
for (const room of visibleRooms({rooms}, ['16'])) {
  const result = quote(room, {start:day, nights:1, qty:1})
  console.log(room.id, result.reason)
}
```

示例先只显示编号 16 的房型，状态为当天已满。把 '19' 也加到首页名单，就能取到另一张卡。金卡专属价为空时传 null，接口没给余量时也保留空值。把空字符串直接交给 Number 会得到 0，页面便会误报满房。

完整示例在 pages/index/demo.js，页面接收的金额统一用分。

需要同时接会员价时，可对照[单店会员房价说明](https://www.shoubianjiudian.com/doc/dan/room-member-prices.html)区分专属报价和折扣。
