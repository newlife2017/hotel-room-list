<template>
  <view class="sb lodge">
    <view class="panorama" @touchstart="begin" @touchend="swipe">
      <image class="landscape" :src="hero.pic" mode="aspectFill" :alt="hero.label" />
      <view class="shade"></view>
      <view class="over">
        <view class="cap">QUIET LAKE / STAY</view>
        <view class="hotel">{{ model.name }}</view>
        <view class="addr">{{ model.location }}</view>
      </view>
      <button class="gallery" aria-label="下一张酒店照片" @click="next(1)">
        <view class="photos"></view>
        {{ slide + 1 }} / {{ model.gallery.length }}
      </button>
      <view class="dots">
        <button
          v-for="(item, i) in model.gallery"
          :key="item.label"
          :aria-label="item.label"
          class="dot"
          :class="{ active: slide === i }"
          @click="slide = i"
        ></button>
      </view>
    </view>
    <view class="inset wrap-body">
      <view ref="queryRef" class="card query">
        <view class="between">
          <button class="check left" @click="panel = panel === 'dates' ? '' : 'dates'">
            <view class="note">入住 · {{ week(start) }}</view>
            <view class="day">{{ md(start) }}</view>
          </button>
          <view class="bridge">
            <text class="pill">{{ nights }} 晚</text>
          </view>
          <button class="check left" @click="panel = panel === 'dates' ? '' : 'dates'">
            <view class="note">离店 · {{ week(end) }}</view>
            <view class="day">{{ md(end) }}</view>
          </button>
          <button class="rooms-count" @click="panel = panel === 'dates' ? '' : 'dates'">
            {{ qty }} 间
            <text class="accent">⌄</text>
          </button>
        </view>
        <view v-if="panel === 'dates'" class="divider">
          <view class="between">
            <view class="bold">选择入住日</view>
            <button class="link" @click="panel = ''">完成</button>
          </view>
          <view class="strip">
            <button
              v-for="date in days"
              :key="date"
              class="date"
              :class="{ on: date === start }"
              @click="selectStart(date)"
            >
              <view>{{ week(date) }}</view>
              <view class="bold">{{ Number(date.slice(-2)) }}</view>
            </button>
          </view>
          <view class="between gap">
            <text>连住晚数</text>
            <view class="stepper">
              <button :disabled="nights === 1" @click="nights--">−</button>
              <text>{{ nights }}</text>
              <button :disabled="nights === 7" @click="nights++">＋</button>
            </view>
            <text>间数</text>
            <view class="stepper">
              <button :disabled="qty === 1" @click="qty--">−</button>
              <text>{{ qty }}</text>
              <button :disabled="qty === 3" @click="qty++">＋</button>
            </view>
          </view>
        </view>
        <view class="between divider">
          <view class="row">
            <view class="member-symbol">◇</view>
            <view class="bold">{{ member ? '金卡会员价' : '普通预订' }}</view>
          </view>
          <button class="switch" :class="{ on: member }" @click="member = !member">
            {{ member ? '切回门市价' : '查看金卡价' }}
            <text>›</text>
          </button>
        </view>
      </view>
      <view class="between section">
        <view class="hd">挑一间喜欢的房</view>
        <button class="link setup" @click="panel = panel === 'manage' ? '' : 'manage'">
          展示设置
          <text>›</text>
        </button>
      </view>
      <view v-if="panel === 'manage'" class="card settings">
        <view class="note">勾选首页要展示的房型。房量为零时仍保留卡片。</view>
        <button
          v-for="r in model.rooms"
          :key="r.id"
          class="between full setting"
          @click="toggle(r.id)"
        >
          <text>{{ r.title }}</text>
          <text class="badge">{{ featured.includes(r.id) ? '已展示 ✓' : '未展示' }}</text>
        </button>
      </view>
      <view class="chips filters">
        <button
          v-for="t in filters"
          :key="t"
          class="chip"
          :class="{ on: filter === t }"
          @click="filter = t"
        >
          {{ t }}
        </button>
      </view>
      <view v-if="!list.length" class="card tc sub gap">
        当前条件下没有房型
        <view><button class="link" @click="allRooms">恢复展示全部</button></view>
      </view>
      <view v-for="r in list" :key="r.id" class="card listing">
        <view class="row mainrow">
          <button class="photo-btn" :aria-label="'查看' + r.title" @click="expand(r.id)">
            <image class="roompic" :src="r.pic" :alt="r.title" mode="aspectFill" />
            <text class="photo-tag">{{ r.type }}</text>
          </button>
          <view class="col">
            <view class="bold room-name">{{ r.title }}</view>
            <view class="note">{{ r.detail }}</view>
            <view v-if="r.quote.ok" class="row small-gap">
              <text class="badge">{{ r.quote.kind }}</text>
              <text class="note">余 {{ r.quote.left }} 间</text>
            </view>
            <view v-else class="unavailable small-gap">{{ r.quote.reason }}</view>
            <view class="between small-gap">
              <view v-if="r.quote.ok" class="money">
                <text class="yen">¥</text>
                {{ money(r.quote.total) }}
                <text class="unit">/ 共{{ nights }}晚</text>
              </view>
              <text v-else class="note">可改日期查看</text>
              <button
                :class="r.quote.ok ? 'book' : 'change'"
                @click="r.quote.ok ? expand(r.id) : editDate()"
              >
                {{ r.quote.ok ? (opened === r.id ? '收起' : '选房') : '改期' }}
              </button>
            </view>
          </view>
        </view>
        <view v-if="opened === r.id && r.quote.ok" class="divider detail">
          <view class="tabs">
            <button class="tab" :class="{ on: !meal }" @click="meal = false">纯住宿</button>
            <button class="tab" :class="{ on: meal }" @click="meal = true">
              双早 +¥{{ money(r.breakfast) }} / 间夜
            </button>
          </view>
          <view class="note gap">
            {{ r.quote.kind }} · {{ qty }} 间 · {{ nights }} 晚{{ meal ? ' · 含双早' : '' }}
          </view>
          <view v-for="line in r.quote.lines" :key="line.date" class="between small-gap">
            <text>{{ md(line.date) }} {{ week(line.date) }}</text>
            <text>¥{{ money(line.cents) }}</text>
          </view>
          <view class="between divider">
            <view>
              <view v-if="r.quote.cut > 0" class="note">会员共省 ¥{{ money(r.quote.cut) }}</view>
              <text>合计</text>
              <text class="money">¥{{ money(r.quote.total) }}</text>
            </view>
            <button class="primary" @click="choose(r)" :disabled="!!saved">
              {{ saved ? '已选好' : '确认选择' }}
            </button>
          </view>
          <view v-if="saved" class="done gap">{{ saved }} · 仅生成选房信息</view>
        </view>
      </view>
      <view class="note tc gap">总价按所选间数和晚数计算，未含押金。</view>
    </view>
  </view>
</template>
<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { quote, visibleRooms } from './logic.js'
import { dates, shift, md, money, week } from './days.js'
const props = defineProps({ model: { type: Object, required: true } })
const emit = defineEmits(['change', 'confirm'])
const queryRef = ref(null)
const slide = ref(0),
  panel = ref(''),
  filter = ref('全部'),
  featured = ref([]),
  start = ref(''),
  qty = ref(1),
  nights = ref(1),
  member = ref(true),
  opened = ref(''),
  meal = ref(false),
  saved = ref('')
const hero = computed(() => props.model.gallery[slide.value])
const days = computed(() => dates(props.model.start, 7))
const end = computed(() => shift(start.value, nights.value))
const filters = computed(() => ['全部', ...new Set(props.model.rooms.map((r) => r.type))])
const params = computed(() => ({
  start: start.value,
  nights: nights.value,
  qty: qty.value,
  member: member.value,
}))
const list = computed(() =>
  visibleRooms(props.model, featured.value, filter.value).map((r) => ({
    ...r,
    quote: quote(r, { ...params.value, breakfast: r.id === opened.value && meal.value }),
  }))
)
watch(
  () => props.model,
  (m) => {
    start.value = m.start
    featured.value = [...m.featured]
    slide.value = 0
    panel.value = ''
    filter.value = '全部'
    opened.value = ''
    qty.value = nights.value = 1
    member.value = true
    meal.value = false
    saved.value = ''
  },
  { immediate: true }
)
watch([params, filter, featured], () => {
  opened.value = ''
  saved.value = ''
  meal.value = false
  emit('change', { ...params.value, filter: filter.value, featured: [...featured.value] })
})
watch(meal, () => {
  saved.value = ''
})
let x = 0
function begin(e) {
  x = e.touches[0].clientX
}
function swipe(e) {
  const delta = e.changedTouches[0].clientX - x
  if (Math.abs(delta) > 45) next(delta < 0 ? 1 : -1)
}
function next(step) {
  const len = props.model.gallery.length
  slide.value = (slide.value + step + len) % len
}
function toggle(id) {
  featured.value = featured.value.includes(id)
    ? featured.value.filter((i) => i !== id)
    : [...featured.value, id]
}
function selectStart(d) {
  start.value = d
}
function allRooms() {
  filter.value = '全部'
  featured.value = props.model.rooms.map((r) => r.id)
}
function expand(id) {
  opened.value = opened.value === id ? '' : id
  meal.value = false
  saved.value = ''
  panel.value = ''
}
function editDate() {
  // 从列表底部点改期，也能回到日期栏。小程序用宿主页的滚动接口。
  nextTick(() => {
    const el = queryRef.value?.$el || queryRef.value
    if (typeof el?.scrollIntoView === 'function') el.scrollIntoView({ block: 'start' })
    else if (typeof uni !== 'undefined' && typeof uni.pageScrollTo === 'function')
      uni.pageScrollTo({ scrollTop: 0, duration: 180 })
  })
  panel.value = 'dates'
  opened.value = ''
  saved.value = ''
}
function choose(r) {
  if (saved.value || !r.quote.ok) return
  saved.value = r.title + ' · ' + md(start.value) + '入住'
  emit('confirm', {
    ...params.value,
    end: end.value,
    roomId: r.id,
    breakfast: meal.value,
    total: r.quote.total,
  })
}
</script>
<style scoped>
@import './base.css';
.panorama {
  height: 224px;
  position: relative;
  color: white;
  background: #234951;
  overflow: hidden;
}
.sb .landscape,
.shade {
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
}
.shade {
  background: linear-gradient(180deg, rgba(9, 29, 35, 0.08) 22%, rgba(5, 24, 32, 0.78) 99%);
}
.over {
  position: absolute;
  left: 20px;
  bottom: 46px;
}
.hotel {
  font-size: 28px;
  font-family: 'Songti SC', STSong, serif;
  font-weight: 750;
  letter-spacing: 3px;
  line-height: 1.5;
}
.addr {
  font-size: 12px;
  opacity: 0.94;
}
.sb .gallery {
  position: absolute;
  display: flex;
  align-items: center;
  gap: 6px;
  right: 16px;
  bottom: 48px;
  padding: 8px 10px;
  font-size: 12px;
  line-height: 1;
  background: rgba(0, 10, 15, 0.48);
  border: 1px solid #ffffff54;
  border-radius: 16px;
}
.photos {
  width: 12px;
  height: 10px;
  border: 1px solid white;
  box-shadow:
    -2px 2px 0 -1px #354849,
    -3px 3px 0 -1px white;
  border-radius: 2px;
}
.dots {
  display: flex;
  position: absolute;
  right: 16px;
  top: 40px;
  gap: 3px;
}
.sb .dot {
  width: 18px;
  height: 26px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.dot:before {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 6px;
  background: #ffffff99;
}
.dot.active:before {
  width: 18px;
  background: #fff;
}
.wrap-body {
  position: relative;
  margin-top: -29px;
}
.sb .query {
  box-shadow: 0 5px 18px rgba(20, 55, 43, 0.08);
  padding-bottom: 12px;
}
.sb .day {
  font-weight: 690;
  letter-spacing: -0.5px;
  font-size: 18px;
  line-height: 1.6;
}
.sb .check {
  min-width: 60px;
}
.bridge {
  white-space: nowrap;
}
.sb .rooms-count {
  font-size: 15px;
  font-weight: 650;
  border-left: 1px solid var(--line);
  padding: 8px 0 8px 12px;
}
.strip {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 3px;
}
.sb .date {
  font-size: 11px;
  border-radius: 9px;
  padding: 6px 0;
  background: #f3f6f7;
}
.date .bold {
  font-size: 16px;
}
.sb .date.on {
  background: var(--accent);
  color: #fff;
}
.member-symbol {
  width: 23px;
  height: 23px;
  text-align: center;
  background: linear-gradient(135deg, #284b43, #102e27);
  color: #f9ddae;
  border-radius: 7px;
  font-size: 18px;
  line-height: 21px;
}
.sb .switch {
  font-size: 13px;
  color: var(--accent);
  background: var(--soft);
  padding: 7px 12px;
  border-radius: 30px;
  font-weight: 600;
}
.sb .switch.on {
  color: #6d4b2c;
  background: #fbf3e2;
}
.section {
  margin: 13px 2px 7px;
}
.sb .filters .chip {
  padding: 6px 16px;
  min-height: 32px;
}
.sb .listing {
  padding: 12px;
  margin-top: 10px;
}
.sb .mainrow {
  align-items: stretch;
  gap: 13px;
}
.sb .photo-btn {
  width: 34%;
  min-height: 115px;
  overflow: hidden;
  border-radius: 12px;
}
.sb .roompic {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}
.photo-tag {
  position: absolute;
  bottom: 6px;
  left: 6px;
  background: #16251ca6;
  color: white;
  font-size: 11px;
  padding: 3px 7px;
  border-radius: 6px;
}
.room-name {
  font-size: 16px;
}
.sb .book,
.sb .change {
  flex-shrink: 0;
  white-space: nowrap;
  padding: 7px 14px;
  background: var(--accent);
  border-radius: 10px;
  font-size: 13px;
  color: #fff;
  font-weight: 650;
}
.sb .change {
  color: var(--accent);
  background: var(--soft);
}
.sb .listing .money {
  min-width: 0;
  overflow-wrap: anywhere;
}
.unit {
  display: inline-block;
  white-space: nowrap;
  font-size: 11px;
  font-weight: 450;
  color: #78828a;
  letter-spacing: 0;
}
.unavailable {
  color: #a64325;
  font-size: 13px;
}
.sb .setting {
  padding: 8px 0;
  min-height: 39px;
}
.sb .settings {
  margin: 6px auto 10px;
}
@media (max-width: 379px) {
  .sb .day {
    font-size: 16px;
  }
  .sb .rooms-count {
    padding-left: 6px;
  }
  .sb .filters .chip {
    padding: 6px 13px;
  }
  .sb .listing {
    padding: 10px;
  }
  .sb .mainrow {
    gap: 9px;
  }
  .sb .book,
  .sb .change {
    padding: 7px 11px;
  }
  .sb .money {
    font-size: 20px;
  }
  .sb .room-name {
    font-size: 15px;
  }
  .sb .unit {
    font-size: 10px;
  }
  .sb .stepper {
    gap: 1px;
  }
  .sb .stepper button {
    width: 27px;
    height: 27px;
  }
  .sb .detail .tab {
    font-size: 12px;
  }
}
</style>
