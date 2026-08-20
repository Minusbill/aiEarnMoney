const STORAGE_KEYS = {
  posts: "ai-money-posts",
  comments: "ai-money-comments",
  requests: "ai-money-membership-requests",
  members: "ai-money-members",
  settings: "ai-money-settings",
  session: "ai-money-session",
  admin: "ai-money-admin-session",
};

const ADMIN_PASSWORD = "admin123";

const state = {
  route: location.hash.replace("#", "") || "/",
  tag: "全部",
  adminTab: "publish",
  expandedPostId: null,
  notice: "",
};

const uid = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;

const nowIso = () => new Date().toISOString();

const formatDate = (iso) => {
  const date = new Date(iso);
  return `${date.getFullYear()}.${String(date.getMonth() + 1).padStart(2, "0")}.${String(
    date.getDate()
  ).padStart(2, "0")}`;
};

const addMonths = (count) => {
  const date = new Date();
  date.setMonth(date.getMonth() + count);
  return date.toISOString();
};

const escapeHtml = (value) =>
  String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const nl2br = (value) => escapeHtml(value).replaceAll("\n", "<br />");

const getJson = (key, fallback) => {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
};

const setJson = (key, value) => localStorage.setItem(key, JSON.stringify(value));

const seedPosts = [
  {
    id: "seed-why",
    title: "我为什么做这个 AI 赚钱知识圈",
    summary: "这里不卖暴富梦，只记录 AI 如何帮助普通人省钱、赚钱、提升效率。",
    content:
      "AI 时代最大的变化不是工具变多，而是个人可以用更低成本完成过去需要团队才能完成的事。\n\n这个知识圈会每天分享我看到的机会、踩过的坑、可复用的工作流，以及哪些事值得做、哪些事不要碰。\n\n我会尽量把内容写成能执行的步骤，而不是只讲概念。",
    images: [
      "https://images.unsplash.com/photo-1677442136019-21780ecad995?auto=format&fit=crop&w=1200&q=80",
    ],
    tags: ["AI思考", "公开"],
    visibility: "public",
    status: "published",
    pinned: true,
    createdAt: "2026-05-27T08:00:00.000Z",
    updatedAt: "2026-05-27T08:00:00.000Z",
  },
  {
    id: "seed-five",
    title: "普通人用 AI 赚钱的 5 个方向",
    summary: "内容、自动化、获客、交付、工具化，是最适合个人起步的五条路。",
    content:
      "我现在最看好的五个方向：\n\n1. AI 内容生产：帮商家做图文、短视频脚本、账号矩阵。\n2. AI 自动化：帮小团队把重复流程自动化，节省人工。\n3. AI 获客：用 AI 做线索整理、私信脚本、邮件触达。\n4. AI 交付：把咨询、设计、文案、客服的交付速度提高。\n5. AI 工具化：把一个具体流程做成小工具，卖订阅或服务。\n\n不要一开始追求大平台，先找一个小场景，把结果做出来。",
    images: [],
    tags: ["AI赚钱", "公开", "方法论"],
    visibility: "public",
    status: "published",
    pinned: false,
    createdAt: "2026-05-28T08:00:00.000Z",
    updatedAt: "2026-05-28T08:00:00.000Z",
  },
  {
    id: "seed-content-matrix",
    title: "会员：用 AI 做内容矩阵的最小 SOP",
    summary: "把一个选题扩展成 30 条内容，适合 Twitter、公众号、小红书和 LinkedIn。",
    content:
      "这个 SOP 的关键不是批量洗稿，而是把一个真实观点拆成不同平台能消费的表达。\n\n步骤：\n1. 先写一个 300 字核心观点。\n2. 让 AI 拆成 10 个标题角度：争议、教程、清单、案例、避坑、工具、复盘、对比、预测、故事。\n3. 每个角度生成一个短内容版本和一个长内容版本。\n4. 人工加入真实经历、数字、截图和判断。\n5. 每天发 3 条，连续测试 10 天。\n\n成本：每月几十美元工具成本。\n适合：个人 IP、咨询服务、工具推广、联盟营销。\n风险：不要完全自动发，平台会识别低质量内容。",
    images: [
      "https://images.unsplash.com/photo-1499750310107-5fef28a66643?auto=format&fit=crop&w=1200&q=80",
    ],
    tags: ["会员", "内容创作", "SOP"],
    visibility: "members",
    status: "published",
    pinned: true,
    createdAt: "2026-05-29T08:00:00.000Z",
    updatedAt: "2026-05-29T08:00:00.000Z",
  },
  {
    id: "seed-save-time",
    title: "会员：如何用 AI 每月省下 20 小时",
    summary: "先别想着赚大钱，很多人第一笔 AI 收益其实来自省时间。",
    content:
      "最容易落地的不是做新项目，而是把你现在每周重复做的事交给 AI。\n\n建议先列出 10 个重复动作：写邮件、整理会议纪要、客服回复、数据归类、素材命名、竞品分析、内容改写、日报周报、报价单、FAQ。\n\n然后按两个标准排序：\n1. 每周耗时超过 1 小时。\n2. 判断标准清晰，不需要复杂人情判断。\n\n先自动化前三个，就能明显省时间。",
    images: [],
    tags: ["AI省钱", "效率", "会员"],
    visibility: "members",
    status: "published",
    pinned: false,
    createdAt: "2026-05-30T08:00:00.000Z",
    updatedAt: "2026-05-30T08:00:00.000Z",
  },
  {
    id: "seed-web3",
    title: "会员：AI + Web3 的机会边界",
    summary: "可以研究链上数据、工具、自动化和信息差，但不要做喊单和收益承诺。",
    content:
      "AI + Web3 我只建议看四类机会：\n\n1. 链上数据分析：把复杂地址行为转成可读报告。\n2. 信息自动化：监控项目公告、治理提案、空投规则变化。\n3. 开发工具：帮项目方做文档、Bot、Dashboard。\n4. 内容解释：把英文技术和生态信息转成普通人能懂的中文。\n\n不要碰：代投、喊单、保本、合约带单、虚假空投。",
    images: [
      "https://images.unsplash.com/photo-1639762681057-408e52192e55?auto=format&fit=crop&w=1200&q=80",
    ],
    tags: ["Web3", "避坑", "会员"],
    visibility: "members",
    status: "published",
    pinned: false,
    createdAt: "2026-05-31T08:00:00.000Z",
    updatedAt: "2026-05-31T08:00:00.000Z",
  },
];

const seedMembers = [
  {
    id: "member-demo",
    email: "demo@example.com",
    twitterHandle: "@demo",
    inviteCode: "DEMO2026",
    status: "active",
    expiresAt: "2027-05-31T00:00:00.000Z",
    createdAt: "2026-05-31T00:00:00.000Z",
  },
];

const seedComments = [
  {
    id: "comment-seed-1",
    postId: "seed-five",
    authorName: "早鸟会员",
    authorContact: "@early",
    content: "内容矩阵这个方向我试过，最难的是坚持和选题。希望多分享可复用模板。",
    status: "approved",
    featured: true,
    createdAt: "2026-05-30T10:00:00.000Z",
  },
];

const defaultSettings = {
  title: "AI 赚钱实验室",
  tagline: "每天分享 AI 时代的赚钱、省钱和能力升级方法",
  twitterUrl: "https://x.com/yourhandle",
  monthlyPrice: "19 USDT / ¥139",
  yearlyPrice: "199 USDT / ¥1399",
  earlyBirdPrice: "299 USDT 早鸟终身",
  wechatQr: "",
  usdtNetwork: "TRC20",
  usdtAddress: "Txxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx",
};

function initStorage() {
  if (!localStorage.getItem(STORAGE_KEYS.posts)) setJson(STORAGE_KEYS.posts, seedPosts);
  if (!localStorage.getItem(STORAGE_KEYS.comments)) setJson(STORAGE_KEYS.comments, seedComments);
  if (!localStorage.getItem(STORAGE_KEYS.requests)) setJson(STORAGE_KEYS.requests, []);
  if (!localStorage.getItem(STORAGE_KEYS.members)) setJson(STORAGE_KEYS.members, seedMembers);
  if (!localStorage.getItem(STORAGE_KEYS.settings)) setJson(STORAGE_KEYS.settings, defaultSettings);
}

const store = {
  posts: () => getJson(STORAGE_KEYS.posts, []),
  comments: () => getJson(STORAGE_KEYS.comments, []),
  requests: () => getJson(STORAGE_KEYS.requests, []),
  members: () => getJson(STORAGE_KEYS.members, []),
  settings: () => getJson(STORAGE_KEYS.settings, defaultSettings),
  session: () => getJson(STORAGE_KEYS.session, null),
  admin: () => getJson(STORAGE_KEYS.admin, null),
  savePosts: (value) => setJson(STORAGE_KEYS.posts, value),
  saveComments: (value) => setJson(STORAGE_KEYS.comments, value),
  saveRequests: (value) => setJson(STORAGE_KEYS.requests, value),
  saveMembers: (value) => setJson(STORAGE_KEYS.members, value),
  saveSettings: (value) => setJson(STORAGE_KEYS.settings, value),
};

function isMemberActive() {
  const session = store.session();
  if (!session) return false;
  const member = store.members().find((item) => item.id === session.memberId);
  if (!member || member.status !== "active") return false;
  return new Date(member.expiresAt).getTime() > Date.now();
}

function getCurrentMember() {
  const session = store.session();
  if (!session) return null;
  return store.members().find((item) => item.id === session.memberId) || null;
}

function isAdmin() {
  const admin = store.admin();
  return Boolean(admin && admin.active);
}

function setRoute(route) {
  state.route = route;
  location.hash = route;
  window.scrollTo({ top: 0, behavior: "smooth" });
  render();
}

function getPublishedPosts() {
  return store
    .posts()
    .filter((post) => post.status === "published")
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || new Date(b.createdAt) - new Date(a.createdAt));
}

function getAllTags() {
  const tags = new Set(["全部"]);
  getPublishedPosts().forEach((post) => post.tags.forEach((tag) => tags.add(tag)));
  return Array.from(tags);
}

function getVisibleComments(postId, includePending = false) {
  return store
    .comments()
    .filter((comment) => comment.postId === postId)
    .filter((comment) => includePending || comment.status === "approved")
    .sort((a, b) => Number(b.featured) - Number(a.featured) || new Date(a.createdAt) - new Date(b.createdAt));
}

function AppShell(content) {
  const settings = store.settings();
  const member = getCurrentMember();
  const memberActive = isMemberActive();

  return `
    <header class="site-header">
      <button class="brand" data-route="/">
        <span class="brand-mark">AI</span>
        <span>
          <strong>${escapeHtml(settings.title)}</strong>
          <small>${escapeHtml(settings.tagline)}</small>
        </span>
      </button>
      <nav class="nav">
        <button data-route="/feed">内容流</button>
        <button data-route="/join">加入会员</button>
        <button data-route="/admin">后台</button>
        ${
          memberActive
            ? `<button class="nav-pill" data-action="logout">会员：${escapeHtml(member.twitterHandle || member.email)}</button>`
            : `<button class="nav-pill" data-route="/login">登录</button>`
        }
      </nav>
    </header>
    ${state.notice ? `<div class="notice">${escapeHtml(state.notice)}</div>` : ""}
    <main>${content}</main>
    <footer class="footer">
      <div>
        <strong>${escapeHtml(settings.title)}</strong>
        <p>本站内容仅分享 AI 工具、商业思考、效率方法和机会观察，不构成投资建议、财务建议或收益承诺。</p>
      </div>
      <button data-route="/join">加入会员</button>
    </footer>
  `;
}

function HomePage() {
  const settings = store.settings();
  const samples = getPublishedPosts().slice(0, 3);
  return AppShell(`
    <section class="hero">
      <div class="hero-content">
        <p class="eyebrow">Twitter/X 引流 · 私密知识圈 · 每日更新</p>
        <h1>AI 时代，普通人怎么赚钱和省钱</h1>
        <p class="hero-copy">
          每天分享 AI 工具、赚钱机会、效率工作流、案例复盘和 Web3 机会观察。功能保持简单，重点是持续输出可执行的判断。
        </p>
        <div class="hero-actions">
          <button class="primary" data-route="/join">加入会员</button>
          <button class="secondary" data-route="/feed">先看免费内容</button>
        </div>
        <div class="proof-grid">
          <div><strong>每日</strong><span>AI 思考和机会</span></div>
          <div><strong>手动</strong><span>微信 / USDT 收费</span></div>
          <div><strong>私密</strong><span>邀请码会员区</span></div>
        </div>
      </div>
      <aside class="hero-panel">
        <span class="panel-label">今日分享格式</span>
        <h2>一条内容必须能执行</h2>
        <ul class="check-list">
          <li>适合谁</li>
          <li>怎么做</li>
          <li>需要什么工具</li>
          <li>成本和周期</li>
          <li>机会和风险</li>
        </ul>
      </aside>
    </section>

    <section class="section">
      <div class="section-title">
        <p class="eyebrow">Content</p>
        <h2>内容样例</h2>
      </div>
      <div class="sample-grid">
        ${samples.map((post) => MiniPost(post)).join("")}
      </div>
    </section>

    <section class="section two-column">
      <div>
        <p class="eyebrow">Membership</p>
        <h2>会员获得什么</h2>
        <div class="feature-list">
          ${[
            "每日 AI 赚钱和省钱观察",
            "工具、模板、SOP 和案例复盘",
            "AI + Web3 的机会边界和避坑",
            "会员内容流和精选留言",
          ]
            .map((text) => `<div><span></span>${text}</div>`)
            .join("")}
        </div>
      </div>
      <div class="price-card">
        <p>当前价格</p>
        <h3>${escapeHtml(settings.monthlyPrice)}</h3>
        <span>年费：${escapeHtml(settings.yearlyPrice)}</span>
        <button class="primary full" data-route="/join">查看加入方式</button>
      </div>
    </section>

    <section class="section audience">
      <div class="section-title">
        <p class="eyebrow">For Who</p>
        <h2>适合这些人</h2>
      </div>
      <div class="audience-grid">
        ${["个人副业", "内容创作者", "自由职业者", "小团队老板", "Web3 从业者", "想用 AI 省时间的人"]
          .map((item) => `<div>${item}</div>`)
          .join("")}
      </div>
    </section>
  `);
}

function MiniPost(post) {
  return `
    <article class="mini-post">
      <div class="tag-row">${post.tags.slice(0, 3).map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}</div>
      <h3>${escapeHtml(post.title)}</h3>
      <p>${escapeHtml(post.summary)}</p>
      <button data-route="/feed">查看内容流</button>
    </article>
  `;
}

function FeedPage() {
  const tags = getAllTags();
  const memberActive = isMemberActive();
  let posts = getPublishedPosts();
  if (state.tag !== "全部") posts = posts.filter((post) => post.tags.includes(state.tag));

  return AppShell(`
    <section class="page-head">
      <div>
        <p class="eyebrow">Feed</p>
        <h1>每日 AI 赚钱和省钱内容流</h1>
        <p>像知识星球一样按时间阅读。免费内容公开，会员内容登录后可查看全文。</p>
      </div>
      <div class="status-card ${memberActive ? "active" : ""}">
        <span>${memberActive ? "会员已登录" : "访客模式"}</span>
        <strong>${memberActive ? "可查看全部内容" : "会员内容仅预览"}</strong>
      </div>
    </section>

    <section class="feed-layout">
      <aside class="filter-card">
        <h2>标签</h2>
        <div class="tag-filter">
          ${tags
            .map(
              (tag) =>
                `<button class="${state.tag === tag ? "selected" : ""}" data-tag="${escapeHtml(tag)}">${escapeHtml(
                  tag
                )}</button>`
            )
            .join("")}
        </div>
        <div class="side-note">
          <strong>演示会员</strong>
          <span>邮箱：demo@example.com</span>
          <span>邀请码：DEMO2026</span>
        </div>
      </aside>
      <div class="post-list">
        ${posts.length ? posts.map((post) => PostCard(post)).join("") : EmptyState("没有匹配的内容")}
      </div>
    </section>
  `);
}

function PostCard(post) {
  const memberActive = isMemberActive();
  const locked = post.visibility === "members" && !memberActive;
  const comments = getVisibleComments(post.id);
  const expanded = state.expandedPostId === post.id;
  const visibleComments = expanded ? comments : comments.slice(0, 2);
  const contentHtml = locked ? nl2br(post.summary) : nl2br(post.content);

  return `
    <article class="post-card ${locked ? "locked" : ""}">
      <div class="post-meta">
        <div class="tag-row">
          ${post.visibility === "members" ? `<span class="member-tag">会员</span>` : `<span>公开</span>`}
          ${post.pinned ? `<span>置顶</span>` : ""}
          ${post.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join("")}
        </div>
        <time>${formatDate(post.createdAt)}</time>
      </div>
      <h2>${escapeHtml(post.title)}</h2>
      <p class="summary">${escapeHtml(post.summary)}</p>
      ${post.images.length ? `<div class="image-grid">${post.images.map((img) => `<img src="${escapeHtml(img)}" alt="" />`).join("")}</div>` : ""}
      <div class="post-content">${contentHtml}</div>
      ${
        locked
          ? `<div class="lock-box">
              <strong>这是会员内容</strong>
              <p>加入后可查看完整拆解、工具清单和执行步骤。</p>
              <button class="primary" data-route="/join">加入会员查看</button>
            </div>`
          : ""
      }
      <section class="comment-area">
        <div class="comment-head">
          <strong>留言</strong>
          <span>${comments.length} 条已公开</span>
        </div>
        <form class="comment-form" data-comment-post="${post.id}">
          <input name="authorName" placeholder="昵称" required />
          <input name="authorContact" placeholder="Twitter/X 或邮箱，可选" />
          <textarea name="content" placeholder="分享你的想法，提交后需审核" required></textarea>
          <button type="submit">提交留言</button>
        </form>
        <div class="comments">
          ${
            visibleComments.length
              ? visibleComments.map((comment) => CommentItem(comment)).join("")
              : `<p class="muted">还没有公开留言。</p>`
          }
        </div>
        ${
          comments.length > 2
            ? `<button class="text-button" data-expand-post="${post.id}">${expanded ? "收起留言" : "查看全部留言"}</button>`
            : ""
        }
      </section>
    </article>
  `;
}

function CommentItem(comment) {
  return `
    <div class="comment ${comment.featured ? "featured" : ""}">
      <div>
        <strong>${escapeHtml(comment.authorName)}</strong>
        ${comment.featured ? `<span>精选</span>` : ""}
      </div>
      <p>${nl2br(comment.content)}</p>
    </div>
  `;
}

function JoinPage() {
  const settings = store.settings();
  return AppShell(`
    <section class="page-head">
      <div>
        <p class="eyebrow">Join</p>
        <h1>加入 AI 赚钱实验室</h1>
        <p>第一版采用手动收费：微信或 USDT 付款后提交登记，审核通过后获得会员邀请码。</p>
      </div>
    </section>

    <section class="join-grid">
      <div class="plan-card">
        <span>月会员</span>
        <h2>${escapeHtml(settings.monthlyPrice)}</h2>
        <p>适合先体验内容质量。</p>
      </div>
      <div class="plan-card highlighted">
        <span>年会员</span>
        <h2>${escapeHtml(settings.yearlyPrice)}</h2>
        <p>适合长期跟踪 AI 机会和案例。</p>
      </div>
      <div class="plan-card">
        <span>早鸟</span>
        <h2>${escapeHtml(settings.earlyBirdPrice)}</h2>
        <p>限量开放，后续可调整。</p>
      </div>
    </section>

    <section class="payment-layout">
      <div class="payment-card">
        <h2>微信付款</h2>
        ${
          settings.wechatQr
            ? `<img class="qr" src="${escapeHtml(settings.wechatQr)}" alt="微信收款码" />`
            : `<div class="qr-placeholder">后台上传微信收款码</div>`
        }
        <p>付款备注建议：Twitter ID + 邮箱。</p>
      </div>
      <div class="payment-card">
        <h2>USDT 付款</h2>
        <div class="wallet-box">
          <span>网络</span>
          <strong>${escapeHtml(settings.usdtNetwork)}</strong>
        </div>
        <div class="wallet-box">
          <span>地址</span>
          <code>${escapeHtml(settings.usdtAddress)}</code>
        </div>
        <p>付款后提交交易哈希或备注，管理员手动确认。</p>
      </div>
    </section>

    <section class="form-section">
      <div>
        <p class="eyebrow">Apply</p>
        <h2>付款登记</h2>
        <p>提交后在后台显示为待审核。审核通过后系统生成邀请码。</p>
      </div>
      <form class="panel-form" id="membership-form">
        <label>Twitter/X ID <input name="twitterHandle" placeholder="@yourhandle" required /></label>
        <label>邮箱 <input name="email" type="email" placeholder="you@example.com" required /></label>
        <label>付款方式
          <select name="paymentMethod" required>
            <option value="wechat">微信</option>
            <option value="usdt">USDT</option>
          </select>
        </label>
        <label>付款金额 <input name="amount" placeholder="19 USDT / ¥139" required /></label>
        <label>交易哈希或备注 <input name="txHash" placeholder="USDT hash / 微信备注" /></label>
        <label>补充说明 <textarea name="note" placeholder="付款截图链接、Twitter 私信说明等"></textarea></label>
        <button class="primary" type="submit">提交申请</button>
      </form>
    </section>
  `);
}

function LoginPage() {
  const member = getCurrentMember();
  if (isMemberActive()) {
    return AppShell(`
      <section class="center-panel">
        <p class="eyebrow">Member</p>
        <h1>你已登录</h1>
        <p>当前会员：${escapeHtml(member.email)}，到期：${formatDate(member.expiresAt)}</p>
        <div class="hero-actions">
          <button class="primary" data-route="/feed">进入内容流</button>
          <button class="secondary" data-action="logout">退出登录</button>
        </div>
      </section>
    `);
  }

  return AppShell(`
    <section class="center-panel">
      <p class="eyebrow">Login</p>
      <h1>会员登录</h1>
      <p>第一版使用邮箱 + 邀请码登录。演示账号：demo@example.com / DEMO2026</p>
      <form class="panel-form" id="login-form">
        <label>邮箱 <input name="email" type="email" placeholder="demo@example.com" required /></label>
        <label>邀请码 <input name="inviteCode" placeholder="DEMO2026" required /></label>
        <button class="primary" type="submit">登录会员区</button>
      </form>
    </section>
  `);
}

function AdminPage() {
  if (!isAdmin()) {
    return AppShell(`
      <section class="center-panel">
        <p class="eyebrow">Admin</p>
        <h1>管理后台</h1>
        <p>演示密码：admin123。正式上线前需要改成真实鉴权。</p>
        <form class="panel-form" id="admin-login-form">
          <label>管理员密码 <input name="password" type="password" placeholder="admin123" required /></label>
          <button class="primary" type="submit">进入后台</button>
        </form>
      </section>
    `);
  }

  const tabs = [
    ["publish", "发内容"],
    ["posts", "内容管理"],
    ["requests", "会员申请"],
    ["comments", "留言审核"],
    ["settings", "站点设置"],
  ];

  return AppShell(`
    <section class="page-head admin-head">
      <div>
        <p class="eyebrow">Admin</p>
        <h1>管理后台</h1>
        <p>发布图文、审核会员申请、处理留言。数据保存在当前浏览器 localStorage。</p>
      </div>
      <button class="secondary" data-action="adminLogout">退出后台</button>
    </section>
    <section class="admin-layout">
      <div class="admin-tabs">
        ${tabs
          .map(
            ([key, label]) =>
              `<button class="${state.adminTab === key ? "selected" : ""}" data-admin-tab="${key}">${label}</button>`
          )
          .join("")}
      </div>
      <div class="admin-panel">
        ${AdminTabContent()}
      </div>
    </section>
  `);
}

function AdminTabContent() {
  if (state.adminTab === "publish") return PublishPanel();
  if (state.adminTab === "posts") return PostsPanel();
  if (state.adminTab === "requests") return RequestsPanel();
  if (state.adminTab === "comments") return CommentsPanel();
  if (state.adminTab === "settings") return SettingsPanel();
  return "";
}

function PublishPanel() {
  return `
    <form class="panel-form" id="post-form">
      <h2>发布新内容</h2>
      <label>标题 <input name="title" placeholder="今天的 AI 机会" required /></label>
      <label>摘要 <input name="summary" placeholder="一句话讲清楚这条内容的价值" required /></label>
      <label>正文 <textarea name="content" rows="9" placeholder="写具体步骤、工具、成本、风险和你的判断" required></textarea></label>
      <label>标签 <input name="tags" placeholder="AI赚钱,工具,案例" /></label>
      <label>图片链接 <input name="imageUrl" placeholder="https://..." /></label>
      <label>或选择本地图片 <input name="imageFile" type="file" accept="image/*" /></label>
      <div class="inline-fields">
        <label>可见性
          <select name="visibility">
            <option value="public">公开</option>
            <option value="members">会员</option>
          </select>
        </label>
        <label>状态
          <select name="status">
            <option value="published">发布</option>
            <option value="draft">草稿</option>
          </select>
        </label>
        <label class="checkbox"><input name="pinned" type="checkbox" /> 置顶</label>
      </div>
      <button class="primary" type="submit">发布内容</button>
    </form>
  `;
}

function PostsPanel() {
  const posts = store.posts().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return `
    <div class="admin-list">
      <h2>内容管理</h2>
      ${posts
        .map(
          (post) => `
          <div class="admin-item">
            <div>
              <strong>${escapeHtml(post.title)}</strong>
              <span>${post.visibility === "members" ? "会员" : "公开"} · ${post.status} · ${formatDate(post.createdAt)}</span>
            </div>
            <div class="item-actions">
              <button data-toggle-post="${post.id}">${post.status === "published" ? "隐藏" : "发布"}</button>
              <button data-pin-post="${post.id}">${post.pinned ? "取消置顶" : "置顶"}</button>
            </div>
          </div>`
        )
        .join("")}
    </div>
  `;
}

function RequestsPanel() {
  const requests = store.requests().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  return `
    <div class="admin-list">
      <h2>会员申请</h2>
      ${requests.length ? requests.map(RequestItem).join("") : EmptyState("暂无会员申请")}
    </div>
  `;
}

function RequestItem(request) {
  return `
    <div class="admin-item">
      <div>
        <strong>${escapeHtml(request.twitterHandle)} · ${escapeHtml(request.email)}</strong>
        <span>${request.paymentMethod.toUpperCase()} · ${escapeHtml(request.amount)} · ${escapeHtml(request.status)} · ${formatDate(
          request.createdAt
        )}</span>
        ${request.txHash ? `<small>${escapeHtml(request.txHash)}</small>` : ""}
        ${request.note ? `<p>${escapeHtml(request.note)}</p>` : ""}
      </div>
      ${
        request.status === "pending"
          ? `<div class="item-actions">
              <button data-approve-request="${request.id}">通过</button>
              <button data-reject-request="${request.id}">拒绝</button>
            </div>`
          : ""
      }
    </div>
  `;
}

function CommentsPanel() {
  const comments = store.comments().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const posts = store.posts();
  return `
    <div class="admin-list">
      <h2>留言审核</h2>
      ${comments.length ? comments.map((comment) => AdminCommentItem(comment, posts)).join("") : EmptyState("暂无留言")}
    </div>
  `;
}

function AdminCommentItem(comment, posts) {
  const post = posts.find((item) => item.id === comment.postId);
  return `
    <div class="admin-item">
      <div>
        <strong>${escapeHtml(comment.authorName)} <span class="status-dot">${escapeHtml(comment.status)}</span></strong>
        <span>${escapeHtml(post ? post.title : "未知内容")} · ${formatDate(comment.createdAt)}</span>
        <p>${escapeHtml(comment.content)}</p>
      </div>
      <div class="item-actions">
        <button data-comment-status="${comment.id}:approved">显示</button>
        <button data-comment-status="${comment.id}:hidden">隐藏</button>
        <button data-comment-feature="${comment.id}">${comment.featured ? "取消精选" : "精选"}</button>
      </div>
    </div>
  `;
}

function SettingsPanel() {
  const settings = store.settings();
  return `
    <form class="panel-form" id="settings-form">
      <h2>站点设置</h2>
      <label>站点名称 <input name="title" value="${escapeHtml(settings.title)}" /></label>
      <label>副标题 <input name="tagline" value="${escapeHtml(settings.tagline)}" /></label>
      <label>Twitter/X 链接 <input name="twitterUrl" value="${escapeHtml(settings.twitterUrl)}" /></label>
      <label>月会员价格 <input name="monthlyPrice" value="${escapeHtml(settings.monthlyPrice)}" /></label>
      <label>年会员价格 <input name="yearlyPrice" value="${escapeHtml(settings.yearlyPrice)}" /></label>
      <label>早鸟价格 <input name="earlyBirdPrice" value="${escapeHtml(settings.earlyBirdPrice)}" /></label>
      <label>微信收款码图片链接 <input name="wechatQr" value="${escapeHtml(settings.wechatQr)}" /></label>
      <label>USDT 网络 <input name="usdtNetwork" value="${escapeHtml(settings.usdtNetwork)}" /></label>
      <label>USDT 地址 <input name="usdtAddress" value="${escapeHtml(settings.usdtAddress)}" /></label>
      <button class="primary" type="submit">保存设置</button>
    </form>
  `;
}

function EmptyState(text) {
  return `<div class="empty-state">${escapeHtml(text)}</div>`;
}

function render() {
  const app = document.getElementById("app");
  const routes = {
    "/": HomePage,
    "/feed": FeedPage,
    "/join": JoinPage,
    "/login": LoginPage,
    "/admin": AdminPage,
  };
  app.innerHTML = (routes[state.route] || HomePage)();
  bindEvents();
}

function bindEvents() {
  document.querySelectorAll("[data-route]").forEach((button) => {
    button.addEventListener("click", () => setRoute(button.dataset.route));
  });

  document.querySelectorAll("[data-tag]").forEach((button) => {
    button.addEventListener("click", () => {
      state.tag = button.dataset.tag;
      render();
    });
  });

  document.querySelectorAll("[data-admin-tab]").forEach((button) => {
    button.addEventListener("click", () => {
      state.adminTab = button.dataset.adminTab;
      render();
    });
  });

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => handleAction(button.dataset.action));
  });

  document.querySelectorAll("[data-expand-post]").forEach((button) => {
    button.addEventListener("click", () => {
      state.expandedPostId = state.expandedPostId === button.dataset.expandPost ? null : button.dataset.expandPost;
      render();
    });
  });

  const membershipForm = document.getElementById("membership-form");
  if (membershipForm) membershipForm.addEventListener("submit", handleMembershipSubmit);

  const loginForm = document.getElementById("login-form");
  if (loginForm) loginForm.addEventListener("submit", handleLogin);

  const adminLoginForm = document.getElementById("admin-login-form");
  if (adminLoginForm) adminLoginForm.addEventListener("submit", handleAdminLogin);

  const postForm = document.getElementById("post-form");
  if (postForm) postForm.addEventListener("submit", handlePostSubmit);

  const settingsForm = document.getElementById("settings-form");
  if (settingsForm) settingsForm.addEventListener("submit", handleSettingsSubmit);

  document.querySelectorAll("[data-comment-post]").forEach((form) => {
    form.addEventListener("submit", handleCommentSubmit);
  });

  document.querySelectorAll("[data-toggle-post]").forEach((button) => {
    button.addEventListener("click", () => togglePostStatus(button.dataset.togglePost));
  });

  document.querySelectorAll("[data-pin-post]").forEach((button) => {
    button.addEventListener("click", () => togglePostPin(button.dataset.pinPost));
  });

  document.querySelectorAll("[data-approve-request]").forEach((button) => {
    button.addEventListener("click", () => approveRequest(button.dataset.approveRequest));
  });

  document.querySelectorAll("[data-reject-request]").forEach((button) => {
    button.addEventListener("click", () => updateRequestStatus(button.dataset.rejectRequest, "rejected"));
  });

  document.querySelectorAll("[data-comment-status]").forEach((button) => {
    button.addEventListener("click", () => {
      const [id, status] = button.dataset.commentStatus.split(":");
      updateCommentStatus(id, status);
    });
  });

  document.querySelectorAll("[data-comment-feature]").forEach((button) => {
    button.addEventListener("click", () => toggleCommentFeature(button.dataset.commentFeature));
  });
}

function handleAction(action) {
  if (action === "logout") {
    localStorage.removeItem(STORAGE_KEYS.session);
    render();
  }
  if (action === "adminLogout") {
    localStorage.removeItem(STORAGE_KEYS.admin);
    render();
  }
}

function getFormData(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function handleMembershipSubmit(event) {
  event.preventDefault();
  const data = getFormData(event.target);
  const requests = store.requests();
  requests.unshift({
    id: uid(),
    twitterHandle: data.twitterHandle.trim(),
    email: data.email.trim(),
    paymentMethod: data.paymentMethod,
    amount: data.amount.trim(),
    txHash: data.txHash.trim(),
    note: data.note.trim(),
    status: "pending",
    createdAt: nowIso(),
  });
  store.saveRequests(requests);
  event.target.reset();
  state.notice = "申请已提交。管理员审核后会生成邀请码，并通过你留下的联系方式通知。";
  render();
}

function handleLogin(event) {
  event.preventDefault();
  const data = getFormData(event.target);
  const member = store.members().find(
    (item) =>
      item.email.toLowerCase() === data.email.trim().toLowerCase() &&
      item.inviteCode.toLowerCase() === data.inviteCode.trim().toLowerCase()
  );

  if (!member || member.status !== "active" || new Date(member.expiresAt).getTime() < Date.now()) {
    alert("邮箱或邀请码无效，或会员已过期。");
    return;
  }

  setJson(STORAGE_KEYS.session, { memberId: member.id, loginAt: nowIso() });
  setRoute("/feed");
}

function handleAdminLogin(event) {
  event.preventDefault();
  const data = getFormData(event.target);
  if (data.password !== ADMIN_PASSWORD) {
    alert("管理员密码错误。");
    return;
  }
  setJson(STORAGE_KEYS.admin, { active: true, loginAt: nowIso() });
  render();
}

function readImageFile(file) {
  return new Promise((resolve) => {
    if (!file || !file.size) {
      resolve("");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => resolve("");
    reader.readAsDataURL(file);
  });
}

async function handlePostSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const data = getFormData(form);
  const fileValue = form.elements.imageFile.files[0];
  const fileUrl = await readImageFile(fileValue);
  const images = [data.imageUrl.trim(), fileUrl].filter(Boolean);
  const tags = data.tags
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);

  const posts = store.posts();
  posts.unshift({
    id: uid(),
    title: data.title.trim(),
    summary: data.summary.trim(),
    content: data.content.trim(),
    images,
    tags: tags.length ? tags : ["AI思考"],
    visibility: data.visibility,
    status: data.status,
    pinned: Boolean(data.pinned),
    createdAt: nowIso(),
    updatedAt: nowIso(),
  });
  store.savePosts(posts);
  form.reset();
  state.notice = "内容已保存。";
  setRoute("/feed");
}

function handleCommentSubmit(event) {
  event.preventDefault();
  const form = event.target;
  const data = getFormData(form);
  const comments = store.comments();
  comments.unshift({
    id: uid(),
    postId: form.dataset.commentPost,
    authorName: data.authorName.trim(),
    authorContact: data.authorContact.trim(),
    content: data.content.trim(),
    status: "pending",
    featured: false,
    createdAt: nowIso(),
  });
  store.saveComments(comments);
  form.reset();
  state.notice = "留言已提交，审核后公开显示。";
  render();
}

function handleSettingsSubmit(event) {
  event.preventDefault();
  const data = getFormData(event.target);
  store.saveSettings({
    title: data.title.trim(),
    tagline: data.tagline.trim(),
    twitterUrl: data.twitterUrl.trim(),
    monthlyPrice: data.monthlyPrice.trim(),
    yearlyPrice: data.yearlyPrice.trim(),
    earlyBirdPrice: data.earlyBirdPrice.trim(),
    wechatQr: data.wechatQr.trim(),
    usdtNetwork: data.usdtNetwork.trim(),
    usdtAddress: data.usdtAddress.trim(),
  });
  state.notice = "设置已保存。";
  render();
}

function togglePostStatus(id) {
  const posts = store.posts().map((post) =>
    post.id === id
      ? { ...post, status: post.status === "published" ? "hidden" : "published", updatedAt: nowIso() }
      : post
  );
  store.savePosts(posts);
  render();
}

function togglePostPin(id) {
  const posts = store.posts().map((post) =>
    post.id === id ? { ...post, pinned: !post.pinned, updatedAt: nowIso() } : post
  );
  store.savePosts(posts);
  render();
}

function approveRequest(id) {
  const requests = store.requests();
  const request = requests.find((item) => item.id === id);
  if (!request) return;

  updateRequestStatus(id, "approved", false);
  const inviteCode = `AI${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
  const members = store.members();
  members.unshift({
    id: uid(),
    email: request.email,
    twitterHandle: request.twitterHandle,
    inviteCode,
    status: "active",
    expiresAt: addMonths(12),
    createdAt: nowIso(),
  });
  store.saveMembers(members);
  state.notice = `已通过申请，邀请码：${inviteCode}`;
  render();
}

function updateRequestStatus(id, status, shouldRender = true) {
  const requests = store.requests().map((request) => (request.id === id ? { ...request, status } : request));
  store.saveRequests(requests);
  if (shouldRender) render();
}

function updateCommentStatus(id, status) {
  const comments = store.comments().map((comment) => (comment.id === id ? { ...comment, status } : comment));
  store.saveComments(comments);
  render();
}

function toggleCommentFeature(id) {
  const comments = store.comments().map((comment) =>
    comment.id === id ? { ...comment, featured: !comment.featured } : comment
  );
  store.saveComments(comments);
  render();
}

window.addEventListener("hashchange", () => {
  state.route = location.hash.replace("#", "") || "/";
  render();
});

initStorage();
render();
