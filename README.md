# deep-think（`/deep-think`）— 多分支工程深度思考路由器

一个轻量、纯 Markdown、渐进式加载的 Agent Skill：把 **7 类高价值工程与前端审美深度思考工作流** 与 **24 条工程原则速查卡**收口为统一入口，支持**自然许愿自动感知询问**与**显式 `/deep-think` 直达**，并严格遵循 **先语义路由 → 按需单读 → 不匹配即静默忽略** 协议，避免对普通小改动强套评审模板或浪费上下文窗口。

---

## 核心特性

- **三种模式无感协同（听懂外行大白话）**：
  - **口语许愿自动感知**（配合全局规则）：无需记住任何专业术语——当你说“我有个想法…”“想要一键…”“感觉又不运行了”“这环节有点鸡肋”“界面太廉价了”时，先轻量读取路由表并用**纯大白话选择题**帮你敲定推进方式；平时日常问答与明确小活零打扰，同一任务选过一次后不再追问；
  - **显式 `/deep-think` 直达**：输入 `/deep-think` + 诉求直达对应分支，绝不静默吞掉；
  - **「探索拍板」与「执行内功」双态推进**：方向未定时先给对齐清单或隔离 Demo 等拍板；一旦你明确下令“修好/做掉/处理下”或主控在编码前自检时，直接把工程纪律融入代码边审边干完，不机械停在纯报告阶段。
- **按需单读（渐进式加载）**：主入口 [SKILL.md](./SKILL.md) 仅做轻量路由，命中分支后只读取对应的 1 份 `references/*.md`（跨阶段请求最多组合 2 份），严禁一次性全量灌入。
- **原则点名速控（24 条工程原则）**：无需写长段提示词，直接点名原则（如 `Laziness Protocol`、`Attack the Premise`、`Boundary Discipline`、`The Algorithm`、`Prove It Works`）即可作为精准裁决标尺。
- **不匹配即静默退出**：面对常规小改动、普通事实问答或简单操作时，静默忽略本 Skill，零干扰、零上下文开销。
- **5 条全局共用底线**：
  1. **证据驱动与运行态自证（`Prove It Works`）**：结论必附文件路径、符号名、日志、Git 记录或真实运行态产物；修 Bug 优先先红后绿复现。
  2. **零噪音与去 AI 味（`Anti-Slop` & `No-Comments`）**：拒绝客套话、空洞铺垫和复述代码的废话注释。
  3. **反向禁令与权限阶梯（`Anti-Job` & `Never Block on Human`）**：不可逆/高风险动作未获批准严禁擅自执行；可逆诊断与验证自主推进。
  4. **守卫上下文与可验窄单元（`Guard Context` & `Narrow Units`）**：重度检索下放子代理，大任务拆成带验证出口的窄单元。
  5. **关键取舍显式原则归因**：推翻常规做法或裁决取舍时，一句点明背后的原则名及改变的决定。

---

## 分支路由一览

| 分支 | 文档 | 适用场景 |
| :--- | :--- | :--- |
| **1. `align`**<br>需求对齐 / 反向采访 / 陌生领域翻译 / Agent 设计 | [references/align.md](./references/align.md) | 语音脑暴/零散口语先复述确认目标与边界；陌生领域用大白话翻译术语；模糊想法分轮反向采访挖掘暗默知识；按「终极目标 + Anti-Job 反向禁令 + 信任阶梯」设计 Agent/Bot 提示词。 |
| **2. `challenge`**<br>挑战前提 + 查本质根因 + 阶跃上限思考 | [references/challenge.md](./references/challenge.md) | 识别 XY 问题与“把旧工序当目标（Goal vs Process）”；连修两次失败时立刻 `Attack the Premise` 证伪前提；沿证据链定位根因，按 `The Algorithm` 五步与极简协议对比治本、10x/100x 阶跃破局与止血方案。 |
| **3. `spike`**<br>多版快速试错 / 爬山法迭代探索 | [references/spike.md](./references/spike.md) | 拒绝纸上谈兵，直接产出 3~5 个真正差异化的具体初稿或隔离 Demo（`Exhaust the Design Space` / `/arena`）；或围绕可量化指标先立 Benchmark 基线，单变量小步爬山法（`Hillclimbing`）迭代逼近极限。 |
| **4. `red-team`**<br>红队证伪 + 二三阶影响推演 + 架构六纪律 | [references/red-team.md](./references/red-team.md) | 对已有的技术方案、架构设计或数据结构改动做“最强反对者”证伪，过架构六纪律（领域建模/边界/类型/幂等/删旧/先隔离再加锁），顺着真实依赖链推演二三阶连锁影响。 |
| **5. `code-audit`**<br>代码库体检与强制减法 | [references/code-audit.md](./references/code-audit.md) | 按 ROI 排序审计：先厘清 `How`（调用链）与 `Why`（历史意图）再清历史包袱；量化读者认知跳转（`Minimize Reader Load`）；排查慢 PR/卡顿；以“删掉一半代码”压力测试做强制减法、去废话注释（`No-Comments`）与去 AI 味（`Unslop`），并拆成窄 PR 落地。 |
| **6. `retro`**<br>复盘与从硬到软四层防坑沉淀 | [references/retro.md](./references/retro.md) | 贯彻“同一个错误绝不纠正第二次”：基于 `git log` 与返工案例聚类共性根因，按「顶层架构 → 强类型 → 自动检查（Lint/CI/Hook）→ 行为测试（先红后绿/测行为不测实现）→ Anti-Job/规则/Skill 兜底」四层防坑漏斗沉淀防线。 |
| **7. `ui-taste`**<br>项目风格自动嗅探与 100 倍实化放大器 | [references/ui-taste.md](./references/ui-taste.md) | 先嗅探项目特征自动匹配样式与独立主色（防多项目撞衫与新旧打补丁），按「暖纸手账/贴纸实化风 · 深海环境光毛玻璃果冻 Bento · 软糖轻 3D 空间叙事」三档配方对号入座，叠加五层实化乘数。 |
| **按需速查：24 原则卡** | [references/principles.md](./references/principles.md) | 覆盖 Core / Architecture / Verification / Delegation & Meta 共 24 条工程原则；仅在直接点名原则或做全原则体检时按需读取，不抢占默认分支。 |
| **`ignore`**<br>静默兜底 | *不读取任何文件* | 常规小改动、普通问答等不命中任一分支的任务，直接退出并按正常模式执行。 |

---

## 目录结构

```text
deep-think/
├── SKILL.md                  # 统一入口：触发模式协议、7 分支路由表与 5 条全局共用底线
├── references/
│   ├── align.md              # 分支 1：需求对齐 / 反向采访 / 陌生领域翻译 / Agent 目标与 Anti-Job
│   ├── challenge.md          # 分支 2：挑战前提 / 本质根因 / 10x-100x 阶跃上限思考
│   ├── spike.md              # 分支 3：多版竞争原型试错 / 爬山法指标迭代
│   ├── red-team.md           # 分支 4：红队证伪 / 二三阶影响推演 / 架构六纪律
│   ├── code-audit.md         # 分支 5：代码库体检（历史包袱 / 认知成本 / 慢 PR 卡顿 / 强制减法）
│   ├── retro.md              # 分支 6：复盘与从硬到软四层防坑沉淀
│   ├── ui-taste.md           # 分支 7：前端审美基因与 100 倍实化放大器
│   └── principles.md         # 按需速查卡：24 条工程原则（Principle Steering）
├── LICENSE                   # MIT License
└── README.md
```

---

## 安装方式

### 方式一：Google Antigravity 全局安装

```bash
git clone https://github.com/lhg-x/deep-think.git ~/.gemini/config/skills/deep-think
```

### 方式二：项目级安装（`.agents/skills/`）

```bash
git clone https://github.com/lhg-x/deep-think.git .agents/skills/deep-think
```

### 方式三：使用 Skills CLI

```bash
npx skills add lhg-x/deep-think
```

---

## 可选：开启“口语许愿自动感知询问”

如果你平时习惯用日常大白话“许愿”而不手打 `/deep-think`，可将下方规则片段加入 `~/.gemini/GEMINI.md` 或项目 `AGENTS.md`（若同时使用了“先问清单之外直接干活”类全局规则，记得在其中为本条留出合法询问绿灯）：

```markdown
## 口语许愿自动感知与 `/deep-think` 意图翻译
- **核心原则（听懂外行大白话）**：用户习惯用日常口语“许愿”或描述体感痛点，主控主动识别弦外之音并映射为工程方法，向用户确认时全程只说人话、严禁抛英文缩写或工程黑话。
- **防打扰闸门（以下场景严禁弹窗询问，直接干活）**：
  1. 纯事实问答、查命令/文档、局部明确小改动；
  2. 已明确命中其他垂直专用技能且目标清晰的任务；
  3. 目标与方案已明确的中大型开发/重构（直接把 `deep-think` 当静默内功边审边做完，不弹窗打断）；
  4. 同任务冷却期：同一任务链路内已回答过一次推进方式询问后，后续轮次不再重复追问；只读子代理/隔离评审模式同样禁止触发。
- **口语许愿自动感知信号（未手打 `/deep-think`，出现以下口语表达时触发）**：
  - 模糊许愿 / 0→1 新点子 / 不知怎么用：如“我有个想法/构想…”、“我想要在界面里一键…”、“我还不知道怎么用，能给个快捷方式吗”、“这方面我不懂，你能帮我做什么”（→ `align` 或 `spike`）；
  - 反复踩坑 / 吐槽鸡肋 / 求颠覆升级：如“感觉它又不运行了/又挂了”、“怎么改了两次还是不行”、“这环节有点鸡肋”、“能不能比之前强 100 倍/彻底重做”（→ `challenge` 或 `retro`）；
  - 体感不满 / 做前端 UI / 想先看样子：如“帮我做个前端界面/给点 UI 建议”、“这个页面有点丑/太廉价了”、“要有小巧思/把美感放大 100 倍”、“先做个界面大纲让我看看”、“做几版挑挑”（→ `ui-taste` + `spike`，精修可联动体验打磨技能）；
  - 开放求迭代 / 嫌臃肿想大改 / 离场验收：如“还能怎么迭代”、“越改越乱了，全面整改”、“离开局域网/换机器还能不能稳用，验收一下”（→ `challenge` / `code-audit` / `red-team`）。
- **先读路由入口 → 大白话一问 → 选后单读分支**：
  1. 识别到上述口语信号时，第一步先轻量读取 `~/.gemini/config/skills/deep-think/SKILL.md`（禁预读 `references/*.md`），可同步做必要只读实查；
  2. 用一次选择题把用户原话翻译成 2~3 个纯大白话推进选项，直接写清“这么做你会先看到什么结果”（首项标 `(Recommended)`，末项固定附带「不用先梳理，按常规方式直接开干」）；
  3. 用户点选后再单读对应的 1 份 `references/*.md` 执行；选“直接开干”则静默跳过。
```

---

## 使用示例

- **需求对齐 / Agent 设计（`align`）**：`/deep-think 我想做个自动整理竞品日报的助手，先反向采访我捋清目标，再帮我设计提示词和 Anti-Job 禁令`
- **挑战前提 / 阶跃优化（`challenge`）**：`/deep-think 这个导入接口太慢且连改两次都没好，按 Attack the Premise 查前提并给出提速 100 倍思路`
- **多版试错 / 爬山法（`spike`）**：`/deep-think 别光列方案了，直接出 4 版不同交互原型挑一挑` 或 `/deep-think 用爬山法把解析耗时压下来`
- **方案红队挑刺（`red-team`）**：`/deep-think red-team 过一遍这个分表迁移方案的架构六纪律和二三阶影响`
- **代码体检 / 强制减法（`code-audit`）**：`/deep-think code-audit 审计 src/core，查清 How/Why 后先做减法删一半冗余并清理废话注释`
- **复盘与四层防坑（`retro`）**：`/deep-think retro 复盘最近两周的回滚，按从硬到软四层防坑堵死漏洞`
- **点名 24 原则速控**：`/deep-think 用 Boundary Discipline 和 Type System Discipline 审一下这几个文件`

---

## 许可协议

本项目采用 [MIT License](./LICENSE) 开源。
