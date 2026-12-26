# 酒店订房小程序连住报价测试，退房日满房还能订前两晚吗？

可以订，退房当天晚上不占房。周五入住、周日离店，只查周五和周六两晚。示例金卡价每晚 268 元，一间合计 536 元。周日晚满房，改到周一离店才会影响这笔预订。

在手边酒店这个示例的仓库根目录新建 check.mjs，运行 node check.mjs。示例没有网络依赖。

```js
import assert from 'node:assert/strict'
import { quote } from './components/shoubian-roomlist/logic.js'

const room = {
  vip: 26800, breakfast: 3800,
  rates: {
    '2027-01-01': { price: 36000, left: 3 },
    '2027-01-02': { price: 40000, left: 1 },
    '2027-01-03': { price: 36000, left: 0 }
  }
}
const stay = { start: '2027-01-01', nights: 2, qty: 1, member: true }
const result = quote(room, stay)
assert.equal(result.total, 53600)
assert.equal(result.left, 1)
assert.equal(quote(room, {...stay, nights: 3}).ok, false)
assert.equal(quote(room, {...stay, qty: 2}).ok, false)
assert.equal(quote(room, {...stay, breakfast: true}).total, 61200)
console.log(result.lines.map(row => row.date), result.total)
```

## 连住两晚，为什么只剩一间可订

断言里的 53600 和 61200 都以分为单位，分别是两晚纯住宿和两晚含双早的总价。

如果两晚都填三间，代码误取第一晚余量也能过。第二晚只给一间，既能测连住，也能防止列表把「剩三间」显示给需要两间的客人。再把第一晚的数据从 rates 移除，应该出现待查提示。这个分支别用零元占位。

想用门店自己的数据重跑，先看[房型和余量怎么设置](https://www.shoubianjiudian.com/doc/dan/room-types.html)，把两个入住日换成实际营业日。
