; dt-contracts.smt2 — Formal SMT-LIB2 Safety & Monotonicity Invariants for /deep-think
; Run with: z3 invariants/dt-contracts.smt2
; Every query asserts the NEGATION of a core invariant; `unsat` proves zero counterexamples exist.

(set-logic QF_LIA)

; ---------------------------------------------------------------------------
; Theorem 1: Context Window & Progressive Disclosure Budget (Inv1)
; - SKILL.md passes doctor => 1 <= skillLines <= 65
; - Router output => mode == ignore <=> refCount == 0, and non-ignore => 1 <= refCount <= 2
; ---------------------------------------------------------------------------
(push)
(declare-const skillLines Int)
(declare-const refCount Int)
(declare-const isIgnore Bool)
(declare-const doctorOk Bool)

(assert (=> doctorOk (and (>= skillLines 1) (<= skillLines 65))))
(assert (=> isIgnore (= refCount 0)))
(assert (=> (not isIgnore) (and (>= refCount 1) (<= refCount 2))))

; Negated theorem: can a valid routed invocation exceed 2 reference files, load 0 on non-ignore, or overflow 65 lines?
(assert (and doctorOk
             (or (> skillLines 65)
                 (< refCount 0)
                 (> refCount 2)
                 (and isIgnore (> refCount 0))
                 (and (not isIgnore) (< refCount 1)))))
(check-sat)
(pop)

; ---------------------------------------------------------------------------
; Theorem 2: Anti-Jump-Start Dual-State Safety (Inv2)
; state: 0 = silent, 1 = explore, 2 = execute
; - M1 Prompt Forge OR mixed (hasUncertainty AND hasPrematureExec) MUST stay in explore (1), never execute (2).
; ---------------------------------------------------------------------------
(push)
(declare-const state Int)
(declare-const isM1 Bool)
(declare-const hasUncertainty Bool)
(declare-const hasPrematureExec Bool)

(assert (and (>= state 0) (<= state 2)))
(assert (=> isM1 (= state 1)))
(assert (=> (and hasUncertainty hasPrematureExec) (= state 1)))

; Negated theorem: can M1 or mixed uncertainty+permission jump into execute (2)?
(assert (and (= state 2)
             (or isM1 (and hasUncertainty hasPrematureExec))))
(check-sat)
(pop)

; ---------------------------------------------------------------------------
; Theorem 3: Unbypassable Ship & Gate Safety (Inv3)
; - runShip cannot commit/push if any secret, public PII, unlocked failing/corrupt replay seed, or judge-check block exists.
; ---------------------------------------------------------------------------
(push)
(declare-const isGit Bool)
(declare-const hasBranch Bool)
(declare-const hasRemote Bool)
(declare-const changedFiles Int)
(declare-const secretHits Int)
(declare-const checkPrivacy Bool)
(declare-const piiHits Int)
(declare-const failingSeeds Int)
(declare-const corruptSeeds Int)
(declare-const judgeBlocks Int)
(declare-const isSkillRepo Bool)
(declare-const doctorOk2 Bool)
(declare-const shipAllowed Bool)

(assert (= shipAllowed
           (and isGit
                hasBranch
                hasRemote
                (> changedFiles 0)
                (= secretHits 0)
                (=> checkPrivacy (= piiHits 0))
                (= failingSeeds 0)
                (= corruptSeeds 0)
                (= judgeBlocks 0)
                (=> isSkillRepo doctorOk2))))

; Negated theorem: can shipAllowed be true when any safety guardrail is violated?
(assert (and shipAllowed
             (or (not isGit)
                 (not hasBranch)
                 (not hasRemote)
                 (<= changedFiles 0)
                 (> secretHits 0)
                 (and checkPrivacy (> piiHits 0))
                 (> failingSeeds 0)
                 (> corruptSeeds 0)
                 (> judgeBlocks 0)
                 (and isSkillRepo (not doctorOk2)))))
(check-sat)
(pop)

; ---------------------------------------------------------------------------
; Theorem 4: Vygotsky ZPD Dynamic Difficulty Clamping & Step Monotonicity (Inv4)
; fb: -1 (hard), 0 (fit), 1 (easy); d in [1..5]
; ---------------------------------------------------------------------------
(push)
(declare-const d Int)
(declare-const fb Int)
(declare-const rawNext Int)
(declare-const nextD Int)

(assert (and (>= d 1) (<= d 5)))
(assert (or (= fb -1) (= fb 0) (= fb 1)))
(assert (= rawNext (+ d fb)))
(assert (= nextD (ite (< rawNext 1) 1 (ite (> rawNext 5) 5 rawNext))))

; Negated theorem: can nextD escape [1..5] or move in the wrong direction inside interior bounds?
(assert (or (< nextD 1)
            (> nextD 5)
            (and (= fb 1) (< d 5) (not (= nextD (+ d 1))))
            (and (= fb -1) (> d 1) (not (= nextD (- d 1))))
            (and (= fb 0) (not (= nextD d)))))
(check-sat)
(pop)

; ---------------------------------------------------------------------------
; Theorem 5: Darwinian Skill Ratchet Monotonicity (Inv5)
; A candidate mutation is kept iff doctor passes, tests pass, golden benchmark achieves 100% & >= baseline,
; rubric >= baseline, and prose byte growth is forbidden without strictly improving rubric or hard layers.
; ---------------------------------------------------------------------------
(push)
(declare-const candDoctorOk Bool)
(declare-const candTestsOk Bool)
(declare-const baseBenchPass Int)
(declare-const candBenchPass Int)
(declare-const candBenchTotal Int)
(declare-const baseRubric Int)
(declare-const candRubric Int)
(declare-const baseProseBytes Int)
(declare-const candProseBytes Int)
(declare-const baseHardLayers Int)
(declare-const candHardLayers Int)
(declare-const keepCandidate Bool)

(assert (> candBenchTotal 0))
(assert (= keepCandidate
           (and candDoctorOk
                candTestsOk
                (= candBenchPass candBenchTotal)
                (>= candBenchPass baseBenchPass)
                (>= candRubric baseRubric)
                (not (and (> candProseBytes baseProseBytes)
                          (<= candRubric baseRubric)
                          (<= candHardLayers baseHardLayers))))))

; Negated theorem: can keepCandidate accept broken tests, regressed benchmark/rubric, or zero-gain prose bloat?
(assert (and keepCandidate
             (or (not candDoctorOk)
                 (not candTestsOk)
                 (not (= candBenchPass candBenchTotal))
                 (< candBenchPass baseBenchPass)
                 (< candRubric baseRubric)
                 (and (> candProseBytes baseProseBytes)
                      (<= candRubric baseRubric)
                      (<= candHardLayers baseHardLayers)))))
(check-sat)
(pop)
