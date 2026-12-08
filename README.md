# deep-think（`/deep-think`）— 口语许愿 · M1-M4 宏流水线 · 无限自进化（RSI）引擎

一个**渐进式单读路由 + M1-M4 四挡自动变速箱 + 零依赖机械执行引擎（`scripts/dt.mjs`）**结合的 Agent Skill：把 **4 大高频宏模式（Prompt 锻造 / 灵感破界 / 原生研发流水线 / 无限自进化 RSI）**、**8 类原子工程与前端审美分支** 与 **26 条工程原则速查卡**收口为统一入口。无需背冗长英文口令，说自然大白话或 `M1`~`M4` 即可直达，让系统**越用越聪明、规则越进化越短越硬**。

---

## 核心跃迁特性

- **配套零依赖机械引擎（`scripts/dt.mjs`，告别纯文字软提醒）**：
  - `node scripts/dt.mjs doctor [--public]`：0 Token 硬核校验 `SKILL.md` 行数预算（`<=65` 行护住上下文窗口）、8+1 分支完整性、Markdown 内部链接可达性及公开版隐私泄漏（PII / 内网 IP）；
  - `node scripts/dt.mjs no-prose [repo]`：机械盘点全仓面向 Agent 的规则文档（`AGENTS.md`/`CLAUDE.md`/`GEMINI.md`/`skills`）字节与 Token 预算，并检测现有强类型/Lint/单测硬门禁；
  - `node scripts/dt.mjs cruise-init <tsv> [goal]`：一键初始化单文件 6 列 TSV 科学巡航决策账本（`/show-me-your-work`）；
  - `node scripts/dt.mjs ecosystem`：自动嗅探本机已注册的上下游服务与端口，赋能跨项目飞轮复用；
  - `node scripts/dt.mjs pulse [repo] [--days=30]`：实测近 30 天 **Git 回滚率（`Revert rate` 垃圾探测仪，≥10% 即告警退回补自动检查）**，并扫描全仓已过 `@sunset YYYY-MM-DD` 默认终止日却未拆除的僵尸实验功能；
  - `node scripts/dt.mjs impossible [repo] [list|add|resolve]`：维护代码库 `IMPOSSIBLE.md` 活体能力边界账本（记录任务、Prompt、上下文与未过检查项，供新模型发布时重跑校准野心上限）；
  - `node scripts/dt.mjs evolve [dir] <check|log|status>`：**M4 无限自进化（RSI）防噪门禁**——对新规则做三问去重/压缩/可硬化检查，对重犯错误（`--kind=correct`）强制阻断纯文字重复并要求下沉为架构/类型/Lint/测试，自动追踪硬化率（纯文字 >40% 即报警触发消融）；
  - `node scripts/dt.mjs worktree [repo] <create|list|remove> [slug]`：**M3 干净沙盒隔离器**——在系统临时目录一键拉起与回收独立 `git worktree`，并行试原型或做大重构绝不污染主工作区；
  - `node scripts/dt.mjs push-check [repo] [--public]` & `node scripts/dt.mjs ship <repo> "<msg>" [--public]`：用 `/deep-think` 完成大功能变动且实测全绿后，自动拦截 `.env`/密钥/隐私泄漏并一键执行 `git commit` + 常规 `git push`（禁 `--force`），无需人工再敲“推送”。
- **先实验后问人 & 无障碍零负担单键闭环**：
  - **实验能定的分歧绝不烦用户**：开口提问前先采访代码库与跑几十秒原型实验，只把实验测不出的纯个人偏好与不可逆高危红线翻译成 **2~3 个纯大白话选项**交给人类拍板；
  - **单键闭环 & 中英对照**：能连贯跑完的工序一律封装成单键闭环或离席自动巡航；自研前端默认超大热区、单层直达、已处理自动折叠；涉及全英文内容强制同步附简明中文对照。
- **按需单读（渐进式加载）**：主入口 [SKILL.md](./SKILL.md) 严格控制在 ~55 行以内，命中分支后只单读对应的 1 份 `references/*.md`（跨阶段最多 2 份），常规问答与明确小改静默退出零开销。
- **原则点名速控（26 条工程原则）**：覆盖 `Scale Ambition to Verified Output`（野心对齐验证上限 · 代码便宜承诺贵）、`Explain the Number`（反假提速四关质询）、`Laziness Protocol`（禁打两行传染性创可贴补丁）、`Model the Domain`（消除模糊防 Slop）、`Attack the Premise`、`The Algorithm`、`Encode Lessons in Structure`（代码园丁 `samwise`）等 26 条硬标尺。

---

## 四挡超级宏模式（M1–M4 极简口令表）

| 模式 | 适用场景 | 直接怎么说（口语或极简口令） | 你会拿到什么 |
| :--- | :--- | :--- | :--- |
| **M1 · Prompt 锻造** | 心里只有大白话想法，想先打磨成高水平指令（也可复制到别的 AI），**不想让 Agent 瞎动手白烧 Token** | `/deep-think M1 我想做……`<br>或 *“先别写代码，帮我锻造个 Prompt：……”* | 先 3 行复述确认，再给**「版1 · 即用精炼版」+「版2 · 破界野心版」**双版 Prompt（英文必附中文对照）；**默认停住不动手**，回**「版1」**或**「版2」**即刻无缝开干 |
| **M2 · 灵感破界** | 思路卡死、觉得方案平庸、AI 产出太像普通行活，想跨学科拉高上限 | `/deep-think M2 我想做……但太普通`<br>或 *“帮我破界打开思路：……”* | **4 步连击**：跨学科借专家术语（`/reframe`）→ 顶尖行家盲区四问（`/sharpen`）→ `10x/100x` 两人公司压测 → **推翻默认前提 + ≤1 小时最小验证实验** |
| **M3 · 原生研发流水线** | 从零做功能/重构、查疑难 Bug、做性能实测、或准备跑过夜无人值守循环 | `/deep-think M3 用原生流程做……`<br>或 *“实证排查这个疑难 Bug：……”* | 不写空洞长文，直接造 **2~3 个可运行原型对比** → 独立 `git worktree` 干净编码除草 → 真实运行/UI/落库证据交卷 → **独立干净子代理写审分离盲验** → 自动直推 |
| **M4 · 无限自进化 (RSI)** | 学到新妙招想存进纲领、同一坑连踩 2 次、或觉得规则越写越长 Agent 变笨了 | • 存妙招：`/deep-think /evolve add ……`<br>• 治重犯：`/deep-think /evolve correct ……`<br>• 瘦身：`/deep-think /evolve prune` | `dt.mjs evolve` **过三问防噪精准入库**；重复错**强制删软文字下沉成受限 API/类型/Lint/测试**；硬化率告警时做 **`/no-prose` 盲测消融，删掉没增益的废话** |

---

## 8 大分支路由一览

| 分支 | 文档 | 核心能力与适用场景 |
| :--- | :--- | :--- |
| **1. `align`**<br>口语翻译 · 工期除以 30 · `/reframe` 破壁 · 待办四象限 | [references/align.md](./references/align.md) | 突破人类与模型双层保守排期；交出派大活四件套（目标/护栏/事前规格/自动验收）；**工期除以 30** 拆清真硬约束、旧惯性与验证缺口；按风险×验证难易四象限清仓积压待办；`/reframe` + `/sharpen` 词穷破壁。 |
| **2. `challenge`**<br>拆假前提 · 禁创可贴 · `Explain the Number` · 两人创业公司颠覆 | [references/challenge.md](./references/challenge.md) | 拒绝把新 AI 硬套旧慢流程（蒸汽机车间陷阱）；连挂 2 次立即 `Attack the Premise`；4 关质询假提速；海量淘金走 L0~L3 漏斗；100x 破局用**安迪·格鲁夫旋转门 &「两人 AI 创业公司抢你客户」**三切口自我颠覆。 |
| **3. `spike`**<br>原型胜过开会 · 逐层淘汰漏斗 · `@sunset` 止损 · 公平爬山 | [references/spike.md](./references/spike.md) | 做真代码原型比开会快就取消开会（原型即规格）；低成本逐层淘汰漏斗筛真金；严守「代码便宜承诺贵」给实验功能绑 `@sunset YYYY-MM-DD` 默认到期拆除日与 `Kill Switch`；冻结基准单变量爬山刷分。 |
| **4. `red-team`**<br>红队证伪 · `/statechart` 状态图 · 四层验证 · 五堵非代码墙 | [references/red-team.md](./references/red-team.md) | 画 20 边以内用户视角状态流转图猎杀并发/重试反例；排查 10x 扩产五堵非代码高墙（用户注意力上限/审批库存/配套同步/并行边界/敢说不做的品味）；落齐事前规格→自动拒绝→安全暴露→真信号四层验证与五段真机验收。 |
| **5. `code-audit`**<br>项目体检 · 删一半代码 · `@sunset` 僵尸清理 · `/no-prose` 除草 | [references/code-audit.md](./references/code-audit.md) | 先跑 `dt.mjs pulse` 查回滚率与到期未砍的 `@sunset` 僵尸实验；清 `How/Why` 卸历史包袱；“删掉 30%~50% 代码”高压减法；用 `/no-prose` 三桶分类 + 盲测消融将冗长规则铸成受限 API/类型/Lint。 |
| **6. `retro`**<br>回滚率信号 · `samwise` 四层焊死 · `IMPOSSIBLE.md` · 结项审改三问 | [references/retro.md](./references/retro.md) | 盯回滚率（抬头即退回补自动拒绝）、拍板耗时与按时止损率；按四层硬结构 + 属性测试焊死漏洞；真跨不过的模型边界用 `dt.mjs impossible` 记入 `IMPOSSIBLE.md`；大事收官压缩上下文审改一体并触发第一人称灵魂三问。 |
| **7. `ui-taste`**<br>项目风格自动嗅探 · `extract-taste` 参考站反编译 · 100 倍实化 | [references/ui-taste.md](./references/ui-taste.md) | 自动嗅探项目类型匹配「暖纸贴纸/手账 · 深海毛玻璃 Bento · 软糖轻 3D」与独立主色；支持实测反编译任意参考站 `:root` 语义 Token 与 3~6 条比例规则上隔离画布验味；叠加五步实化乘数与无障碍大热区。 |
| **8. `cruise`**<br>`/figure-it-out` 离席睡眠巡航 · 低风险待办夜清 · TSV 账本晨报 | [references/cruise.md](./references/cruise.md) | 面向“我去睡了你自己摸索跑通为止”与低风险待办夜间批量清零：先立客观裁判与 `decision-log.tsv` 账本，科学循环试错、触及真上限记 `IMPOSSIBLE.md`、验绿自动直推，醒来交付 30 秒可读一页晨报。 |
| **按需速查：26 原则卡** | [references/principles.md](./references/principles.md) | 覆盖 Core / Architecture / Verification / Delegation & Meta 共 26 条工程原则；按需点名读取。 |

---

## 目录结构

```text
deep-think/
├── SKILL.md                  # 轻量主路由（<=65 行硬预算）：双态协议、8 分支路由表与 8 条全局底线
├── scripts/
│   ├── dt.mjs                # 零依赖机械引擎：doctor / no-prose / cruise-init / ecosystem / pulse / impossible / evolve / worktree / push-check / ship
│   └── dt.test.mjs           # Node 原生自动化测试套件（12 项单测与属性不变量校验）
├── references/
│   ├── align.md              # 分支 1：需求翻译 / 工期除以 30 / /reframe 破壁 / 待办四象限清仓
│   ├── challenge.md          # 分支 2：挑战前提 / 禁创可贴 / Explain the Number / 两人创业公司颠覆
│   ├── spike.md              # 分支 3：原型胜过开会 / 逐层淘汰漏斗 / @sunset 到期止损 / 公平爬山
│   ├── red-team.md           # 分支 4：红队证伪 / /statechart 状态图 / 四层产品验证 / 五堵高墙
│   ├── code-audit.md         # 分支 5：代码体检 / 删一半代码 / @sunset 僵尸清理 / /no-prose 除草
│   ├── retro.md              # 分支 6：回滚率信号 / samwise 四层焊死 / IMPOSSIBLE.md / 结项审改三问
│   ├── ui-taste.md           # 分支 7：风格自动嗅探 / extract-taste 参考站反编译 / 100 倍实化
│   ├── cruise.md             # 分支 8：/figure-it-out 离席睡眠巡航 / 低风险待办夜清 / TSV 账本晨报
│   └── principles.md         # 按需速查卡：26 条工程原则（Principle Steering）
├── LICENSE                   # MIT License
└── README.md
```

---

## 安装与自检

### 方式一：Google Antigravity 全局安装

```bash
git clone https://github.com/lhg-x/deep-think.git ~/.gemini/config/skills/deep-think
node ~/.gemini/config/skills/deep-think/scripts/dt.mjs doctor
```

### 方式二：项目级安装（`.agents/skills/`）或 Skills CLI

```bash
git clone https://github.com/lhg-x/deep-think.git .agents/skills/deep-think
# 或
npx skills add lhg-x/deep-think
```

### 运行内置测试与 `/no-prose` 盘点

```bash
node --test scripts/dt.test.mjs
node scripts/dt.mjs doctor --public
node scripts/dt.mjs pulse .
node scripts/dt.mjs no-prose .
```

---

## 可选：开启“口语许愿自动感知询问”

将下方规则片段加入 `~/.gemini/GEMINI.md` 或项目 `AGENTS.md`，即可在日常大白话许愿时自动触发无黑话推进确认（日常问答与明确小改零打扰）：

```markdown
## 口语许愿自动感知与 `/deep-think` 意图翻译
- **核心原则（听懂外行大白话）**：用户用日常口语“许愿”或描述体感痛点时，主动识别并映射为工程方法；确认时全程只说人话、严禁抛英文缩写或黑话。
- **防打扰闸门（以下场景严禁弹窗询问，直接干活）**：纯事实问答与局部明确小改；已命中其他专用技能且目标清晰；目标与方案已明确的中大型开发/重构（直接把 `deep-think` 当静默内功边审边做完）；同一任务链路已问过一次的后续轮次。
- **口语许愿自动感知信号（未手打 `/deep-think` 时触发）**：
  - M1 锻造 Prompt / 模糊许愿 / 压缩排期清待办 / 词穷：如“先别写代码帮我锻造个 Prompt”、“我有个想法…”、“想要在界面一键…”、“一直拖着怎么三天搞定/清空待办”（→ `align` M1 双版 Prompt 停手省 Token / 除以 30 拆障 / 词穷破壁）；
  - M2 灵感破界 / 反复踩坑 / 质疑假提速 / 两人公司颠覆：如“思路卡死/方案太普通像行活，帮我破界打开思路”、“感觉又不运行了”、“连改两次没好”、“提速数字真的假的”（→ `challenge` M2 破界四连击+1小时实验 / 拆假前提）；
  - 体感不满 / 做前端 UI / 丢参考站吸审美：如“帮我做个前端界面”、“照这个网站的感觉做”、“页面太丑/太廉价”、“把美感放大 100 倍”、“做几版挑挑”（→ `ui-taste` + `spike`）；
  - M3 原生流水线 / 睡眠巡航 / M4 无限自进化（RSI）：如“用原生流程做…”、“带出门/换机器还能稳用吗，验收下”、“我去睡了你自己摸索跑通为止”、“把这个妙招存进纲领 / 这个错又犯了治一下 / 规则越写越长变笨了”（→ `spike`+`red-team` M3 `worktree` 隔离与写审分离盲验 / `cruise` / `retro`+`code-audit` M4 `/evolve`）。
- **先查代码与跑小实验 → 大白话一问 → 选后单读分支**：先轻量读取 `deep-think/SKILL.md`（禁预读 `references/*.md`）并做必要只读实查与小实验；用一次选择题给出 2~3 个大白话推进选项（首项标 `(Recommended)`，末项附「不用先梳理，按常规方式直接开干」）；点选后再单读对应 1 份 `references/*.md` 执行。
- **大功能改动验绿自动直推**：凡用 `/deep-think` 完成大功能升级、重构或前端大改，实测验证与 `dt.mjs push-check` 防泄密预检通过后，对已配远端的 Git 仓库直接执行 `dt.mjs ship`（`commit` + 常规 `push`，禁 `--force`）自动直推，无需停下追问“要不要推送”。
```

---

## 许可协议

本项目采用 [MIT License](./LICENSE) 开源。
