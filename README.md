# deep-think（`/deep-think`）— 口语许愿翻译与工程深度思考跃迁引擎

一个**渐进式单读路由 + 零依赖机械执行引擎（`scripts/dt.mjs`）**结合的 Agent Skill：把 **8 类高杠杆工程与前端审美深度思考分支** 与 **25 条工程原则速查卡**收口为统一入口。支持**自然大白话许愿自动感知**、**显式 `/deep-think` 直达**与**离席睡眠自动巡航（`cruise`）**，严格遵循 **先查代码与跑小实验 → 按需单读 1 份分支 → 机器单键闭环交付** 协议，把松散文字提醒硬化为可自动验证的工程结构。

---

## 核心跃迁特性

- **配套零依赖机械引擎（`scripts/dt.mjs`，告别纯文字软提醒）**：
  - `node scripts/dt.mjs doctor [--public]`：0 Token 硬核校验 `SKILL.md` 行数预算（`<=65` 行护住上下文窗口）、8+1 分支完整性、Markdown 内部链接可达性及公开版隐私泄漏（PII / 内网 IP）；
  - `node scripts/dt.mjs no-prose [repo]`：机械盘点全仓面向 Agent 的规则文档（`AGENTS.md`/`CLAUDE.md`/`GEMINI.md`/`skills`）字节与 Token 预算，并检测现有强类型/Lint/单测硬门禁；
  - `node scripts/dt.mjs cruise-init <tsv> [goal]`：一键初始化单文件 6 列 TSV 科学巡航决策账本（`/show-me-your-work`）；
  - `node scripts/dt.mjs ecosystem`：自动嗅探本机已注册的上下游服务与端口，赋能跨项目飞轮复用；
  - `node scripts/dt.mjs push-check [repo] [--public]` & `node scripts/dt.mjs ship <repo> "<msg>" [--public]`：用 `/deep-think` 完成大功能变动且实测全绿后，自动拦截 `.env`/密钥/隐私泄漏并一键执行 `git commit` + 常规 `git push`（禁 `--force`），无需人工再敲“推送”。
- **先实验后问人 & 无障碍零负担单键闭环**：
  - **实验能定的分歧绝不烦用户**：开口提问前先采访代码库与跑几十秒原型实验，只把实验测不出的纯个人偏好与不可逆高危红线翻译成 **2~3 个纯大白话选项**交给人类拍板；
  - **单键闭环 & 中英对照**：能连贯跑完的工序一律封装成单键闭环或离席自动巡航；自研前端默认超大热区、单层直达、已处理自动折叠；涉及全英文内容强制同步附简明中文对照。
- **按需单读（渐进式加载）**：主入口 [SKILL.md](./SKILL.md) 严格控制在 ~55 行以内，命中分支后只单读对应的 1 份 `references/*.md`（跨阶段最多 2 份），常规问答与明确小改静默退出零开销。
- **原则点名速控（25 条工程原则）**：覆盖 `Explain the Number`（反假提速四关质询）、`Laziness Protocol`（禁打两行传染性创可贴补丁）、`Model the Domain`（消除模糊防 Slop）、`Attack the Premise`、`The Algorithm`、`Encode Lessons in Structure`（代码园丁 `samwise`）等 25 条硬标尺。

---

## 8 大分支路由一览

| 分支 | 文档 | 核心能力与适用场景 |
| :--- | :--- | :--- |
| **1. `align`**<br>口语翻译 · `/reframe` 词穷破壁 · `/sharpen` 加深 · 工序固化 | [references/align.md](./references/align.md) | 先采访代码库再问人；大白话复述对齐 5 要素；跨陌生领域按改变产出权重教 6~10 个高杠杆专业词破壁（`/reframe`）并四问加深不扩范围（`/sharpen`）；跑通工序一键固化（`/automate-me`）。 |
| **2. `challenge`**<br>拆假前提 · 禁创可贴补丁 · `Explain the Number` · 四段漏斗 | [references/challenge.md](./references/challenge.md) | 反 XY 问题与 `The Algorithm` 五步裁剪；连挂 2 次立即 `Attack the Premise`；严禁打传染全仓的两行创可贴补丁；4 道关质询虚高提速/跑分数字；海量淘金采用 L0~L3 四段自进化漏斗。 |
| **3. `spike`**<br>多版竞争原型试错 · 防作弊公平爬山刷分 | [references/spike.md](./references/spike.md) | 隔离目录并行产出 2~4 个真差异化可交互原型（`/arena`）；或冻结冷热基准标尺与防作弊探针（`Eval Hygiene`），单变量小步爬山刷分、退化即回滚。 |
| **4. `red-team`**<br>红队证伪 · `/statechart` 状态图 · 五段式真机验收 | [references/red-team.md](./references/red-team.md) | 画出 20 边以内用户视角人话状态流转图（Mermaid `stateDiagram-v2`），猎杀并发/超时/重试下的隐式不变量反例；过架构六纪律与 `Launch → Doctor → Drive → Evidence → Cleanup` 五段式真机验收。 |
| **5. `code-audit`**<br>项目体检 · 删一半代码减法 · `/no-prose` 规则消融除草 | [references/code-audit.md](./references/code-audit.md) | 先清 `How/Why` 再卸历史包袱；量化读者认知跳数；排查慢 PR/卡顿；“删掉 30%~50% 代码”高压减法与去废话注释；用 `/no-prose` 三桶分类 + A/B/C 盲测消融将冗长规则转铸为受限 API/类型/Lint。 |
| **6. `retro`**<br>`samwise` 四层结构焊死 · 属性测试 · 结项内在三问 | [references/retro.md](./references/retro.md) | 结合未提交现场与 `git log` 聚类结构根因；按「顶层受限 API → 强类型 → 自动除草门禁 → 属性测试（Property-based Test）覆盖整类输入 → Anti-Job 软兜底」焊死漏洞；结项激发第一人称灵魂三问。 |
| **7. `ui-taste`**<br>项目风格自动嗅探 · `extract-taste` 参考站反编译 · 100 倍实化 | [references/ui-taste.md](./references/ui-taste.md) | 自动嗅探项目类型匹配「暖纸贴纸/手账 · 深海毛玻璃 Bento · 软糖轻 3D」与独立主色；支持实测反编译任意参考站 `:root` 语义 Token 与 3~6 条比例规则上隔离画布验味；叠加五步实化乘数。 |
| **8. `cruise`**<br>`/figure-it-out` 离席睡眠巡航 · TSV 决策账本 · 一页晨报 | [references/cruise.md](./references/cruise.md) | 面向“我去睡了你自己摸索跑通为止”：先立客观裁判与 `decision-log.tsv` 单文件账本，科学假设循环自主试错、连败 2 次自动换路、遇高危红线记 `open` 安全绕行，醒来交付 30 秒可读的一页极简晨报。 |
| **按需速查：25 原则卡** | [references/principles.md](./references/principles.md) | 覆盖 Core / Architecture / Verification / Delegation & Meta 共 25 条工程原则；按需点名读取。 |

---

## 目录结构

```text
deep-think/
├── SKILL.md                  # 轻量主路由（<=65 行硬预算）：双态协议、8 分支路由表与 8 条全局底线
├── scripts/
│   ├── dt.mjs                # 零依赖机械引擎：doctor / no-prose / cruise-init / ecosystem / push-check / ship
│   └── dt.test.mjs           # Node 原生自动化测试套件（含属性不变量、防泄密预检与自动推送测试）
├── references/
│   ├── align.md              # 分支 1：需求翻译 / /reframe 词穷破壁 / /sharpen 加深 / 工序固化
│   ├── challenge.md          # 分支 2：挑战前提 / 禁创可贴补丁 / Explain the Number / 四段漏斗
│   ├── spike.md              # 分支 3：多版竞争原型试错 / 公平基准爬山刷分
│   ├── red-team.md           # 分支 4：红队证伪 / /statechart 状态图 / 五段式真机验收
│   ├── code-audit.md         # 分支 5：代码体检 / 删一半代码减法 / /no-prose 规则消融与除草
│   ├── retro.md              # 分支 6：samwise 四层结构焊死 / 属性测试 / 结项内在三问
│   ├── ui-taste.md           # 分支 7：风格自动嗅探 / extract-taste 参考站反编译 / 100 倍实化
│   ├── cruise.md             # 分支 8：/figure-it-out 离席睡眠巡航 / TSV 账本 / 一页晨报
│   └── principles.md         # 按需速查卡：25 条工程原则（Principle Steering）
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
  - 模糊许愿 / 0→1 新点子 / 陌生领域词穷：如“我有个想法…”、“想要在界面一键…”、“这方面我不懂你能帮我做什么”、“把刚才跑通的固化下来”（→ `align` 或 `spike`）；
  - 反复踩坑 / 吐槽鸡肋 / 质疑假提速 / 求颠覆升级：如“感觉又不运行了”、“连改两次没好”、“这环节有点鸡肋”、“提速数字真的假的”、“比之前强 100 倍”（→ `challenge` 或 `retro`）；
  - 体感不满 / 做前端 UI / 丢参考站吸审美：如“帮我做个前端界面”、“照这个网站的感觉做”、“页面太丑/太廉价”、“把美感放大 100 倍”、“做几版挑挑”（→ `ui-taste` + `spike`）；
  - 开放求迭代 / 代码或规则臃肿 / 离场验收 / 睡眠巡航：如“还能怎么迭代”、“越改越乱/规则越写越长，全面瘦身”、“带出门/换机器还能稳用吗，验收下”、“我去睡了你自己摸索跑通为止”（→ `challenge` / `code-audit` / `red-team` / `cruise`）。
- **先查代码与跑小实验 → 大白话一问 → 选后单读分支**：先轻量读取 `deep-think/SKILL.md`（禁预读 `references/*.md`）并做必要只读实查与小实验；用一次选择题给出 2~3 个大白话推进选项（首项标 `(Recommended)`，末项附「不用先梳理，按常规方式直接开干」）；点选后再单读对应 1 份 `references/*.md` 执行。
- **大功能改动验绿自动直推**：凡用 `/deep-think` 完成大功能升级、重构或前端大改，实测验证与 `dt.mjs push-check` 防泄密预检通过后，对已配远端的 Git 仓库直接执行 `dt.mjs ship`（`commit` + 常规 `push`，禁 `--force`）自动直推，无需停下追问“要不要推送”。
```

---

## 许可协议

本项目采用 [MIT License](./LICENSE) 开源。
