# deep-think（`/deep-think`）— 多分支工程深度思考路由器

一个轻量、纯 Markdown、渐进式加载的 Agent Skill：把 **4 类高价值工程深度思考工作流**收口为统一入口，遵循**先语义路由 → 按需单读 → 不匹配即静默忽略**协议，避免对普通任务强套评审模板或浪费上下文窗口。

---

## 核心特性

- **按需单读（渐进式加载）**：主入口 [SKILL.md](./SKILL.md) 仅做轻量语义路由，命中分支后只读取对应的 1 份 `references/*.md`（跨阶段请求最多组合 2 个分支），严禁一次性全量灌入。
- **不匹配即静默退出**：面对常规小改动、普通事实问答或简单文件操作时，静默忽略本 Skill，零干扰、零上下文开销。
- **证据驱动**：所有根因、风险、代码审计与复盘结论必须落到具体文件路径、符号名、日志或 Git 记录，拒绝空洞哲学话术与脑补低概率场景。
- **先定方向再改代码**：默认先输出诊断、评审、审计报告或规则草案；未获明确指令或确认前，不擅自大改代码或写入规则。

---

## 分支路由一览

| 分支 | 文档 | 适用场景 |
| :--- | :--- | :--- |
| **`challenge`**<br>挑战前提 + 查本质根因 | [references/challenge.md](./references/challenge.md) | 识别需求中的 XY 问题（把症状当原因、把手段当目标）；排查 Bug 时沿证据链定位深层结构根因，并对比治本方案与最小止血方案。 |
| **`red-team`**<br>红队证伪 + 二三阶影响推演 | [references/red-team.md](./references/red-team.md) | 对已有的技术方案、架构设计、重构草案或数据结构改动做“最强反对者”证伪，顺着真实依赖链推演二阶/三阶连锁影响，输出前 3~5 条最致命风险。 |
| **`code-audit`**<br>代码库系统体检 | [references/code-audit.md](./references/code-audit.md) | 对指定目录、模块或近期提交做按 ROI 排序的系统审计：拆解 Git 历史包袱与可删死代码、评估新人接手认知成本、排查慢 PR 或运行时卡顿。 |
| **`retro`**<br>复盘与规则沉淀 | [references/retro.md](./references/retro.md) | 基于 `git log`（`fix`/`hotfix`/`revert`、高频热点文件）与返工案例做共性根因聚类，将可预防问题沉淀为 `AGENTS.md` / `GEMINI.md` 规则、自动化检查或标准化 Skill。 |
| **`ignore`**<br>静默兜底 | *不读取任何文件* | 常规小改动、普通问答等不命中任一分支的任务，直接退出并按正常模式执行。 |

---

## 目录结构

```text
deep-think/
├── SKILL.md                  # 统一入口：核心路由协议、分支路由表与全局共用底线
├── references/
│   ├── challenge.md          # 分支 1：挑战前提 + 查本质根因
│   ├── red-team.md           # 分支 2：红队证伪 + 二三阶影响推演
│   ├── code-audit.md         # 分支 3：代码库体检（历史包袱 / 认知成本 / 慢 PR 与卡顿）
│   └── retro.md              # 分支 4：复盘与规则沉淀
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

## 使用示例

既可以直接通过 `/deep-think` 显式调用（支持指定分支名或中文关键词），也可以在对话中自然触发：

- **查本质根因（`challenge`）**：`/deep-think challenge 这个缓存总穿透，帮我找本质根因，别只打补丁`
- **方案红队挑刺（`red-team`）**：`/deep-think red-team 帮我挑刺这个分表迁移方案，推演一下二三阶影响`
- **代码库体检（`code-audit`）**：`/deep-think code-audit 审计 src/core 最近 30 天的变更，看看哪些历史包袱能安全删掉`
- **返工复盘沉淀（`retro`）**：`/deep-think retro 复盘最近两周的回滚和重复修 Bug，提炼成 AGENTS.md 硬规则`
- **双分支串行**：`/deep-think 先质疑这个重构需求的前提，再对当前草案做红队推演`

---

## 许可协议

本项目采用 [MIT License](./LICENSE) 开源。
