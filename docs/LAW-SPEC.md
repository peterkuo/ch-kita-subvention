# LAW-SPEC — `ch-kita-subvention` (`Switzerland (Federal · Canton Bern · City of Zurich)` `2026`)

> **Truth-First Constitution (R274 r3 #3431 生效)**：
> 1. **沒有經過查核的真實知識規格，不開發。**（寫任何 `descriptor.json`、`calc.js`、`app.js` 或 Oracle 之前，必須先完成本文件並通過 R0 獨立雙核。）
> 2. **沒有確認真實依據的變動，不修改既有計算規則。**（凡例行巡檢或外界回報異動，必先走「變更核實閘門」確認是否為已生效修法；只要確認本文件不合現況，即使舊自動化測試全綠，App 也必須連動修改。）
> 3. **Oracle 必須獨立推導自一次官方法源**，禁止從 `descriptor.json` 或程式執行結果反推標準答案。

---

## 1. Metadata & Effective Window

- **App Slug**: `ch-kita-subvention`
- **Primary Model / Region**: `M14` (L2 Statutory / Regulatory Benefit & Tax-Offset Calculator) · `CH` (`timeZone`: `Europe/Zurich`)
- **Active Law Window**: `2026-01-01` to `2026-12-31` (`reviewDue`: `2027-01-01`)
  - *Dual-Period 2026 RuleSets*: Federal Direct Tax childcare deduction (`DBG Art. 33 Abs. 3`, `CHF 25,800` per child) and City of Zurich `VO KB` (`AS 410.130`) apply continuously across `2026-01-01` to `2026-12-31`. Canton Bern `FKJV` (`BSG 860.22`) undergoes a mid-year partial revision on `2026-08-01`; therefore this specification defines TWO dated 2026 rule sets selected by the effective date (`Europe/Zurich`):
    - `ch-kita-2026-p1`: `2026-01-01` to `2026-07-31` (Bern pre-revision `FKJV`: `MinmE = CHF 43,000`, `MaxmE = CHF 160,000`, infant `< 12m`, `MaxV = 150.00 / 100.00 / 75.00`; income basis generally 2024 tax year).
    - `ch-kita-2026-p2`: `2026-08-01` to `2026-12-31` (Bern revised `FKJV`: `MinmE = CHF 49,000`, `MaxmE = CHF 170,000`, infant `< 18m`, `MaxV = 157.50 / 105.00 / 78.80`; income basis generally 2025 tax year).
- **R0 Status**: `R0-VERIFIED`（獨立雙核通過 · Checked At: `2026-12-30` · Independent R0 audit verified against primary statutory texts）
- **Rule pin**:
  - `CH-FED-DBG-33-3-2026` (`v2026.1`): Federal Direct Tax (`DBG Art. 33 Abs. 3`, `SR 642.11`) per-child childcare deduction ceiling `CHF 25,800` per qualifying child under age 14 (`2026-01-01` – `2026-12-31`); calculated strictly per child `D = Σ min(C_i, 25,800)`; excludes 2027 indexed ceiling (`CHF 25,900`).
  - `CH-BE-FKJV-2026-P1` (`v2026.1`, `2026-01-01` – `2026-07-31`) & `CH-BE-FKJV-2026-P2` (`v2026.2`, `2026-08-01` – `2026-12-31`): Canton Bern `FKJV` (`BSG 860.22`, `Art. 31, 38, 51–58` & `Anhang 1`): per-family-member `Familienabzug` (`Art. 54 Abs. 1`: `N × per-member rate` for `N ≥ 3`, `0` for `N = 2`), `5%` net-wealth inclusion (`Art. 53`), `CHF 7.00/day` mandatory minimum parent co-pay (`Minimalbeitrag`, `Art. 58`), `20` billing days/month at `100%` (`vBPKita`). Excludes alternating-custody half-deduction (`Art. 54 Abs. 3`), municipal top-ups (e.g., Stadt Bern), and day-family (`TFO`) hourly schedules.
  - `CH-ZH-CITY-VOKB-2026` (`v2026.1`, `2026-01-01` – `2026-12-31`): City of Zurich `VO KB` (`AS 410.130` / `Beitragsreglement`): `CHF 50,000` wealth allowance per parent, `10%` excess taxable wealth inclusion, `Haushaltsabzug = CHF 6,000 + CHF 6,000 × parents + CHF 6,000 × children`, `Beitragsfaktor = clamp(massgebenderBetrag / 100,000, 0, 1)`, daily parent fee `CHF 12.00 + BF × CHF 108.00` (`CHF 12.00`–`CHF 120.00`) at contracted institutions, max `240` subsidized days/year (`20` days/month at 5 days/week). Excludes other Canton Zurich municipalities outside Stadt Zürich.
  - Offline snapshot fingerprint / scope gate: Calculator validates effective date against `2026-01-01`..`2026-12-31`, refuses unsupported cantons/municipalities outside Bern (`FKJV`) and City of Zurich (`VO KB`), and never back-writes shared libraries.
- **Review**: Publicly verifiable against Swiss federal (`Fedlex` / `ESTV`), Canton Bern (`BELEX` / `be.ch` / `kiBon`), and City of Zurich (`stadt-zuerich.ch`) primary sources. Constant-rate annualized (`× 12`) projections, `CHF 0.01` `HALF_UP` product rounding, user-editable marginal tax / social-security proxies, and private Kita tariff surcharges are explicitly flagged as non-statutory product conventions/assumptions.

---

## 2. Official Primary Sources（一次官方法源）

| # | Authority / Statute / Gazette | Effective Window | Status | Official URL |
|---|---|---|---|---|
| S1 | Swiss Confederation — Bundesgesetz über die direkte Bundessteuer (`DBG`, `SR 642.11`), Art. 33 Abs. 3 (Kinderdrittbetreuungskosten) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.fedlex.admin.ch/eli/cc/1991/1184_1184_1184/de#art_33` |
| S2 | Eidgenössische Steuerverwaltung (`ESTV`) — Verordnung über den Ausgleich der Folgen der kalten Progression (`VKP`, `SR 642.119.2`), Tax Year 2026 (`CHF 25,800`) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.estv.admin.ch/estv/de/home/direkte-bundessteuer/fachinformationen-dbst/kalte-progression.html` |
| S3 | Eidgenössische Steuerverwaltung (`ESTV`) — Cold-progression adjustment for Tax Year 2027 (`CHF 25,900` per child) | `2027-01-01` – `2027-12-31` | `enacted-future`（**禁止提前套用於現行年度 2026**） | `https://www.estv.admin.ch/estv/de/home/direkte-bundessteuer/fachinformationen-dbst/kalte-progression.html` |
| S4 | Canton Bern — Verordnung über die Leistungsangebote der Familien-, Kinder- und Jugendförderung (`FKJV`, `BSG 860.22`), Art. 31, 38, 51–58 & Anhang 1 (Pre-revision P1 `2026-01-01`–`2026-07-31` & Partial Revision P2 `2026-08-01`–`2026-12-31`) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.belex.sites.be.ch/app/de/texts_of_law/860.22` |
| S5 | Canton Bern (`GSI` / `be.ch`) — Betreuungsgutscheine & `kiBon` Official Portal (`2026` P1 & P2 thresholds, max vouchers, `CHF 7.00` Minimalbeitrag) | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.be.ch/de/start/themen/familie/kinderbetreuung/betreuungsgutscheine.html` |
| S6 | City of Zurich (`Stadt Zürich`, Schul- und Sportdepartement / Sozialdepartement) — Verordnung über die familienergänzende Kinderbetreuung (`VO KB`, `AS 410.130`) & Official Beitragsrechner | `2026-01-01` – `2026-12-31` | `in-force` | `https://www.stadt-zuerich.ch/ssd/de/index/volksschule/betreuung_horte/beitragsfaktor.html` |

---

## 3. Statutory Parameters, Tables & Calculation Semantics

### 3.1 Parameters & Thresholds

#### A. Federal Direct Tax Childcare Deduction (`DBG Art. 33 Abs. 3`, Tax Year 2026 — S1, S2)
- **Statutory Deduction Ceiling (`2026`)**: **`CHF 25,800`** per qualifying child per year.
- **Per-Child Cap Semantics**: Applied **strictly per child**: `D = Σ_i min(C_i, 25,800)` (unused cap from a lower-cost child **cannot** be transferred to another child whose costs exceed `CHF 25,800`).
- **Age Eligibility**: Child has **not yet completed age 14** (`< 14` years old).
- **Qualifying Basis**: Proven third-party childcare costs (Kita, Tagesfamilie, Hort) with a direct causal link to gainful employment, education/training, or incapacity to work of the parent(s) living in the same household.
- **Note on 2027 (`enacted-future`, S3)**: Indexed to `CHF 25,900` from `2027-01-01` — **not** applied to 2026 calculations.
- **Note on Cantonal Tax Deductions & Federal Marginal Rates**: Cantonal/municipal childcare deduction ceilings differ by canton (e.g., Canton Zurich **`CHF 25,300`** for 2026; Canton Bern separate schedule). Under direct federal tax (`DBG Art. 36`), the top statutory average rate is `11.5%` while the highest marginal bracket reaches **`13.2%`** before the `11.5%` overall ceiling kicks in; combined federal + cantonal + municipal marginal rates vary by municipality and marital tariff.

#### B. Canton Bern — Betreuungsgutscheine (`FKJV`, `BSG 860.22`, Dual 2026 Periods — S4, S5)

| Parameter (`FKJV Art. 53–58 & Anhang 1`) | P1 (`2026-01-01` – `2026-07-31`) | P2 (`2026-08-01` – `2026-12-31`) | Statutory Basis |
|---|---|---|---|
| Tax-year income basis (typical) | `2024` tax assessment | `2025` tax assessment | `FKJV Art. 57` |
| `MinmE` (Lower income threshold for max voucher) | **`CHF 43,000`** | **`CHF 49,000`** | `FKJV Art. 56 Abs. 4 / Anhang 1` |
| `MaxmE` (Upper income limit; `0` voucher at/above) | **`CHF 160,000`** | **`CHF 170,000`** | `FKJV Art. 31 / Anhang 1` |
| Linear taper denominator (`MaxmE - MinmE`) | **`CHF 117,000`** | **`CHF 121,000`** | `Anhang 1 zu Art. 55 Abs. 1 FKJV` |
| Net wealth inclusion rate (`Vermögensanrechnung`) | **`5%`** of `Nettovermögen` | **`5%`** of `Nettovermögen` | `FKJV Art. 53` |
| Infant age cutoff (strict `<`) | **`< 12 months`** | **`< 18 months`** | `FKJV Art. 56` |
| `MaxV` — Infant (`1.5×` care factor) | **`CHF 150.00 / day`** | **`CHF 157.50 / day`** | `FKJV Art. 56` |
| `MaxV` — Toddler (from infant cutoff until actual kindergarten entry) | **`CHF 100.00 / day`** | **`CHF 105.00 / day`** | `FKJV Art. 56` |
| `MaxV` — Kindergarten / school-age (`Kita`, upon actual kindergarten entry `child1InKindergarten = '1'`) | **`CHF 75.00 / day`** | **`CHF 78.80 / day`** | `FKJV Art. 56` |
| Mandatory minimum parent co-pay (`Minimalbeitrag`) | **`CHF 7.00 / day`** | **`CHF 7.00 / day`** | `FKJV Art. 58` |
| Standard monthly billing days at `100%` (`5 days/wk`) | **`20 days / month`** | **`20 days / month`** | `FKJV Art. 55 Abs. 2 / Anhang 1` |

- **Definition of `netIncome` (`Art. 53 FKJV`)**: Total net employment/self-employment income of all custodial parents living in the household plus replacement income (unemployment/daily allowances, pensions), received alimony/maintenance, and gross asset yields, minus paid maintenance and allowable income-acquisition/debt-interest deductions (entered by user as `anrechenbares Nettoeinkommen` before the `5%` net-wealth addition and `Familienabzug`).
- **Canton Bern `Familienabzug` Lookup Table (`Art. 54 Abs. 1 FKJV` — PER FAMILY MEMBER!)**:
  *(Note: `Art. 54 Abs. 1` specifies a per-family-member flat deduction multiplied by total household size `N` for `N ≥ 3`. Alternating custody half-deductions under `Art. 54 Abs. 3` are excluded from v1.)*

| Family Size `N` (`Familiengrösse`: parents + dependent children in household) | Per-Member Rate (`Art. 54 Abs. 1`) | Total Statutory Deduction (`N × Rate`) |
|---|---|---|
| `2` persons (e.g., 1 parent + 1 child) | `CHF 0` | **`CHF 0`** |
| `3` persons (e.g., 2 parents + 1 child) | `CHF 3,800 / person` | **`CHF 11,400`** (`3 × 3,800`) |
| `4` persons | `CHF 6,000 / person` | **`CHF 24,000`** (`4 × 6,000`) |
| `5` persons | `CHF 7,000 / person` | **`CHF 35,000`** (`5 × 7,000`) |
| `6` persons | `CHF 7,700 / person` | **`CHF 46,200`** (`6 × 7,700`) |
| `N ≥ 6` persons (e.g., `7` persons) | `CHF 7,700 / person` | **`N × CHF 7,700`** (e.g., `7 → CHF 53,900`) |

#### C. City of Zurich — Subventionierte Kita (`VO KB`, `AS 410.130` / `Beitragsreglement` — S6)

| Parameter (`VO KB AS 410.130`) | Statutory 2026 Value | Statutory Basis |
|---|---|---|
| Wealth allowance (`Vermögensfreibetrag`) | **`CHF 50,000`** per parent (`CHF 50,000` single / `CHF 100,000` couple) | `VO KB` / `Beitragsreglement` |
| Excess taxable wealth inclusion (`Vermögensanteil`) | **`10%`** of `max(0, steuerbares Vermögen - Freibetrag)` | `VO KB` / `Beitragsreglement` |
| Household deduction (`Haushaltsabzug`) | **`CHF 6,000` base + `CHF 6,000` × parents + `CHF 6,000` × children** | `VO KB` / `Beitragsreglement` |
| `Beitragsfaktor` (`BF`) upper threshold (`Grenzbetrag`) | **`CHF 100,000`** (`BF = 100%` at/above; `0%` at/below `CHF 0`) | `VO KB` / `Beitragsreglement` |
| Minimum daily parent fee (`Minimaltarif`, `BF = 0%`) | **`CHF 12.00 / day`** | `VO KB` |
| Maximum daily parent fee (`Maximaltarif`, `BF = 100%`) | **`CHF 120.00 / day`** (contracted institutions) | `VO KB` |
| Daily sliding spread (`Max - Min`) | **`CHF 108.00 / day`** | `VO KB` |
| Maximum subsidized days per calendar year | **`240 days / year`** (`20 days / month` at `5 days/wk`; `4 days/month` per weekly day) | `VO KB` |

### 3.2 Formula, Calculation Order & Statutory Rounding

#### A. Canton Bern (`FKJV`, `Anhang 1 zu Art. 55 Abs. 1` & `Art. 58`)
1. **Anrechenbares Einkommen**:
   `anrechenbaresEinkommen = netIncome + 0.05 * max(0, netWealth)`
2. **Per-Member `Familienabzug` (`Art. 54 Abs. 1`) & Massgebendes Einkommen (`mE`)**:
   - `familienabzug = (N <= 2) ? 0 : N * rate(N)` where `rate(3)=3800`, `rate(4)=6000`, `rate(5)=7000`, `rate(>=6)=7700`.
   - `mE = max(0, anrechenbaresEinkommen - familienabzug)`
3. **Uncapped Daily Voucher (`dailyVoucherRaw`)**:
   - Using active period `(MinmE, MaxmE, MaxV)` selected by effective date (`P1` vs `P2`):
   - If `mE <= MinmE`: `dailyVoucherRaw = MaxV`
   - If `mE >= MaxmE`: `dailyVoucherRaw = 0`
   - Else (`MinmE < mE < MaxmE`):
     `dailyVoucherRaw = MaxV * (MaxmE - mE) / (MaxmE - MinmE)`
     *(algebraically identical to `Anhang 1`: `(MaxV / (MinmE - MaxmE)) * (mE - MinmE) + MaxV`)*
4. **Apply Mandatory Minimum Parent Co-Pay (`Minimalbeitrag = CHF 7.00 / day`, `Art. 58`)**:
   - `maxAllowedVoucherPerDay = max(0, kitaDailyTariff - 7.00)`
   - `effectiveVoucherPerDay = min(dailyVoucherRaw + extraordinaryAllowanceP, maxAllowedVoucherPerDay)`
   - `parentCoPayPerDay = kitaDailyTariff - effectiveVoucherPerDay`
5. **Monthly & Constant-Rate Annualized Aggregation** (`vBPKita = daysPerWeek / 5`, `monthlyDays = 20 * vBPKita = 4 * daysPerWeek`):
   - `monthlyGross = kitaDailyTariff * monthlyDays`
   - `monthlyVoucher = effectiveVoucherPerDay * monthlyDays`
   - `monthlyParentCoPay = monthlyGross - monthlyVoucher`
   - **Constant-rate annualized projection (`× 12`)**: `annualParentOutOfPocket = monthlyParentCoPay * 12` (product convention assuming constant monthly rate across 12 months; real 2026 Bern families spanning Jan–Jul and Aug–Dec have 7 months under P1 and 5 months under P2).
   - **Rounding (Product Convention)**: Exact BigInt Rappen rational arithmetic throughout, rounded at each final monetary output to **`CHF 0.01`** (`HALF_UP`).

#### B. City of Zurich (`VO KB`, `AS 410.130`)
1. **Wealth Allowance & Addition**:
   - `wealthAllowance = 50,000 * numParents` (`numParents ∈ {1, 2}`)
   - `wealthAddition = 0.10 * max(0, taxableWealth - wealthAllowance)`
2. **Household Deduction (`Haushaltsabzug`)**:
   - `haushaltsabzug = 6,000 + 6,000 * numParents + 6,000 * numChildren`
3. **Massgebender Betrag & Beitragsfaktor (`BF`)**:
   - `massgebenderBetrag = max(0, taxableIncome + wealthAddition - haushaltsabzug)`
   - `BF = min(1, max(0, massgebenderBetrag / 100,000))`
4. **Daily Parent Fee & Tariff Reduction** (contracted subsidized Kita places only, `CHF 12.00` to `CHF 120.00` parent tariff scale):
   - `parentCoPayPerDay = roundHalfUp_0.01(12.00 + BF * 108.00)` *(product convention: exact BigInt Rappen rational arithmetic rounded to `CHF 0.01` `HALF_UP` at the daily tariff stage before multiplying by `monthlyDays`)*
   - `tariffReductionVsMaxPerDay = 120.00 - parentCoPayPerDay`
   - *(Clarification: `120.00 - parentCoPayPerDay` is the parent's tariff reduction relative to the `CHF 120.00` maximum parent tariff at contracted institutions; total municipal funding paid directly to the Kita may be higher where institutional norm costs — e.g., infant places — exceed `CHF 120/day`. Any private/non-contract surcharge above `CHF 120.00` is displayed separately as a non-statutory private surcharge.)*
5. **Monthly & Constant-Rate Annualized Aggregation** (`monthlyDays = 4 * daysPerWeek`, max `20 days/month` = `240 days/year`):
   - `monthlyTariffReduction = tariffReductionVsMaxPerDay * monthlyDays`
   - `monthlyParentCoPay = parentCoPayPerDay * monthlyDays`
   - Rounding: Exact BigInt Rappen arithmetic throughout (`parentCoPayPerDay` rounded to `CHF 0.01` `HALF_UP` before monthly multiplication, matching `descriptor.json`).

#### C. Federal Tax Deduction (`DBG Art. 33 Abs. 3`) & Return-to-Work Net Gain (Statutory vs User-Editable Assumptions)
- **Statutory Hard Law (`DBG Art. 33 Abs. 3`, 2026 — Per-Child Cap)**:
  - For each qualifying child `i` under age 14 with annual net parent out-of-pocket cost `C_i`:
    - `deductible_i = min(C_i, 25,800)`
    - `excessAboveCap_i = max(0, C_i - 25,800)`
  - Total federal childcare deduction:
    - `federalDeductibleAmount = Σ_i min(C_i, 25,800)`
    - `totalExcessAboveFederalCap = Σ_i max(0, C_i - 25,800)`
- **User-Editable Estimation Proxies (Explicitly Non-Statutory)**:
  - `marginalTaxRate` (user-editable, default `20.0%`, range `0%–45%`): Combined federal + cantonal + municipal marginal income tax rate proxy.
  - `estimatedAnnualTaxSaving = federalDeductibleAmount * marginalTaxRate`
  - `netAnnualChildcareAfterTax = totalAnnualParentOutOfPocket - estimatedAnnualTaxSaving`
  - `employeeSocialSecurityRate` (user-editable, default `10.0%`, range `0%–20%`): Approximate employee `AHV/IV/EO/ALV` + `BVG/NBU` wedge on incremental second-earner salary.
  - `incrementalNetSalary = secondEarnerGrossAnnual * (1 - marginalTaxRate - employeeSocialSecurityRate)`
  - `returnToWorkNetGainAnnual = incrementalNetSalary - netAnnualChildcareAfterTax`

### 3.3 Eligibility, Exceptions & Exclusions
- **Qualifying Employment / Activity Thresholds**:
  - **Canton Bern (`FKJV Art. 38`)**: Minimum combined employment/training workload of **`120%`** (pre-enrolment / before kindergarten) or **`140%`** (post-enrolment / kindergarten & school-age) for two-parent households, and **`20%`** (pre-enrolment) or **`40%`** (post-enrolment) for single-parent households.
  - **City of Zurich (`VO KB` / `SBU`, Sozialdepartement)**: Documented childcare need (employment, training, job search, or social/integrative indication); no retroactive subsidies.
- **Exclusions (Explicitly Out of Scope)**:
  - Canton Bern `Art. 54 Abs. 3` alternating-custody (`alternierende Obhut`) half-deductions.
  - Municipal top-ups inside Canton Bern (e.g., Stadt Bern municipal supplement).
  - Canton Zurich municipalities outside Stadt Zürich.
  - Day-family (`TFO`) hourly voucher schedules and extraordinary special-needs supplements (`P > 0`, kept at `0` by default).
  - Cantonal/municipal tax deduction caps (e.g., Canton Zurich `CHF 25,300` in 2026) and enacted-future 2027 federal ceiling (`CHF 25,900`).

---

## 4. Independent Ground-Truth Spot Checks（6 筆獨立手算官方算例）

> Derived directly from Section 2–3 primary statutory text BEFORE coding:

1. **Case 1 (Bern P2 Low Income ≤ 49k, Infant `< 18m`, Per-Member Familienabzug, Min Co-Pay Cap)**: Canton Bern `FKJV` P2 (`2026-08-01`), 2 parents + 1 child (`N = 3` → `Familienabzug = 3 × 3,800 = CHF 11,400`), net income `CHF 48,000`, net wealth `CHF 20,000` (`5% = CHF 1,000`), infant `10 months` (`< 18m` → `MaxV = CHF 157.50/day`), `3 days/wk` (`12` billing days/mo), Kita tariff `CHF 130.00/day` → `anrechenbaresEinkommen = 48,000 + 1,000 = 49,000`; `mE = 49,000 - 11,400 = CHF 37,600 <= 49,000` → `dailyVoucherRaw = CHF 157.50`; capped by `Minimalbeitrag` (`CHF 7.00/day`) to `130.00 - 7.00 = CHF 123.00/day`; monthly voucher = `123.00 × 12` = **`CHF 1,476.00 / month`**, monthly parent co-pay = `7.00 × 12` = **`CHF 84.00 / month`** (`CHF 1,008.00 / year` constant-rate annualized).
2. **Case 2 (Bern P2 Mid Income Exact 50% Taper, Toddler `≥ 18m`, 4-Person Per-Member Deduction)**: Canton Bern `FKJV` P2 (`2026-08-01`), 2 parents + 2 children (`N = 4` → `Familienabzug = 4 × 6,000 = CHF 24,000`), net income `CHF 128,500`, net wealth `CHF 100,000` (`5% = CHF 5,000`), toddler `30 months` (`≥ 18m` → `MaxV = CHF 105.00/day`), `4 days/wk` (`16` billing days/mo), Kita tariff `CHF 125.00/day` → `anrechenbaresEinkommen = 128,500 + 5,000 = 133,500`; `mE = 133,500 - 24,000 = CHF 109,500`; linear ratio `(170,000 - 109,500) / 121,000 = 60,500 / 121,000 = 0.50`; `dailyVoucher = 105.00 × 0.50 = CHF 52.50/day`; `parentCoPay = 125.00 - 52.50 = CHF 72.50/day`; monthly voucher = `52.50 × 16` = **`CHF 840.00 / month`**, monthly parent co-pay = `72.50 × 16` = **`CHF 1,160.00 / month`** (`CHF 13,920.00 / year` constant-rate annualized).
3. **Case 3 (Bern P2 High Income Exact `CHF 170,000` Cliff Boundary)**: Canton Bern `FKJV` P2 (`2026-08-01`), 2 parents + 1 child (`N = 3` → `Familienabzug = CHF 11,400`), net income `CHF 176,400`, net wealth `CHF 100,000` (`5% = CHF 5,000`), toddler `24 months` (`MaxV = CHF 105.00/day`), `5 days/wk` (`20` billing days/mo), Kita tariff `CHF 130.00/day` → `anrechenbaresEinkommen = 176,400 + 5,000 = 181,400`; `mE = 181,400 - 11,400 = CHF 170,000 >= MaxmE (170,000)` → `dailyVoucher = CHF 0.00`, monthly voucher = **`CHF 0.00 / month`**, monthly parent co-pay = `130.00 × 20` = **`CHF 2,600.00 / month`** (`CHF 31,200.00 / year` constant-rate annualized).
4. **Case 4 (Bern P1 Pre-August 2026 RuleSet & `< 12m` vs `≥ 12m` Infant Cutoff)**: Canton Bern `FKJV` P1 (`2026-05-15`), 2 parents + 1 child (`N = 3` → `Familienabzug = CHF 11,400`), net income `CHF 112,900`, net wealth `CHF 0`, child `15 months` (`≥ 12m` in P1 → toddler `MaxV = CHF 100.00/day`, whereas `< 18m` in P2 would be infant `CHF 157.50/day`), `5 days/wk` (`20` billing days/mo), Kita tariff `CHF 130.00/day` → `mE = 112,900 - 11,400 = CHF 101,500`; P1 linear ratio `(160,000 - 101,500) / 117,000 = 58,500 / 117,000 = 0.50`; `dailyVoucher = 100.00 × 0.50 = CHF 50.00/day`; monthly voucher = `50.00 × 20` = **`CHF 1,000.00 / month`**, monthly parent co-pay = `80.00 × 20` = **`CHF 1,600.00 / month`**.
5. **Case 5 (City of Zurich Mid Income with Excess Wealth, `VO KB AS 410.130`)**: City of Zurich `VO KB` (`2026`), 2 parents + 1 child (`wealthAllowance = 100,000`, `Haushaltsabzug = 6,000 + 12,000 + 6,000 = CHF 24,000`), taxable income `CHF 70,000`, taxable wealth `CHF 140,000` (`excess = 40,000`, `10% = CHF 4,000`), `3 days/wk` (`12` billing days/mo), contracted max parent tariff `CHF 120.00/day` → `massgebenderBetrag = 70,000 + 4,000 - 24,000 = CHF 50,000`; `BF = 50,000 / 100,000 = 50%`; `parentCoPayPerDay = 12.00 + 0.50 × 108.00 = CHF 66.00/day`; `tariffReductionVsMaxPerDay = 120.00 - 66.00 = CHF 54.00/day`; monthly reduction = `54.00 × 12` = **`CHF 648.00 / month`**, monthly parent co-pay = `66.00 × 12` = **`CHF 792.00 / month`** (`CHF 9,504.00 / year` constant-rate annualized).
6. **Case 6 (Federal Per-Child Cap `DBG Art. 33 Abs. 3` with Unequal 2-Child Costs + Return-to-Work Net Gain)**: Two qualifying children `< 14` with annual parent out-of-pocket costs `C_1 = CHF 40,000` and `C_2 = CHF 5,000` (`total = CHF 45,000`), Federal `DBG Art. 33 Abs. 3` (`2026`) per-child cap `CHF 25,800`, second-earner incremental gross salary `CHF 60,000 / year`, user-editable marginal tax rate proxy `20.0%` + employee social-security proxy `10.0%` → `deductible_1 = min(40,000, 25,800) = CHF 25,800`; `deductible_2 = min(5,000, 25,800) = CHF 5,000`; `federalDeductibleAmount = 25,800 + 5,000` = **`CHF 30,800 / year`** (NOT `45,000`; `CHF 14,200` non-deductible excess on Child 1); `estimatedAnnualTaxSaving = 30,800 × 0.20` = **`CHF 6,160 / year`**; `netAnnualChildcareAfterTax = 45,000 - 6,160` = **`CHF 38,840 / year`**; `incrementalNetSalary = 60,000 × (1 - 0.20 - 0.10) = CHF 42,000 / year`; `returnToWorkNetGainAnnual = 42,000 - 38,840` = **`CHF 3,160 / year`** (**`CHF 263.33 / month`**).

---

## 5. Uncertainties & Open Questions
- None.

---

## 6. Change Verification Gate Log（既有 App 變更核實紀錄）

| Date | Reported Change | Classification | Primary Evidence | Action Taken |
|---|---|---|---|---|
| `2026-12-30` | Initial R0 baseline: Federal `DBG Art. 33 Abs. 3` (`CHF 25,800`, 2026), Canton Bern `FKJV` (`BSG 860.22`, P1 `2026-01-01..07-31` & P2 `2026-08-01..12-31`), City of Zurich `VO KB` (`AS 410.130`, 2026) | `verified-enacted-in-force` | S1, S2, S4, S5, S6 | Dual-verified in R0 (corrected per-member `Art. 54 Abs. 1` `Familienabzug`, dual 2026 Bern ruleSets, per-child `DBG` cap, `Art. 38` workload thresholds, `ZH` `25,300` cantonal note); promoted to `R0-VERIFIED` and cleared for build |
| `2026-12-30` | Federal Direct Tax childcare deduction cold-progression adjustment to `CHF 25,900` for Tax Year `2027` | `enacted-future-scheduled` | S3 | Logged as `enacted-future`; excluded from active `2026` rule set |

> Allowed classifications: `verified-enacted-in-force`（更新規格→Oracle→程式）｜`enacted-future-scheduled`（建未來版本規則集，不動現行）｜`draft-or-announcement`（僅追蹤，不改現行）｜`misread-or-false-alarm`（記誤判原因，維持原程式）｜`implementation-bug`（依已確認規格修程式）｜`insufficient-evidence`（暫緩變更，交叉查核）。
