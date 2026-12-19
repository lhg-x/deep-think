---
name: deep-think
description: >-
  口语许愿感知、M1-M4 四挡宏模式与无限自进化（RSI）工程深度思考引擎。当用户显式输入 /deep-think（或 M1/M2/M3/M4、/evolve），或用日常大白话“许愿”、要求先锻造高水平 Prompt 不急着改代码（“帮我打磨/锻造Prompt”“先别动手给我指令”）、思路卡死求跨学科破界与霸王咒语 OP Spells（“方案太普通像行活”“帮我破界打开思路”）、压缩拖延排期/清空待办（“一直拖着怎么三天搞定/清空待办”）、做前端界面/提取参考站审美/放大100倍美感（“帮我做个前端页面”“照这个网站感觉做”）、吐槽体感痛点或质疑假提速（“感觉又不运行了”“连改两次没好”“提速数字真的假的”）、开启原生 worktree 研发流水线/暴徒混沌压测或过夜无人值守巡航（“用原生流程做”“我去睡了你自己摸索跑通为止”）、或触发无限自进化 RSI 与 7 层确定性栈体检（“把这个妙招存进纲领”“这个错又犯了治一下”“规则越写越长变笨了”）及结项审改三问时，优先读取本 Skill 并路由至 M1-M4 宏组合或 8 大原子分支与 27 条工程原则。纯事实问答与明确小改静默忽略。
---

# Deep Think — 口语许愿翻译 · M1-M4 宏流水线 · 无限自进化（RSI）引擎

专为**“用户用自然口语许愿，机器突破保守预期、用确定性实证与零负担单键闭环兑现，并越用越短越硬”**设计。配套零依赖机械引擎 `node <skill-dir>/scripts/dt.mjs`（`doctor` / `no-prose` / `cruise-init` / `ecosystem` / `pulse` / `impossible` / `evolve` / `worktree` / `harness` / `seed` / `fleet` / `judge-check` / `push-check` / `ship`）。

---

## 1. 核心路由、先实验后问人与双态协议

1. **先采访代码库与跑小实验，绝不拿机器能查的事消耗用户体力**：开口前先读目标代码、按需跑 `dt.mjs ecosystem` 盘点本机现成服务；几十秒小实验能定胜负的技术分叉一律实测自决，**只把纯个人偏好与不可逆高危红线留给用户拍板**。
2. **三种触发入口**：①**口语许愿自动感知**（未手打 `/deep-think` 时，仅对模糊许愿/求破界/反复故障/离席巡航/自进化触发；日常问答、明确小改、已命中其他专用 Skill、方案已明确直接可干或同任务已问过一次则**立即静默退出**；触发时禁预读 `references/*.md`，先用一次 `ask_question` 给 **2~3 个无黑话大白话选项**，首项标 `(Recommended)`，末项附「不用先梳理，按常规方式直接开干」）；②**显式 `/deep-think`（含 `M1`~`M4` / `/evolve`）直达**（禁吞掉、禁反问“要不要用”，直接按表读取对应 1~2 份 `references/*.md` 执行）；③**主控静默内功**（大架构/全仓 UX 改造前静默单读 `red-team` 融入编码，不弹窗不停报告）。
3. **「探索拍板态」vs「执行内功态」双态边界**：**探索拍板态**（问“怎么弄”、**`M1` 锻造 Prompt**、或 `spike` 多版挑风格）默认停住不改正式业务代码（同一段话同时含“还没想好”与“也可提前做好”时防抢跑先确认方向）；**执行内功态**（已下令“做掉/修好/按版1或版2开干/用原生流程做/我去睡了你搞定”）严禁卡停在纯报告，一气呵成改完并通过真机实测闭环；**凡完成大功能/架构/UI 变动且目标仓已配 Git 远端，实测与 `dt.mjs push-check` 全绿后直接 `dt.mjs ship`（`commit`+常规 `push`，禁 `--force`）自动直推，免问“要不要推送”**。
4. **快捷点名直达**：说 `M1`~`M4`、`/evolve` 或分支词直达对应模式；点名具体原则（如 `Scale Ambition to Verified Output`、`Explain the Number`）按需单读 [references/principles.md](./references/principles.md)。

---

## 2. 五挡超级宏模式（M1–M5 自动变速箱：口语或简称一键直达，无需背长英文口令）

| 宏模式 | 一句话怎么说（自然口语或极简口令） | 串联分支 | 你会直接拿到什么（机器全包闭环） |
| :--- | :--- | :--- | :--- |
| **M1 · Prompt 锻造** | `/deep-think M1 <想法>` 或 *“先别改代码，帮我把这段话打磨/锻造成高水平 Prompt”* | 单读 [align.md](./references/align.md)（子模式 M1） | **零误伤省 Token**：3 行复述确认 + **「版1·即用精炼版」×「版2·破界野心版」**双版可跨 AI 复制指令；**默认物理停手**，回**「版1」**或**「版2」**即刻无缝转 M3 开干。 |
| **M2 · 灵感破界** | `/deep-think M2 <痛点>` 或 *“思路卡死/方案太像普通行活，帮我破界打开思路”* | 组合 [challenge.md](./references/challenge.md) + [align.md](./references/align.md) | **4 步连击**：跨学科借 **OP Spells** 咒语词（`/reframe`）→ 顶尖专家盲区四问（`/sharpen`）→ `10x/100x` 妄想级压测与杠杆上移 → **推翻默认前提 + ≤1 小时最小验真实验**。 |
| **M3 · 原生研发流水线** | `/deep-think M3 <需求/Bug>` 或 *“用原生流程做…” / “实证排查这个疑难 Bug”* | 组合 [spike.md](./references/spike.md) + [red-team.md](./references/red-team.md)（过夜加 [cruise.md](./references/cruise.md)） | **拒写空洞长文**：`Arena` 多版原型 + **败者基因嫁接** → `dt.mjs worktree` 沙盒干净编码 → 暴徒混沌压测与 **`dt.mjs seed` 崩溃种子锁死** → **独立干净子代理盲验** → 验绿直推。 |
| **M4 · 无限自进化 (RSI)** | `/deep-think /evolve add\|correct\|prune` 或 *“把这个妙招存进纲领 / 这个错又犯了 / 规则太长变笨了”* | 组合 [retro.md](./references/retro.md) + [code-audit.md](./references/code-audit.md) | **`dt.mjs evolve` + `harness` 双把关**：存妙招过**防噪三问**；重复错按 **7 层确定性栈（L1–L6）** 删软升硬；反伪软件工厂红灯或硬化率告警时做 `/no-prose` 盲测瘦身。 |
| **M5 · 每日认知拓展 (ZPD)** | `/deep-think M5 [领域]` 或 *“今天给我写一篇拓展认知的文章 / 难度太简单或太难”* | 单读 [zpd.md](./references/zpd.md) | **维果茨基最近发展区**：先查 `dt.mjs zpd` 去重并按上次反馈自动调难（1–5 级）→ 锚点连接 + 真实案例 + 跨学科联想 + 递进反问 + 微迁移，读后回 `1/2/3` 动态校准。 |

---

## 3. 八大原子工程分支路由表（按需单读 + 27 原则速查）

| 分支 | 目标文件 | 口语许愿 / 体感痛点信号（无需专业词） | 排除与分流边界 |
| :--- | :--- | :--- | :--- |
| **1. `align`** | [references/align.md](./references/align.md) | **M1 锻造双版 Prompt**、模糊构想翻译、**工期除以 30 拆三篮障碍**、跨领域词穷（`/reframe` + **OP Spells 咒语词库** + `/sharpen`）、待办四象限清仓。 | 怀疑老路子不对/求四连击破界 → `challenge`（M2）；直接做多版原型嫁接 → `spike`。 |
| **2. `challenge`** | [references/challenge.md](./references/challenge.md) | **M2 破界四连击**、连改两次没好（`Attack the Premise`）、**极端灌压→剖析→强删一半代码**、`Explain the Number`、**杠杆上移（Harness Up-Level）**、两人公司颠覆。 | **纯前端 UI 审美/丝滑度/实化感严禁单独走本分支** → 必须走 `ui-taste`。 |
| **3. `spike`** | [references/spike.md](./references/spike.md) | **M3 `Arena` 多版真原型 + 败者基因嫁接（附 `Rationale`）**、`dt.mjs worktree` 干净沙盒、`@sunset YYYY-MM-DD` 到期止损、冻结基准公平爬山。 | 前端多版原型同步读 `ui-taste`；离席过夜长跑转 `cruise`；找并发漏洞走 `red-team`。 |
| **4. `red-team`** | [references/red-team.md](./references/red-team.md) | **满血隐式不变量证伪（证明或交反例）**、**暴徒压测 + `dt.mjs seed` 种子锁死**、**`dt.mjs judge-check` 防改裁判**、`/statechart`、四层验证、**M3 干净子代理盲验**。 | 还在纠结该不该做这件事本身 → `challenge`；局部无副作用小改 → 静默忽略。 |
| **5. `code-audit`** | [references/code-audit.md](./references/code-audit.md) | **`dt.mjs harness` 7 层确定性栈体检 + 反“伪软件工厂”红灯**、`dt.mjs pulse` 回滚率与僵尸实验清理、查 `How/Why` 删 30%~50% 代码、**M4 `/no-prose` 盲测消融**。 | 只查单个故障为什么挂 → `challenge`；刚连踩坑想下沉硬防线 → `retro`。 |
| **6. `retro`** | [references/retro.md](./references/retro.md) | **M4 `/evolve` 无限自进化（`add`/`correct`/`prune`）**、**7 层确定性工程栈（L1–L7）焊死** + 崩溃种子与属性测试、`IMPOSSIBLE.md` 边界账本、结项三问。 | 第一次遇到某 Bug 先修通 → `challenge`；纯清存量死代码 → `code-audit`。 |
| **7. `ui-taste`** | [references/ui-taste.md](./references/ui-taste.md) | 项目类型自动嗅探匹配「暖纸贴纸/手账 · 深海毛玻璃 Bento · 软糖轻 3D」与专属主色、`extract-taste` 参考站 `:root` 实测反编译画布、五步 100 倍实化乘数。 | 无障碍超大热区与单层直达默认强制生效；收尾精修可联动动效打磨技能。 |
| **8. `cruise`** | [references/cruise.md](./references/cruise.md) | `/figure-it-out` 离席睡眠巡航（“我去睡了你自己摸索跑通为止”）、低风险易验证待办夜间批量清零、`decision-log.tsv` 账本 + 30 秒一页极简晨报。 | 必先建客观裁判与 TSV 账本；触及模型真上限记 `IMPOSSIBLE.md`，高危红线记 `open` 绕行。 |
| **27 原则卡** | [references/principles.md](./references/principles.md) | 仅在点名工程原则或做全原则裁决时按需单读，平时不预加载。 | 汇报时翻译成大白话，禁堆英文术语。 |
| **`ignore`** | *不读取任何文件* | **仅用于非显式调用**：日常事实问答与明确小活，立即静默退出正常干活。 | 显式手打 `/deep-think` 禁用。 |

---

## 4. 全局共用底线（命中任意模式或分支均生效）

1. **无障碍零负担单键闭环（最高铁律）**：连贯工序必须封装成**单键闭环或自动巡航**，严禁拆成手工多步点按/复制粘贴半成品；自研界面默认**超大热区、单层直达、已处理自动折叠**；凡涉及全英文界面/Prompt/帖子/评论/草稿，**强制同步附上简明中文对照**。
2. **运行态实证与数字解释（`Prove It Works` & `Explain the Number`）**：结论必附真实路径、符号或真机/UI/落库证据（禁拿“编译通过”充数）；报任何提速/评测分必附**运行轮数、极值噪音底线、实测物理瓶颈与假阳性排除说明**。
3. **去废话与无限自进化硬化（`Anti-Slop` & `Infinite RSI`）**：全程说大白话，禁废话注释；重犯错误必须通过 `dt.mjs evolve` 下沉为受限 API、强类型、Lint 或测试并删掉失效软文字，让规则越用越短越硬。
4. **高危红线必问、大改验绿直推（`Anti-Job` & `Auto-Ship`）**：删不可恢复数据、花钱、改权限/密钥、社媒对外发声、强推（`git push --force`）、写生产库未获批严禁执行；**通过 `/deep-think` 完成的大功能变动在实测全绿且 `dt.mjs push-check` 无泄漏后，对已有远端的 Git 仓库默认自动 `commit & push` 直达，无需停下询问**。
5. **守卫上下文与人话归因（`Guard Context`）**：连读 >5 个大文件或查长日志下放 `research` 子代理只回精简结论；关键取舍用一句人话讲清理由。
6. **全书桌生态飞轮嗅探（`Ecosystem Flywheel`）**：0→1 新构想或求迭代时跑 `dt.mjs ecosystem`（装有收藏库 CLI 同步跑 `match`），优先组装本机上下游跨项目飞轮，严禁造孤岛轮子。
7. **评分 / 风控 / 筛选器真样本校准（`Ground-Truth Calibration`）**：禁写“全源 100% 一致否则封顶/算 0 分”一刀切规则；必用**真优质样本、带单源偏差真样本、伪装负样本**三组真数据校准。
8. **大事收官压缩写审分离 & 结项内在三问（`Milestone Clean-Verify & Self-Questioning`）**：**严禁每做一小轮就拉子代理/严审模型烧上下文**——必须等一整件大事完整收官、**先压缩成零辩解盲验包（目标规格+Diff+验收命令）**后，单次委派 **1 个独立干净上下文子代理**（如 `self` 审改一体直修验绿，或用户显式指定异构严审时用对应模型；**严禁主动开多轮 `swarm`**）做写审分离复验，**不过关处直接动手改好并跑通验证**。闭环后再以第一人称好奇心自问：①**「我真的做好了吗？」**②**「为什么没有做得更好？」**（私库防坑 vs 脱敏开源复利）③**「怎么样才能让自己实现 100 倍、10,000 倍的增长？」**。
