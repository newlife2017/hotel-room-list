# 酒店订房小程序房型列表与套餐报价 · uni-app Vue 3 组件源码

[手边酒店](https://www.shoubianjiudian.com/)提供的独立前端示例。用房型卡片选套餐，切换门市价和金卡价，展开逐晚费用。

[在线演示](https://www.shoubianjiudian.com/tool/hotel-room-list/)

| 首屏房源 | 含早明细 | 跨晚余量 |
|:---:|:---:|:---:|
| ![首屏房源](docs/01.jpg) | ![含早明细](docs/02.jpg) | ![跨晚余量](docs/03.jpg) |

## 先试一个场景

用 HBuilderX 打开解压后包含 `manifest.json` 和 `pages.json` 的目录，选择运行到浏览器。页面底部可重置，也可展开「查看事件」读最近五次回传。示例无需配置账号或接口。

1. 点主图右下角切换外景和房间。打开「展示设置」，取消竹庭双床房，再把它勾回来。
2. 选沐光湖景大床房，保持金卡和一间一晚。切到双早，房费从 268 元变为 306 元。
3. 点入住日，晚数和间数各加一。第二晚只剩一间，大床房会提示具体日期。

首页名单控制房型能否出现，日期和间数决定客人能否选它。示例中的专属房价不再打九折。

## 接到已有项目

已有 uni-app Vue 3 页面可复制整个 `components/shoubian-roomlist/`。用下方代码试跑时，再从示例工程复制 `pages/index/demo.js` 和 `static/` 里的配图，保持相对路径。把这段放进 `pages/index/index.vue`。

```vue
<template>
  <shoubian-roomlist :model="model" @change="logChange" @confirm="receive" />
</template>
<script setup>
import ShoubianRoomlist from '@/components/shoubian-roomlist/shoubian-roomlist.vue'
import { makeDemo } from './demo.js'

const model = makeDemo()
function logChange(value) { console.log('change', value) }
function receive(value) { console.log('confirm', value) }
</script>
```

- `model` 必传。gallery 至少一张图，rooms 提供房型、房价和逐日余量。featured 是允许出现在首页的房型 ID。每个房型的 rates 用 YYYY-MM-DD 作键，price 单位分，left 单位间，vip 留空时金卡按九折试算。
- `change` 用于观察选期、间数、筛选条件、会员身份和首页展示名单。
- `confirm` 返回 roomId、start、end、nights、qty、member、breakfast 和 total。提交前仍要让服务端按会员身份重新报价、占房。

用 `published` 和 `featured` 分别控制发布状态与首页名单。`rates` 每天都要给出房价和余量。省略 `vip` 才使用示例折扣，`breakfast` 是双早每间每晚的加价，单位分。界面可试 1 至 3 间、1 至 7 晚。

需要切换门店或刷新数据时，传入新的完整对象。示例页用 `key` 重建组件来重置临时状态。

## 复现与测试

在仓库根目录用 Node.js 20 或更新版本运行 `npm test`。测试直接调用本地规则函数，不依赖网络，也不用安装测试框架。

- [酒店订房小程序连住报价测试，退房日满房还能订前两晚吗？](docs/regression.md)
- [酒店预订小程序怎么接房型列表接口？从首页展示到会员价](docs/integration.md)
- [单店房型与房量设置](https://www.shoubianjiudian.com/doc/dan/room-types.html)

已在 uni-app Vue 3 编译器 5.34 下构建，H5 实测通过，微信小程序完成编译。未做微信真机或生产接口联调。

## 许可

独立组件与示例代码按 [MIT](LICENSE) 许可提供。截图来自本地示例，酒店名称、图片、房态和订单用于演示。请用自己的图片和业务数据接入。这里没有商业系统后台或真实交易服务。
