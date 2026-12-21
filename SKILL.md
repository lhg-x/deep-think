---
name: deep-think
description: >-
  口语许愿0-Token意图编译、M1-M5五挡宏模式与达尔文自进化（RSI）深度思考引擎。当用户显式输入 /deep-think（或 M1-M5、/evolve），或用大白话许愿、求先锻造高水平 Prompt 不改代码（M1）、思路卡死求跨学科破界与 OP Spells（M2）、工期除以30拆障与清待办、做前端UI/反编译参考站审美/放大100倍美感、连改两次没好或质疑假提速、开启 worktree 原生研发流水线与暴徒压测种子锁死（M3）或过夜巡航、触发达尔文自进化棘轮与7层确定性栈体检（M4：存妙招/治重犯/瘦身/达尔文评分）、或写每日最近发展区认知拓展（M5/ZPD）时，先跑 dt.mjs route 编译执行契约并按需单读 <=2 份分支。纯事实问答与明确小改静默忽略。
---

# Deep Think — 0-Token 意图编译 · M1–M5 宏流水线 · 达尔文无限自进化（RSI）引擎

专为**“用户用自然口语许愿，机器用确定性编译、实证门禁与零负担单键闭环兑现，并靠达尔文棘轮越进化越短越硬”**设计。配套零依赖机械引擎 `node <skill-dir>/scripts/dt.mjs`（19 命令：`route` / `doctor` / `no-prose` / `cruise-init` / `ecosystem` / `pulse` / `impossible` / `evolve` / `worktree` / `harness` / `seed` / `fleet` / `judge-check` / `install-hook` / `zpd` / `gate` / `blind-pack` / `push-check` / `ship`）。

---

## 1. 第 0 步机械路由、先实验后问人与双态协议

1. **第 0 步必跑 0-Token 意图编译器**：收到输入先运行 `node <skill-dir>/scripts/dt.mjs route "<用户原话>" [--repo=<目标目录>] [--explicit]`，10ms 内确定 `mode`（`M1`–`M5`/`branch`/`ignore`）、`state`（`explore`/`execute`/`silent`）、唯一授权加载的 `readRefs`（**严格 ≤2 份**，禁全量乱读）、大白话 `askOptions` 与多模态分流建议 `gaOffload`；几十秒小实验能定胜负的技术分叉一律实测自决，**只把纯个人偏好与不可逆高危红线留给人类拍板**。
2. **三种触发入口**：①**口语许愿自动感知**（未手打 `/deep-think` 且 `route` 返回 `ignore` 时**立即静默退出**；返回 `explore` 时禁预读 `references/*.md`，直接用 `route.askOptions` 发起一次 `ask_question` 无黑话三选一，首项 `(Recommended)`，末项「不用先梳理，按常规方式直接开干」）；②**显式 `/deep-think`（含 `M1`–`M5` / `/evolve`）直达**（加 `--explicit`，永不 `ignore`，禁反问“要不要用”，直读 `route.readRefs` 执行）；③**主控静默内功**（大架构/全仓 UX 改造前静默单读 `red-team` 融入编码，不弹窗不停报告）。
3. **「探索拍板态」vs「执行内功态」双态硬护栏**：**探索拍板态**（`state="explore"`：问“怎么弄”、**`M1` 锻造 Prompt**、`spike` 多版挑风格，或同时含“还没想好”与“也可提前做好”触发 `antiJumpStartTriggered`）**严格物理停手不改业务代码**；**执行内功态**（`state="execute"`：已下令“做掉/修好/版1或版2/用原生流程做/我去睡了你搞定”）一气呵成改完，过 **`dt.mjs gate <repo> --test="<验收命令>"`** 全绿后，对已配 Git 远端的大功能变动直接 **`dt.mjs ship`**（含防泄密、崩溃种子锁死与防改裁判强校验，禁 `--force`）自动直推，免问“要不要推送”。
4. **原则点名速控**：点名具体原则（如 `Scale Ambition to Verified Output`、`Explain the Number`）按需单读 [references/principles.md](./references/principles.md)。

---

## 2. 五挡超级宏模式（M1–M5 自动变速箱：`dt.mjs route` 口语或简称一键直达）

| 宏模式 | 一句话怎么说（自然口语或极简口令） | 串联分支 | 你会直接拿到什么（机器全包闭环） |
| :--- | :--- | :--- | :--- |
| **M1 · Prompt 锻造** | `/deep-think M1 <想法>` 或 *“先别改代码，帮我打磨/锻造成高水平 Prompt”* | 单读 [align.md](./references/align.md)（子模式 M1） | **零误伤省 Token**：3 行复述确认 + **「版1·即用精炼版」×「版2·破界野心版」**双版可跨 AI 复制指令；**默认物理停手**，回**「版1」**或**「版2」**即刻无缝转 M3 开干。 |
| **M2 · 灵感破界** | `/deep-think M2 <痛点>` 或 *“思路卡死/方案太像普通行活，帮我破界打开思路”* | 组合 [challenge.md](./references/challenge.md) + [align.md](./references/align.md) | **4 步连击**：跨学科借 **OP Spells** 咒语词（`/reframe`）→ 顶尖专家盲区四问（`/sharpen`）→ `10x/100x` 妄想级压测与杠杆上移 → **推翻默认前提 + ≤1 小时最小验真实验**。 |
| **M3 · 原生研发流水线** | `/deep-think M3 <需求/Bug>` 或 *“用原生流程做…” / “实证排查这个疑难 Bug”* | 组合 [spike.md](./references/spike.md) + [red-team.md](./references/red-team.md)（过夜加 [cruise.md](./references/cruise.md)） | **拒写空洞长文**：`Arena` 原型 + **败者基因嫁接** → `dt.mjs worktree` 沙盒编码 → 暴徒压测与 **`dt.mjs seed` 锁死** → **`dt.mjs gate` + `blind-pack` 零辩解盲验** → 验绿直推。 |
| **M4 · 达尔文自进化 (RSI)** | `/deep-think /evolve add\|correct\|prune\|eval` 或 *“存进纲领 / 又犯了 / 给 skill 跑达尔文评分”* | 组合 [retro.md](./references/retro.md) + [code-audit.md](./references/code-audit.md) | **达尔文棘轮（`snapshot→改进→eval→保留或rollback`）**：9 维 SkillLens 评分 + 黄金路由基准 100% 门禁；重复错按 **L1–L6 确定性栈**删软升硬，反未补偿文字膨胀。 |
| **M5 · 每日认知拓展 (ZPD)** | `/deep-think M5 [领域]` 或 *“今天给我写一篇拓展认知的文章 / 1太浅 3太难”* | 单读 [zpd.md](./references/zpd.md) | **维果茨基最近发展区**：先查 `dt.mjs zpd` 去重并按上次反馈自动调难（1–5 级）→ 锚点连接 + 真实案例 + 跨学科联想 + 递进反问 + 微迁移，读后回 `1/2/3` 动态校准。 |

---

## 3. 九大原子分支路由表（按需单读 ≤2 份 + 27 原则速查）

| 分支 | 目标文件 | 口语许愿 / 体感痛点信号（无需专业词） | 排除与分流边界 |
| :--- | :--- | :--- | :--- |
| **1. `align`** | [references/align.md](./references/align.md) | **M1 锻造双版 Prompt**、模糊构想翻译、**工期除以 30 拆三篮障碍**、跨领域词穷（`/reframe` + **OP Spells** + `/sharpen`）、待办四象限清仓。 | 怀疑老路子不对/求四连击破界 → `challenge`（M2）；直接做多版原型嫁接 → `spike`。 |
| **2. `challenge`** | [references/challenge.md](./references/challenge.md) | **M2 破界四连击**、连改两次没好（`Attack the Premise`）、**极端灌压→剖析→强删一半代码**、`Explain the Number`、**杠杆上移**、两人公司颠覆。 | **纯前端 UI 审美/丝滑度/实化感严禁单独走本分支** → 必须走 `ui-taste`。 |
| **3. `spike`** | [references/spike.md](./references/spike.md) | **M3 `Arena` 多版真原型 + 败者基因嫁接（附 `Rationale`）**、`dt.mjs worktree` 干净沙盒、`@sunset YYYY-MM-DD` 到期止损、冻结基准公平爬山。 | 前端多版原型同步读 `ui-taste`；离席过夜长跑转 `cruise`；找并发漏洞走 `red-team`。 |
| **4. `red-team`** | [references/red-team.md](./references/red-team.md) | **满血隐式不变量证伪（证明或交反例）**、**暴徒压测 + `dt.mjs seed` 锁死**、**`dt.mjs gate` 六层总门禁 + `blind-pack` 零辩解盲验**、`/statechart`。 | 还在纠结该不该做这件事本身 → `challenge`；局部无副作用小改 → 静默忽略。 |
| **5. `code-audit`** | [references/code-audit.md](./references/code-audit.md) | **`dt.mjs harness` 7 层确定性栈体检 + 反“伪软件工厂”红灯**、`dt.mjs pulse` 回滚率与僵尸实验清理、查 `How/Why` 删 30%~50% 代码、**`/no-prose` 盲测消融**。 | 只查单个故障为什么挂 → `challenge`；刚连踩坑想下沉硬防线 → `retro`。 |
| **6. `retro`** | [references/retro.md](./references/retro.md) | **M4 `/evolve` 达尔文棘轮（`snapshot`/`eval`/`rollback`/`check`/`log`）**、**7 层确定性栈（L1–L7）焊死**、`IMPOSSIBLE.md` 边界账本、结项灵魂三问。 | 第一次遇到某 Bug 先修通 → `challenge`；纯清存量死代码 → `code-audit`。 |
| **7. `ui-taste`** | [references/ui-taste.md](./references/ui-taste.md) | 视觉导演定调（Google 旗舰骨相 × 暖纸贴纸/手账 · 深海毛玻璃 Bento · 软糖轻 3D）、`extract-taste` 参考站 `:root` 实测反编译画布、五步 100 倍实化乘数。 | 无障碍超大热区与单层直达默认强制生效；收尾精修可联动动效打磨技能。 |
| **8. `cruise`** | [references/cruise.md](./references/cruise.md) | `/figure-it-out` 离席睡眠巡航（“我去睡了你自己摸索跑通为止”）、低风险易验证待办夜间批量清零、`decision-log.tsv` 账本 + 30 秒一页极简晨报。 | 必先建客观裁判与 TSV 账本；触及模型真上限记 `IMPOSSIBLE.md`，高危红线记 `open` 绕行。 |
| **9. `zpd`** | [references/zpd.md](./references/zpd.md) | **M5 维果茨基最近发展区**：`dt.mjs zpd` 账本防重定级（1–5 级）+ 跨学科脚手架文章 + `1/2/3` 读后动态升降难度。 | `ZPD-LEDGER.tsv` 与 `EVOLUTION.tsv` 属私有账本，`.gitignore` 强制隔离禁推公开仓。 |
| **27 原则卡** | [references/principles.md](./references/principles.md) | 仅在点名工程原则或做全原则裁决时按需单读，平时不预加载。 | 汇报时翻译成大白话，禁堆英文术语。 |

---

## 4. 全局共用底线（命中任意模式或分支均生效）

1. **无障碍零负担单键闭环（最高铁律）**：连贯工序必须封装成**单键闭环或自动巡航**，严禁拆成手工多步点按/复制粘贴半成品；自研界面默认**超大热区、单层直达、已处理自动折叠**；凡涉及全英文界面/Prompt/帖子/评论/草稿，**强制同步附上简明中文对照**。
2. **运行态实证、防空真与数字解释（`Prove It Works` & `Explain the Number`）**：结论必附真实路径、符号或真机/落库证据（`dt.mjs gate --test="..."` 自动拦截 0 测试空跑假阳性）；报任何提速/评测分必附**运行轮数、极值噪音底线、实测物理瓶颈与假阳性排除说明**。
3. **去废话与达尔文自进化硬化（`Anti-Slop` & `Darwinian RSI`）**：全程说大白话，禁废话注释；重犯错误必经 `dt.mjs evolve` 下沉为 L1–L6 代码/类型/形式化不变量/测试并删失效软文字；改任何 Skill 前先 `evolve snapshot`、改后 `evolve eval`，退步或未补偿膨胀立即 `rollback`。
4. **高危红线必问、六层门禁验绿直推（`Anti-Job` & `Gated Auto-Ship`）**：删不可恢复数据、花钱、改权限/密钥、社媒对外发声、强推（`--force`）、写生产库未获批严禁执行；**通过 `/deep-think` 完成的大功能变动在 `dt.mjs gate` 与 `push-check`（含崩溃种子全锁死 + `judge-check` 零篡改）全绿后，对已有远端的 Git 仓库默认自动 `dt.mjs ship` 直推，免停下询问**。
5. **守卫上下文与全书桌飞轮（`Guard Context` & `Ecosystem Flywheel`）**：连读 >5 个大文件或查长日志下放 `research` 子代理只回精简结论；0→1 新构想跑 `dt.mjs ecosystem`（装有收藏库 CLI 同步跑 `match`）组装现成飞轮，禁造孤岛轮子。
6. **评分 / 风控 / 筛选器真样本校准（`Ground-Truth Calibration`）**：禁写“全源 100% 一致否则封顶/算 0 分”一刀切规则；必用**真优质样本、带单源偏差真样本、伪装负样本**三组真数据校准。
7. **大事收官零辩解盲验 & 结项灵魂三问（`Zero-Defense Blind-Pack & Self-Questioning`）**：**严禁每做一小轮就拉子代理烧上下文**——等一整件大事收官后，运行 `dt.mjs blind-pack <repo> --spec="<事前规格>" --test="<验收命令>" --markdown` 机械生成**零辩解盲验包**，单次委派 **1 个独立干净上下文子代理**（只读挑刺用 `research`，审改一体用 `self`，**禁主动开多轮 `swarm`**）独立复验并直修闭环；收官自问：①**「我真的做好了吗？」**②**「为什么没有做得更好？」**③**「怎么样才能让自己实现 100 倍、10,000 倍的增长？」**。
