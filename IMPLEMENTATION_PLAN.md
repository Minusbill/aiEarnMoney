# AI 赚钱知识圈实现方案

## 1. 实现目标

第一版要做成一个能跑起来、能演示完整流程的网站，而不是只做静态页面。

MVP 功能：

- 首页介绍
- 内容流
- 会员内容预览
- 加入会员页面
- 付款登记
- 简单会员登录
- 管理后台
- 发帖
- 图片展示
- 留言提交
- 留言审核
- 会员申请审核

第一版先用 localStorage 模拟数据库。这样不需要后端、不需要服务器、不需要支付接口，能最快看到完整产品体验。

## 2. 技术选型

### MVP 本地版

- Vite
- React
- TypeScript
- Tailwind CSS
- localStorage

原因：

- 启动快
- 适合快速做产品原型
- 后续容易迁移到 Next.js/Supabase
- 本地就能完整演示

### 正式版

- Next.js
- Supabase
- Vercel
- Supabase Storage
- 邮箱验证码或邀请码登录

## 3. 页面路由

使用单页应用路由即可。

```text
/              首页
/feed          内容流
/join          加入会员
/login         登录
/admin         管理后台
```

MVP 可以使用前端状态切换模拟路由，或者使用 React Router。

## 4. 页面组件

### AppShell

全站外壳：

- 顶部导航
- 当前会员状态
- 加入会员按钮
- 登录/退出按钮

### HomePage

模块：

- 首屏价值主张
- 免费内容样例
- 会员权益
- 适合人群
- 风险说明
- 加入入口

### FeedPage

模块：

- 标签筛选
- 内容卡片列表
- 会员锁定提示
- 留言入口

### PostCard

字段：

- 标题
- 发布时间
- 标签
- 图片
- 正文
- 免费/会员标识
- 留言数量
- 留言区

逻辑：

- 如果是公开内容：全文展示
- 如果是会员内容且用户已登录：全文展示
- 如果是会员内容且用户未登录：展示摘要 + 加入会员按钮

### JoinPage

模块：

- 价格卡片
- 微信付款区域
- USDT 付款区域
- 付款登记表
- 提交成功状态

### LoginPage

MVP 登录逻辑：

- 输入邮箱
- 输入邀请码
- 如果邀请码存在且会员状态 active，则登录成功
- 登录状态保存在 localStorage

### AdminPage

模块：

- 管理员登录
- 发帖表单
- 内容管理
- 会员申请审核
- 留言审核
- 站点设置

管理员登录 MVP：

- 固定密码：`admin123`
- 后续正式版改成环境变量和真正权限系统

## 5. 数据结构

### Post

```ts
type Post = {
  id: string
  title: string
  summary: string
  content: string
  images: string[]
  tags: string[]
  visibility: 'public' | 'members'
  status: 'draft' | 'published' | 'hidden'
  pinned: boolean
  createdAt: string
  updatedAt: string
}
```

### Comment

```ts
type Comment = {
  id: string
  postId: string
  authorName: string
  authorContact: string
  content: string
  status: 'pending' | 'approved' | 'hidden'
  featured: boolean
  createdAt: string
}
```

### MembershipRequest

```ts
type MembershipRequest = {
  id: string
  twitterHandle: string
  email: string
  paymentMethod: 'wechat' | 'usdt'
  amount: string
  txHash: string
  note: string
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
}
```

### Member

```ts
type Member = {
  id: string
  email: string
  twitterHandle: string
  inviteCode: string
  status: 'active' | 'expired' | 'banned'
  expiresAt: string
  createdAt: string
}
```

### SiteSettings

```ts
type SiteSettings = {
  title: string
  tagline: string
  twitterUrl: string
  monthlyPrice: string
  yearlyPrice: string
  wechatQr: string
  usdtNetwork: string
  usdtAddress: string
}
```

## 6. localStorage Key

```text
ai-money-posts
ai-money-comments
ai-money-membership-requests
ai-money-members
ai-money-settings
ai-money-session
ai-money-admin-session
```

## 7. 默认种子数据

首次打开网站时自动写入：

### 默认帖子

1. 免费：我为什么做这个 AI 赚钱知识圈
2. 免费：普通人用 AI 赚钱的 5 个方向
3. 会员：用 AI 做内容矩阵的最小 SOP
4. 会员：如何用 AI 每月省下 20 小时
5. 会员：AI + Web3 的机会边界和避坑

### 默认会员

```text
email: demo@example.com
inviteCode: DEMO2026
status: active
```

### 默认站点配置

```text
title: AI 赚钱实验室
tagline: 每天分享 AI 时代的赚钱、省钱和能力升级方法
monthlyPrice: 19 USDT
yearlyPrice: 199 USDT
usdtNetwork: TRC20
usdtAddress: Txxxxxxxxxxxxxxxxxxxx
```

## 8. 核心交互

## 8.1 查看会员内容

```text
用户打开 /feed
  -> 判断内容 visibility
  -> 如果 public，展示全文
  -> 如果 members，检查 session
  -> 未登录则展示摘要和加入按钮
  -> 已登录且 member active，展示全文
```

## 8.2 付款申请

```text
用户打开 /join
  -> 查看微信/USDT 付款方式
  -> 填写 Twitter ID、邮箱、付款方式、金额、交易备注
  -> 提交
  -> 写入 membershipRequests，状态 pending
  -> 页面展示提交成功
```

## 8.3 管理员审核会员

```text
管理员进入 /admin
  -> 输入管理员密码
  -> 查看 pending 申请
  -> 点击通过
  -> 系统生成邀请码
  -> 新增 member
  -> request 状态变 approved
```

## 8.4 登录会员

```text
用户进入 /login
  -> 输入邮箱和邀请码
  -> 查找 members
  -> 匹配且状态 active
  -> 写入 session
  -> 跳转 /feed
```

## 8.5 发布内容

```text
管理员进入 /admin
  -> 填写标题、摘要、正文、图片 URL、标签
  -> 选择 public 或 members
  -> 发布
  -> 写入 posts
  -> /feed 展示
```

MVP 的图片可以先使用图片 URL。正式版再接上传。

## 8.6 留言审核

```text
用户在帖子下留言
  -> 写入 comments，状态 pending
  -> 前台暂不公开显示
管理员审核
  -> approved 后公开显示
  -> hidden 不显示
```

## 9. 设计细节

### 首页

首页不要做成夸张销售页，保持克制。

主文案：

```text
AI 时代，普通人怎么赚钱和省钱
每天分享 AI 工具、赚钱机会、效率工作流、案例复盘和 Web3 机会观察。
```

按钮：

- 加入会员
- 查看免费内容

### 内容卡片

每条内容像知识星球动态：

- 顶部：标签、发布时间、会员标识
- 中间：标题、正文、图片
- 底部：留言、加入会员入口

### 锁定内容

文案：

```text
这是会员内容。加入后可查看完整拆解、工具清单和执行步骤。
```

### 风险提示

底部固定显示：

```text
本站内容仅分享 AI 工具、商业思考、效率方法和机会观察，不构成投资建议、财务建议或收益承诺。
```

## 10. 文件结构

```text
.
├── package.json
├── index.html
├── src
│   ├── main.tsx
│   ├── App.tsx
│   ├── styles.css
│   ├── data
│   │   └── seed.ts
│   ├── lib
│   │   ├── storage.ts
│   │   └── types.ts
│   └── components
│       ├── AppShell.tsx
│       ├── HomePage.tsx
│       ├── FeedPage.tsx
│       ├── JoinPage.tsx
│       ├── LoginPage.tsx
│       ├── AdminPage.tsx
│       ├── PostCard.tsx
│       └── TagFilter.tsx
```

## 11. 迁移到正式版

### localStorage -> Supabase

替换点：

- `storage.ts` 改成 Supabase API
- Post 图片 URL 改成 Storage 上传后返回 URL
- session 改成 Supabase Auth 或自定义 token

### 手动支付仍然保留

正式版也可以先继续手动审核微信和 USDT。

后续增强：

- USDT 链上监听
- 邮件通知
- 会员过期提醒
- Stripe 或 Lemon Squeezy 支付

## 12. 开发验收清单

- 首页能清楚表达产品定位
- `/feed` 能看到免费和会员内容
- 未登录时会员内容被锁定
- 使用 `demo@example.com` + `DEMO2026` 可登录
- 登录后能查看会员全文
- `/join` 能提交付款申请
- `/admin` 输入 `admin123` 可进入
- 管理员能发新帖子
- 管理员能审核会员申请
- 管理员能审核留言
- 页面在手机和桌面都能正常显示

## 13. 后续产品增强

第二版可以做：

- 内容搜索
- 标签详情页
- 会员专属评论
- 图片上传
- 邮件通知
- 会员到期时间
- 内容收藏
- 精华区
- Twitter/X 内容嵌入
- 每周精选邮件

第三版可以做：

- 自动 USDT 付款识别
- 推荐返佣系统
- 多语言内容
- AI 总结会员问答
- 私密 Discord/Telegram 联动
- 付费专栏分层
