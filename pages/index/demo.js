import cove from '../../static/cove.jpg'
import lobby from '../../static/lobby.jpg'
import king from '../../static/king.jpg'
import twin from '../../static/twin.jpg'
import suite from '../../static/suite.jpg'
import { dates, today, week } from '../../components/shoubian-roomlist/days.js'
export function makeDemo() {
  const start = today(),
    days = dates(start, 21)
  function room(id, title, pic, type, detail, price, vip, stocks, breakfast) {
    const rates = {}
    days.forEach((day, i) => {
      rates[day] = {
        price: price + (['周五', '周六'].includes(week(day)) ? 4000 : 0),
        left: stocks[i % stocks.length],
      }
    })
    return { id, title, pic, type, detail, published: true, vip, rates, breakfast }
  }
  return {
    name: '栖湖山居',
    subtitle: '湖畔度假酒店',
    location: '湖畔路 18 号 · 临湖步道旁',
    start,
    featured: ['lake', 'garden', 'family'],
    gallery: [
      { pic: cove, label: '湖畔夜景' },
      { pic: lobby, label: '观景大堂' },
      { pic: king, label: '湖景客房' },
    ],
    rooms: [
      room(
        'lake',
        '沐光湖景大床房',
        king,
        '大床',
        '38㎡ · 1.8 米床 · 2 人',
        36000,
        26800,
        [3, 1, 0, 2, 3, 3, 2],
        3800
      ),
      room(
        'garden',
        '竹庭双床房',
        twin,
        '双床',
        '32㎡ · 双床 · 2 人',
        29800,
        null,
        [1, 0, 2, 3, 2, 1, 2],
        3000
      ),
      room(
        'family',
        '暖阳亲子套房',
        suite,
        '亲子',
        '55㎡ · 一大一小 · 3 人',
        48800,
        41800,
        [0, 2, 1, 2, 2, 2, 1],
        4600
      ),
    ],
  }
}
