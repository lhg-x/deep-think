# deep-think（`/deep-think`）— 0-Token 意图编译 · M1–M5 宏流水线 · 达尔文无限自进化（RSI）引擎

一个**0-Token 口语意图编译器（`dt.mjs route`）+ M1–M5 五挡自动变速箱 + 六层防作弊总门禁（`dt.mjs gate` / `blind-pack`）+ 达尔文快照棘轮（`dt.mjs evolve`）+ Z3 形式化不变量（L1–L7 满分 100/100）**结合的零依赖 Agent Skill：把 **5 大高频宏模式（Prompt 锻造 / 灵感破界 / 原生研发流水线 / 达尔文自进化 RSI / 维果茨基最近发展区 ZPD）**、**9 类原子工程与前端审美分支** 与 **27 条工程原则速查卡**收口为统一确定性入口。无需背冗长英文口令，说自然大白话即可在 10ms 内精准路由，让系统**越用越聪明、规则越进化越短越硬**。

---

## 核心跃迁特性（19 项零依赖机械命令 + Z3 形式化证明）

- **配套零依赖机械编译器与守护引擎（`scripts/dt.mjs`，告别纯文字软提醒）**：
  1. `node scripts/dt.mjs route "<用户原话>" [--repo=.] [--explicit]` / `route --benchmark`：**0-Token 口语意图编译器**——10ms 内确定 `M1`–`M5` 宏或原子分支、区分 `explore`（探索拍板态，自动拦截“还没想好+也可提前做”防抢跑并生成无黑话三选一 `askOptions`）与 `execute`（执行内功态），硬锁最多加载 `<=2` 份 `references/*.md`，并附带多模态外脑分流建议与 26 条黄金路由基准回归；
  2. `node scripts/dt.mjs gate [repo] [--test="<cmd>"] [--public] [--freeze-ui] [--no-new-deps] [--strict]`：**六层合一总质量门禁**——单命令串联崩溃种子锁死校验、`judge-check` 防改裁判、`doctor` 文档/命令零漂移、`pulse` 过期实验扫描、密钥/隐私扫描，以及真实测试执行与**空真假阳性（0 测试空跑）拦截**；
  3. `node scripts/dt.mjs blind-pack [repo] --spec="<事前规格>" [--test="<验收命令>"] [--base=HEAD] [--markdown]`：**零辩解写审分离盲验包编译器**——自动剥离作者主观辩解，机械打包事前规格、变更清单、门禁回执、脱敏统一 Diff 与独立只读挑刺协议，供干净上下文子代理一次盲验；
  4. `node scripts/dt.mjs evolve [dir] <check|log|status|eval|snapshot|rollback>`：**M4 达尔文无限自进化（RSI）棘轮**——融合 9 维 SkillLens 可执行评分卡 + 黄金路由基准 + 未补偿文字膨胀阻断：改前 `snapshot` 留快照、改后 `eval` 硬核对决，退步或纯堆废话一键 `rollback`；重犯错误（`--kind=correct`）强制阻断纯文字重复并下沉为 L1–L6 代码/类型/测试；
  5. `node scripts/dt.mjs doctor [skill-dir] [--public]`：0 Token 硬核校验 `SKILL.md` 行数预算（`<=65` 行）、9+1 参考文件完整性、Markdown 内部链接可达性、**`dt.mjs` CLI 命令与 `M1`–`M5` 文档零漂移**、私有账本 `.gitignore` 隔离及公开版隐私泄漏（PII / 内网 IP）；
  6. `node scripts/dt.mjs harness [repo]`：**7 层确定性工程栈体检 & 反“伪软件工厂”红灯**——实测 L1（代码形态/严格类型）→ L2（静态分析）→ L3（行为与属性测试）→ L4（形式化 SMT/TLA+ 不变量）→ L5（崩溃重放种子）→ L6（高速 CI 反馈环）硬得分；若 L7 文字厚重而硬护栏薄弱立即拉响 `metaFactorySlopAlert`；
  7. `node scripts/dt.mjs seed [repo] <list|add|lock> [...]`：**暴徒混沌压测崩溃种子库**——把压测崩溃或不变量反例存成 `.deep-think/replay-seeds/*.json`；未写出真实回归/属性测试并 `seed lock` 前，`gate` 与 `ship` 机械拒绝放行；
  8. `node scripts/dt.mjs judge-check [repo] [--base=<ref>] [--head=<ref>] [--freeze-ui] [--no-new-deps] [--strict]`：**防“改裁判”硬禁令扫描器**——机械拦截跳过测试、放宽阈值/超时/帧率门禁、净减断言、`|| true` 绕过门禁、空 `catch` 吞错、无回滚乐观更新、未批新增依赖及冻结 UI 改动；
  9. `node scripts/dt.mjs install-hook [repo]`：**一键挂载推送前防作弊钩子**——幂等写入 `.git/hooks/pre-push`，每次推送自动按提交区间跑 `judge-check`；
  10. `node scripts/dt.mjs worktree [repo] <create|list|remove> [slug]`：**M3 干净沙盒隔离器**——在系统临时目录一键拉起与回收独立 `git worktree`（支持纯中文名无碰撞哈希）；
  11. `node scripts/dt.mjs zpd [ledger] <init|status|log|rate> [...]`：**M5 维果茨基最近发展区动态难度账本**——自动追踪已学主题防炒冷饭，按读后 `1/2/3`（太浅/刚刚好/太难）反馈在 `1..5` 级间单调夹逼调难；
  12. `node scripts/dt.mjs fleet [registry-json] [--summary]`：**全书桌多项目批量体检排优**——扫描注册项目一次性跑完 7 层确定性栈 + 崩溃种子 + 30 天回滚率，按 P0→P3 排布补短板榜单；
  13. `node scripts/dt.mjs pulse [repo] [--days=30]`：实测近 30 天 **Git 回滚率（≥10% 即告警）** 并扫描全仓已过 `@sunset YYYY-MM-DD` 的僵尸实验；
  14. `node scripts/dt.mjs no-prose [repo]`：盘点全仓面向 Agent 的规则文档字节与 Token 预算及现有硬门禁；
  15. `node scripts/dt.mjs cruise-init <tsv> [goal]`：初始化单文件 6 列 TSV 科学巡航决策账本（`/show-me-your-work`）；
  16. `node scripts/dt.mjs impossible [repo] <list|add|resolve>`：维护 `IMPOSSIBLE.md` 活体模型能力边界账本；
  17. `node scripts/dt.mjs ecosystem [registry-json]`：嗅探本机已注册服务与端口，赋能跨项目飞轮复用；
  18. `node scripts/dt.mjs push-check [repo] [--public]`：**推送前全栈安全预检**——同时拦截 `.env`/密钥/PII、失锁 `failing` 崩溃种子、`judge-check` 阻断项与 `doctor` 文档漂移；
  19. `node scripts/dt.mjs ship <repo> "<msg>" [--public] [--dry-run]`：在 `push-check` 全绿前提下一键 `git commit` + 常规 `git push`（硬禁 `--force`），零手工打断。

---

## 五挡超级宏模式（M1–M5 极简口令表）

| 模式 | 适用场景 | 直接怎么说（口语或极简口令） | 你会拿到什么 |
| :--- | :--- | :--- | :--- |
| **M1 · Prompt 锻造** | 心里只有大白话想法，想先打磨成高水平指令（可跨 AI 复用），**不想让 Agent 瞎动手白烧 Token** | `/deep-think M1 我想做……`<br>或 *“先别写代码，帮我锻造个 Prompt：……”* | 3 行复述确认 + **「版1 · 即用精炼版」×「版2 · 破界野心版」**双版指令（英文必附中文对照）；**默认物理停手**，回**「版1」**或**「版2」**即刻转 M3 开干 |
| **M2 · 灵感破界** | 思路卡死、方案平庸像行活，想跨学科拉高上限或推翻假前提 | `/deep-think M2 我想做……但太普通`<br>或 *“帮我破界打开思路：……”* | **4 步连击**：跨学科 **OP Spells 咒语词**（`/reframe`）→ 顶尖行家盲区四问（`/sharpen`）→ `10x/100x` 妄想级压测与杠杆上移 → **推翻默认前提 + ≤1 小时最小验证实验** |
| **M3 · 原生研发流水线** | 从零做功能/大重构、查疑难 Bug、极端提速或过夜无人值守巡航 | `/deep-think M3 用原生流程做……`<br>或 *“实证排查这个疑难 Bug：……”* | **多版原型 + 败者基因嫁接（`Arena & Graft`）** → `worktree` 干净编码 → 暴徒压测与 **`seed` 锁死** → **`gate` 六层门禁 + `blind-pack` 独立子代理盲验** → 自动直推 |
| **M4 · 达尔文自进化 (RSI)** | 存新妙招、同一坑连踩 2 次、规则太长变笨、或给任意 Skill 做达尔文评估回滚 | • `/deep-think /evolve eval`<br>• `/deep-think /evolve correct ……`<br>• `/deep-think /evolve prune` | **`snapshot → 改进 → eval → keep/rollback` 棘轮**：9 维 SkillLens 评分 + 黄金路由基准 100% 校验；重复错按 **L1–L6 确定性栈**删软升硬 |
| **M5 · 每日认知拓展 (ZPD)** | 每天花 5 分钟跨出舒适区半步，建立跨学科底层心智模型且绝不炒冷饭 | `/deep-think M5 [可选领域]`<br>读后回 `1`（太浅）/ `2`（刚好）/ `3`（太难） | **维果茨基最近发展区**：查 `zpd` 账本去重并按历史反馈自动夹逼难度（1–5 级）→ 锚点连接 + 真案例 + 跨学科类比及失效边界 + 递进反问 |

---

## 9 大原子分支路由一览

| 分支 | 文档 | 核心能力与适用场景 |
| :--- | :--- | :--- |
| **1. `align`** | [references/align.md](./references/align.md) | M1 双轨锻造；派大活四件套（目标/护栏/事前规格/自动验收）；**工期除以 30** 拆三篮障碍；待办四象限清仓；`/reframe` + OP Spells + `/sharpen`。 |
| **2. `challenge`** | [references/challenge.md](./references/challenge.md) | M2 破界四连击；连挂 2 次立即 `Attack the Premise`；极端灌压→剖析→强删一半代码；4 关质询假提速；杠杆上移与「两人 AI 创业公司」自我颠覆。 |
| **3. `spike`** | [references/spike.md](./references/spike.md) | `Arena & Graft` 多版真原型与败者基因嫁接（必附淘汰 `Rationale`）；`worktree` 隔离；绑 `@sunset` 到期止损日与 `Kill Switch`；冻结基准单变量爬山。 |
| **4. `red-team`** | [references/red-team.md](./references/red-team.md) | 20 边状态图穷举隐式不变量（证明或交反例）；暴徒压测存 `seed` 锁死；五段式真机冷启验收；`dt.mjs gate` + `blind-pack` 零辩解写审分离盲验。 |
| **5. `code-audit`** | [references/code-audit.md](./references/code-audit.md) | `dt.mjs pulse` + `harness` 测 7 层确定性得分与反“伪软件工厂”红灯；清 `How/Why` 删 30%~50% 代码；`/no-prose` 三桶分类与盲测消融。 |
| **6. `retro`** | [references/retro.md](./references/retro.md) | M4 达尔文棘轮（`snapshot`/`eval`/`rollback`）与 7 层确定性栈（L1–L7）焊死；`IMPOSSIBLE.md` 边界记账；大事收官盲验与第一人称灵魂三问。 |
| **7. `ui-taste`** | [references/ui-taste.md](./references/ui-taste.md) | 视觉导演自由生长（Google 旗舰骨相 × 暖纸贴纸/手账 · 深海毛玻璃 Bento · 软糖轻 3D）；`extract-taste` 参考站 `:root` 反编译画布；五步 100 倍实化乘数。 |
| **8. `cruise`** | [references/cruise.md](./references/cruise.md) | `/figure-it-out` 离席睡眠巡航与低风险待办夜清：先立客观裁判与 `decision-log.tsv` 账本，科学循环试错、验绿直推，醒来交付 30 秒一页晨报。 |
| **9. `zpd`** | [references/zpd.md](./references/zpd.md) | M5 维果茨基最近发展区每日认知拓展：`dt.mjs zpd` 动态难度账本（1–5 级去重调难）+ 真实案例 + 跨学科类比失效边界 + 撤架式递进反问。 |
| **按需速查：27 原则卡** | [references/principles.md](./references/principles.md) | 覆盖 Core / Architecture / Verification / Delegation & Meta 共 27 条工程原则；按需点名单读。 |

---

## 目录结构（L1–L7 全栈 100/100 自举架构）

```text
deep-think/
├── SKILL.md                       # 轻量主路由（<=65 行硬预算）：0-Token route 入口、M1-M5 宏表、9 分支表与全局底线
├── tsconfig.json                  # L1 代码形态：零依赖 strict checkJs 类型边界（非法返回形状编译期直接阻断）
├── invariants/
│   └── dt-contracts.smt2          # L4 形式化方法：Z3 SMT-LIB2 五大核心安全与棘轮单调性定理（全部证明 unsat）
├── benchmarks/
│   └── route-golden.json          # L3/L6 黄金评测集：26 条真实口语/显式指令路由与防抢跑基准（要求 100% 通过）
├── .github/workflows/ci.yml       # L6 确定性 CI 门禁（syntax + doctor --public + route --benchmark + evolve eval + judge-check + tests + harness）
├── .deep-think/replay-seeds/      # L5 确定性崩溃重放种子库（写永久测试后才允许 lock）
├── scripts/
│   ├── dt.mjs                     # 零依赖机械编译器与守护引擎（19 命令）
│   └── dt.test.mjs                # Node 原生测试与随机属性 Fuzz 套件（含 Z3 形式化契约联动校验）
├── references/                    # 按需渐进加载（单次 <=2 份）：align / challenge / spike / red-team / code-audit / retro / ui-taste / cruise / zpd / principles
├── LICENSE                        # MIT License
└── README.md
```

---

## 安装与全栈自检

```bash
git clone https://github.com/lhg-x/deep-think.git ~/.gemini/config/skills/deep-think
cd ~/.gemini/config/skills/deep-think

# 一键跑通六层总门禁 + 26 条黄金路由基准 + 达尔文 9 维评分 + 7 层确定性栈体检
node scripts/dt.mjs route "先别改代码，帮我把这段想法打磨成高水平 Prompt"
node scripts/dt.mjs route --benchmark
node scripts/dt.mjs evolve . eval
node scripts/dt.mjs gate . --public --test="node --test scripts/dt.test.mjs"
node scripts/dt.mjs harness .
```

---

## 许可协议

本项目采用 [MIT License](./LICENSE) 开源。
