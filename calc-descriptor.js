'use strict';
// Auto-generated calculator-kit descriptor payload for classic script & CommonJS adapters.
(function (root) {
  const descriptor = Object.freeze({
  "schemaVersion": "1.0.0",
  "id": "ch-kita-subvention",
  "revision": "1.1.0",
  "mode": "production",
  "templates": [
    "A",
    "D",
    "E"
  ],
  "crossPeriodPolicy": "eventDate",
  "LAW_META": {
    "region": "CH",
    "jurisdiction": "CH-Federal / CH-BE / CH-ZH-City",
    "taxYear": 2026,
    "effectiveFrom": "2026-01-01",
    "effectiveTo": "2026-12-31",
    "reviewDue": "2027-01-01",
    "authority": "Swiss Confederation (DBG Art. 33 Abs. 3, SR 642.11 / ESTV VKP SR 642.119.2); Canton Bern (FKJV BSG 860.22, Art. 31, 38, 51–58 & Anhang 1); City of Zurich (VO KB AS 410.130 / Beitragsreglement)",
    "officialUrl": "https://www.fedlex.admin.ch/eli/cc/1991/1184_1184_1184/de#art_33",
    "checkedAt": "2026-12-30",
    "timeZone": "Europe/Zurich",
    "sources": [
      "Swiss Confederation — DBG Art. 33 Abs. 3 (SR 642.11) & ESTV VKP (SR 642.119.2): Tax Year 2026 Federal Direct Tax third-party childcare deduction capped strictly per qualifying child under age 14 at CHF 25,800 (D = sum_i min(C_i, 25,800)). Enacted-future 2027 cold-progression ceiling CHF 25,900 is excluded from 2026.",
      "Canton Bern — FKJV (BSG 860.22, Art. 31, 38, 51–58 & Anhang 1): Dual 2026 periods — P1 (2026-01-01 to 2026-07-31: MinmE CHF 43,000, MaxmE CHF 160,000, infant <12m, MaxV CHF 150.00/100.00/75.00, 2024 tax basis) & P2 (2026-08-01 to 2026-12-31: MinmE CHF 49,000, MaxmE CHF 170,000, infant <18m, MaxV CHF 157.50/105.00/78.80, 2025 tax basis); per-family-member Familienabzug (Art. 54 Abs. 1: N=2 -> 0, N=3 -> 11,400, N=4 -> 24,000, N=5 -> 35,000, N=6 -> 46,200, N=7 -> 53,900); 5% net-wealth inclusion (Art. 53); CHF 7.00/day Minimalbeitrag (Art. 58); 20 billing days/month at 100%.",
      "City of Zurich — VO KB (AS 410.130) & Beitragsreglement: CHF 50,000 wealth allowance per parent, 10% excess taxable wealth inclusion, Haushaltsabzug = CHF 6,000 + CHF 6,000 * parents + CHF 6,000 * children, Beitragsfaktor BF = clamp(massgebenderBetrag / 100,000, 0, 1), daily parent fee CHF 12.00 + BF * CHF 108.00 (CHF 12.00–CHF 120.00 at contracted institutions), max 240 subsidized days/year (20 days/month at 5 days/week)."
    ],
    "exclusions": [
      "Indicative local calculation for Canton Bern (FKJV) and City of Zurich (VO KB) plus Federal DBG Art. 33 Abs. 3 (2026) — does not replace an official kiBon voucher decision, Stadt Zürich Beitragsfaktor/SBU confirmation, or tax assessment.",
      "Excludes Canton Bern Art. 54 Abs. 3 alternating-custody half-deductions, municipal top-ups (e.g., Stadt Bern supplement), day-family (TFO) hourly tables, extraordinary care supplements (P > 0), other Canton Zurich municipalities outside Stadt Zürich, and cantonal/municipal tax deduction caps (e.g., Canton Zurich CHF 25,300 in 2026).",
      "Eligibility requires meeting statutory workload/need thresholds (Bern FKJV Art. 38: 120% pre-enrolment / 140% post-enrolment for couples, 20% / 40% single parent; Zurich SBU no retroactive subsidies)."
    ],
    "assumptions": [
      "All monetary values use exact integer Rappen (CHF cents) with BigInt arithmetic and CHF 0.01 HALF_UP final rounding (zero floating-point drift).",
      "Annual childcare figures are constant-rate annualized projections (12 * monthly amount); Bern families spanning Jan–Jul and Aug–Dec 2026 experience 7 months under P1 and 5 months under P2.",
      "Marginal income tax rate (default 20.0%; federal top marginal bracket reaches 13.2% under DBG Art. 36 before the 11.5% average cap, while combined rates vary by municipality) and employee social-security wedge (default 10.0%) are user-editable non-statutory proxies for the Return-to-Work Net Gain estimate."
    ]
  },
  "privacy": {
    "storage": "optIn",
    "share": "none",
    "shareFields": [],
    "allowSensitiveShare": false
  },
  "ruleSets": [
    {
      "id": "ch-kita-2026-p1",
      "from": "2026-01-01",
      "toExclusive": "2026-08-01",
      "paramsRef": "ch2026P1"
    },
    {
      "id": "ch-kita-2026-p2",
      "from": "2026-08-01",
      "toExclusive": "2027-01-01",
      "paramsRef": "ch2026P2"
    }
  ],
  "format": {
    "currency": "CHF",
    "moneyDigits": 2,
    "decimal": ".",
    "group": "'",
    "date": "YYYY-MM-DD",
    "rounding": "HALF_UP"
  },
  "inputs": [
    {
      "id": "jurisdiction",
      "type": "enum",
      "options": [
        "bern",
        "zurich"
      ],
      "default": "bern",
      "privacy": "public",
      "required": true
    },
    {
      "id": "incomeChf",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "110000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "wealthChf",
      "type": "money",
      "min": "0",
      "max": "1000000000",
      "default": "80000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "parentsCount",
      "type": "enum",
      "options": [
        "2",
        "1"
      ],
      "default": "2",
      "privacy": "private",
      "required": true
    },
    {
      "id": "childrenInHousehold",
      "type": "enum",
      "options": [
        "1",
        "2",
        "3",
        "4",
        "5"
      ],
      "default": "1",
      "privacy": "private",
      "required": true
    },
    {
      "id": "childAgeMonths",
      "type": "integer",
      "min": "0",
      "max": "167",
      "default": "24",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "child1InKindergarten",
      "type": "enum",
      "options": [
        "0",
        "1"
      ],
      "default": "0",
      "privacy": "public",
      "required": true
    },
    {
      "id": "daysPerWeek",
      "type": "enum",
      "options": [
        "1",
        "2",
        "3",
        "4",
        "5"
      ],
      "default": "3",
      "privacy": "private",
      "required": true
    },
    {
      "id": "kitaDailyTariffChf",
      "type": "money",
      "min": "1200",
      "max": "50000",
      "default": "130.00",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "secondChildAnnualCostChf",
      "type": "money",
      "min": "0",
      "max": "10000000",
      "default": "0.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "secondEarnerGrossChf",
      "type": "money",
      "min": "0",
      "max": "100000000",
      "default": "48000.00",
      "allowGrouping": false,
      "privacy": "private",
      "required": true
    },
    {
      "id": "marginalTaxPct",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "450",
      "default": "20.0",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    },
    {
      "id": "socialSecurityPct",
      "type": "decimal",
      "scale": 1,
      "min": "0",
      "max": "200",
      "default": "10.0",
      "allowGrouping": false,
      "privacy": "public",
      "required": true
    }
  ],
  "presets": [
    {
      "id": "bernMidIncome",
      "kind": "official",
      "values": {
        "jurisdiction": "bern",
        "incomeChf": "128500.00",
        "wealthChf": "100000.00",
        "parentsCount": "2",
        "childrenInHousehold": "2",
        "childAgeMonths": "30",
        "child1InKindergarten": "0",
        "daysPerWeek": "4",
        "kitaDailyTariffChf": "125.00",
        "secondChildAnnualCostChf": "0.00",
        "secondEarnerGrossChf": "48000.00",
        "marginalTaxPct": "20.0",
        "socialSecurityPct": "10.0"
      }
    },
    {
      "id": "bernLowInfant",
      "kind": "official",
      "values": {
        "jurisdiction": "bern",
        "incomeChf": "48000.00",
        "wealthChf": "20000.00",
        "parentsCount": "2",
        "childrenInHousehold": "1",
        "childAgeMonths": "10",
        "child1InKindergarten": "0",
        "daysPerWeek": "3",
        "kitaDailyTariffChf": "130.00",
        "secondChildAnnualCostChf": "0.00",
        "secondEarnerGrossChf": "36000.00",
        "marginalTaxPct": "15.0",
        "socialSecurityPct": "10.0"
      }
    },
    {
      "id": "zurichMidIncome",
      "kind": "official",
      "values": {
        "jurisdiction": "zurich",
        "incomeChf": "70000.00",
        "wealthChf": "140000.00",
        "parentsCount": "2",
        "childrenInHousehold": "1",
        "childAgeMonths": "24",
        "child1InKindergarten": "0",
        "daysPerWeek": "3",
        "kitaDailyTariffChf": "120.00",
        "secondChildAnnualCostChf": "0.00",
        "secondEarnerGrossChf": "48000.00",
        "marginalTaxPct": "20.0",
        "socialSecurityPct": "10.0"
      }
    },
    {
      "id": "bernHighTwoChildCap",
      "kind": "official",
      "values": {
        "jurisdiction": "bern",
        "incomeChf": "210000.00",
        "wealthChf": "0.00",
        "parentsCount": "2",
        "childrenInHousehold": "2",
        "childAgeMonths": "24",
        "child1InKindergarten": "0",
        "daysPerWeek": "5",
        "kitaDailyTariffChf": "160.00",
        "secondChildAnnualCostChf": "5000.00",
        "secondEarnerGrossChf": "60000.00",
        "marginalTaxPct": "20.0",
        "socialSecurityPct": "10.0"
      }
    }
  ],
  "params": {
    "ch2026P1": {
      "beMinMeRappen": "4300000",
      "beMaxMeRappen": "16000000",
      "beTaperSpanRappen": "11700000",
      "beInfantCutoffMonths": "12",
      "beKgCutoffMonths": "48",
      "beMaxVInfantRappen": "15000",
      "beMaxVToddlerRappen": "10000",
      "beMaxVKgRappen": "7500",
      "beMinCoPayDailyRappen": "700",
      "beWealthRatePct": "5",
      "zhWealthAllowPerParentRappen": "5000000",
      "zhWealthRatePct": "10",
      "zhHouseholdUnitRappen": "600000",
      "zhBfCapRappen": "10000000",
      "zhMinDailyRappen": "1200",
      "zhMaxDailyRappen": "12000",
      "zhSpreadDailyRappen": "10800",
      "fedPerChildCapRappen": "2580000",
      "maxIncomeRappen": "100000000",
      "maxWealthRappen": "1000000000",
      "minTariffRappen": "1200",
      "maxTariffRappen": "50000",
      "maxSecondChildRappen": "10000000",
      "maxMarginalTenths": "450",
      "maxSocialTenths": "200",
      "parentsIntMap": {
        "1": "1",
        "2": "2"
      },
      "childrenIntMap": {
        "1": "1",
        "2": "2",
        "3": "3",
        "4": "4",
        "5": "5"
      },
      "daysIntMap": {
        "1": "1",
        "2": "2",
        "3": "3",
        "4": "4",
        "5": "5"
      }
    },
    "ch2026P2": {
      "beMinMeRappen": "4900000",
      "beMaxMeRappen": "17000000",
      "beTaperSpanRappen": "12100000",
      "beInfantCutoffMonths": "18",
      "beKgCutoffMonths": "48",
      "beMaxVInfantRappen": "15750",
      "beMaxVToddlerRappen": "10500",
      "beMaxVKgRappen": "7880",
      "beMinCoPayDailyRappen": "700",
      "beWealthRatePct": "5",
      "zhWealthAllowPerParentRappen": "5000000",
      "zhWealthRatePct": "10",
      "zhHouseholdUnitRappen": "600000",
      "zhBfCapRappen": "10000000",
      "zhMinDailyRappen": "1200",
      "zhMaxDailyRappen": "12000",
      "zhSpreadDailyRappen": "10800",
      "fedPerChildCapRappen": "2580000",
      "maxIncomeRappen": "100000000",
      "maxWealthRappen": "1000000000",
      "minTariffRappen": "1200",
      "maxTariffRappen": "50000",
      "maxSecondChildRappen": "10000000",
      "maxMarginalTenths": "450",
      "maxSocialTenths": "200",
      "parentsIntMap": {
        "1": "1",
        "2": "2"
      },
      "childrenIntMap": {
        "1": "1",
        "2": "2",
        "3": "3",
        "4": "4",
        "5": "5"
      },
      "daysIntMap": {
        "1": "1",
        "2": "2",
        "3": "3",
        "4": "4",
        "5": "5"
      }
    }
  },
  "nodes": [
    {
      "id": "isBern",
      "op": "logic.eq",
      "args": [
        "$in.jurisdiction",
        "bern"
      ]
    },
    {
      "id": "parentsInt",
      "op": "lookup.exact",
      "args": [
        "$p.parentsIntMap",
        "$in.parentsCount"
      ]
    },
    {
      "id": "childrenInt",
      "op": "lookup.exact",
      "args": [
        "$p.childrenIntMap",
        "$in.childrenInHousehold"
      ]
    },
    {
      "id": "daysPerWeekInt",
      "op": "lookup.exact",
      "args": [
        "$p.daysIntMap",
        "$in.daysPerWeek"
      ]
    },
    {
      "id": "familySize",
      "op": "math.add",
      "args": [
        "$n.parentsInt",
        "$n.childrenInt"
      ]
    },
    {
      "id": "monthlyDays",
      "op": "math.mul",
      "args": [
        "$n.daysPerWeekInt",
        "4"
      ]
    },
    {
      "id": "annualDays",
      "op": "math.mul",
      "args": [
        "$n.monthlyDays",
        "12"
      ]
    },
    {
      "id": "beWealthAddRappen",
      "op": "math.mulDivRound",
      "args": [
        "$in.wealthChf",
        "$p.beWealthRatePct",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "beAnrechenbarRappen",
      "op": "math.add",
      "args": [
        "$in.incomeChf",
        "$n.beWealthAddRappen"
      ]
    },
    {
      "id": "isFam3",
      "op": "logic.eq",
      "args": [
        "$n.familySize",
        "3"
      ]
    },
    {
      "id": "isFam4",
      "op": "logic.eq",
      "args": [
        "$n.familySize",
        "4"
      ]
    },
    {
      "id": "isFam5",
      "op": "logic.eq",
      "args": [
        "$n.familySize",
        "5"
      ]
    },
    {
      "id": "isFam6Plus",
      "op": "logic.gte",
      "args": [
        "$n.familySize",
        "6"
      ]
    },
    {
      "id": "beFamRate6Plus",
      "op": "logic.if",
      "args": [
        "$n.isFam6Plus",
        {
          "int": "770000"
        },
        {
          "int": "0"
        }
      ]
    },
    {
      "id": "beFamRate5Plus",
      "op": "logic.if",
      "args": [
        "$n.isFam5",
        {
          "int": "700000"
        },
        "$n.beFamRate6Plus"
      ]
    },
    {
      "id": "beFamRate4Plus",
      "op": "logic.if",
      "args": [
        "$n.isFam4",
        {
          "int": "600000"
        },
        "$n.beFamRate5Plus"
      ]
    },
    {
      "id": "beFamPerMemberRappen",
      "op": "logic.if",
      "args": [
        "$n.isFam3",
        {
          "int": "380000"
        },
        "$n.beFamRate4Plus"
      ]
    },
    {
      "id": "beFamDeductionRappen",
      "op": "math.mul",
      "args": [
        "$n.familySize",
        "$n.beFamPerMemberRappen"
      ]
    },
    {
      "id": "beMeRawRappen",
      "op": "math.sub",
      "args": [
        "$n.beAnrechenbarRappen",
        "$n.beFamDeductionRappen"
      ]
    },
    {
      "id": "beMeRappen",
      "op": "math.max",
      "args": [
        "$n.beMeRawRappen",
        "0"
      ]
    },
    {
      "id": "isBeInfant",
      "op": "logic.lt",
      "args": [
        "$in.childAgeMonths",
        "$p.beInfantCutoffMonths"
      ]
    },
    {
      "id": "isBeKg",
      "op": "logic.eq",
      "args": [
        "$in.child1InKindergarten",
        "1"
      ]
    },
    {
      "id": "beMaxVToddlerOrKg",
      "op": "logic.if",
      "args": [
        "$n.isBeKg",
        "$p.beMaxVKgRappen",
        "$p.beMaxVToddlerRappen"
      ]
    },
    {
      "id": "beMaxVDailyRaw",
      "op": "logic.if",
      "args": [
        "$n.isBeInfant",
        "$p.beMaxVInfantRappen",
        "$n.beMaxVToddlerOrKg"
      ]
    },
    {
      "id": "beMaxVDailyRappen",
      "op": "math.add",
      "args": [
        "$n.beMaxVDailyRaw",
        "0"
      ]
    },
    {
      "id": "beMaxVMonthlyRappen",
      "op": "math.mul",
      "args": [
        "$n.beMaxVDailyRappen",
        "$n.monthlyDays"
      ]
    },
    {
      "id": "beAtOrBelowMin",
      "op": "logic.lte",
      "args": [
        "$n.beMeRappen",
        "$p.beMinMeRappen"
      ]
    },
    {
      "id": "beAtOrAboveMax",
      "op": "logic.gte",
      "args": [
        "$n.beMeRappen",
        "$p.beMaxMeRappen"
      ]
    },
    {
      "id": "beRemainingRaw",
      "op": "math.sub",
      "args": [
        "$p.beMaxMeRappen",
        "$n.beMeRappen"
      ]
    },
    {
      "id": "beRemaining",
      "op": "math.max",
      "args": [
        "$n.beRemainingRaw",
        "0"
      ]
    },
    {
      "id": "beLinearMonthlyRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.beMaxVMonthlyRappen",
        "$n.beRemaining",
        "$p.beTaperSpanRappen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "beAfterMaxCheckMonthly",
      "op": "logic.if",
      "args": [
        "$n.beAtOrAboveMax",
        {
          "int": "0"
        },
        "$n.beLinearMonthlyRappen"
      ]
    },
    {
      "id": "beRawMonthlyVoucherRappen",
      "op": "logic.if",
      "args": [
        "$n.beAtOrBelowMin",
        "$n.beMaxVMonthlyRappen",
        "$n.beAfterMaxCheckMonthly"
      ]
    },
    {
      "id": "beMaxAllowedDailyRaw",
      "op": "math.sub",
      "args": [
        "$in.kitaDailyTariffChf",
        "$p.beMinCoPayDailyRappen"
      ]
    },
    {
      "id": "beMaxAllowedDailyRappen",
      "op": "math.max",
      "args": [
        "$n.beMaxAllowedDailyRaw",
        "0"
      ]
    },
    {
      "id": "beMaxAllowedMonthlyRappen",
      "op": "math.mul",
      "args": [
        "$n.beMaxAllowedDailyRappen",
        "$n.monthlyDays"
      ]
    },
    {
      "id": "beMonthlyVoucherRappen",
      "op": "math.min",
      "args": [
        "$n.beRawMonthlyVoucherRappen",
        "$n.beMaxAllowedMonthlyRappen"
      ]
    },
    {
      "id": "beMonthlyGrossRappen",
      "op": "math.mul",
      "args": [
        "$in.kitaDailyTariffChf",
        "$n.monthlyDays"
      ]
    },
    {
      "id": "beMonthlyParentRappen",
      "op": "math.sub",
      "args": [
        "$n.beMonthlyGrossRappen",
        "$n.beMonthlyVoucherRappen"
      ]
    },
    {
      "id": "beDailyVoucherRappen",
      "op": "math.divRound",
      "args": [
        "$n.beMonthlyVoucherRappen",
        "$n.monthlyDays"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "beDailyParentRappen",
      "op": "math.sub",
      "args": [
        "$in.kitaDailyTariffChf",
        "$n.beDailyVoucherRappen"
      ]
    },
    {
      "id": "zhWealthAllowRappen",
      "op": "math.mul",
      "args": [
        "$n.parentsInt",
        "$p.zhWealthAllowPerParentRappen"
      ]
    },
    {
      "id": "zhExcessWealthRaw",
      "op": "math.sub",
      "args": [
        "$in.wealthChf",
        "$n.zhWealthAllowRappen"
      ]
    },
    {
      "id": "zhExcessWealthRappen",
      "op": "math.max",
      "args": [
        "$n.zhExcessWealthRaw",
        "0"
      ]
    },
    {
      "id": "zhWealthAddRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.zhExcessWealthRappen",
        "$p.zhWealthRatePct",
        "100"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "zhTotalUnits",
      "op": "math.add",
      "args": [
        "1",
        "$n.familySize"
      ]
    },
    {
      "id": "zhHaushaltsabzugRappen",
      "op": "math.mul",
      "args": [
        "$n.zhTotalUnits",
        "$p.zhHouseholdUnitRappen"
      ]
    },
    {
      "id": "zhIncPlusWealth",
      "op": "math.add",
      "args": [
        "$in.incomeChf",
        "$n.zhWealthAddRappen"
      ]
    },
    {
      "id": "zhMassgebendRaw",
      "op": "math.sub",
      "args": [
        "$n.zhIncPlusWealth",
        "$n.zhHaushaltsabzugRappen"
      ]
    },
    {
      "id": "zhMassgebendRappen",
      "op": "math.max",
      "args": [
        "$n.zhMassgebendRaw",
        "0"
      ]
    },
    {
      "id": "zhClampedMassgebendRappen",
      "op": "math.min",
      "args": [
        "$n.zhMassgebendRappen",
        "$p.zhBfCapRappen"
      ]
    },
    {
      "id": "zhBfBps",
      "op": "math.mulDivRound",
      "args": [
        "$n.zhClampedMassgebendRappen",
        "10000",
        "$p.zhBfCapRappen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "zhVariableDailyRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.zhClampedMassgebendRappen",
        "$p.zhSpreadDailyRappen",
        "$p.zhBfCapRappen"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "zhDailyParentRappen",
      "op": "math.add",
      "args": [
        "$p.zhMinDailyRappen",
        "$n.zhVariableDailyRappen"
      ]
    },
    {
      "id": "zhDailyReductionRappen",
      "op": "math.sub",
      "args": [
        "$p.zhMaxDailyRappen",
        "$n.zhDailyParentRappen"
      ]
    },
    {
      "id": "zhMonthlyGrossRappen",
      "op": "math.mul",
      "args": [
        "$p.zhMaxDailyRappen",
        "$n.monthlyDays"
      ]
    },
    {
      "id": "zhMonthlyReductionRappen",
      "op": "math.mul",
      "args": [
        "$n.zhDailyReductionRappen",
        "$n.monthlyDays"
      ]
    },
    {
      "id": "zhMonthlyParentRappen",
      "op": "math.mul",
      "args": [
        "$n.zhDailyParentRappen",
        "$n.monthlyDays"
      ]
    },
    {
      "id": "zhPrivateSurchargeRaw",
      "op": "math.sub",
      "args": [
        "$in.kitaDailyTariffChf",
        "$p.zhMaxDailyRappen"
      ]
    },
    {
      "id": "zhPrivateSurchargeDailyRappen",
      "op": "math.max",
      "args": [
        "$n.zhPrivateSurchargeRaw",
        "0"
      ]
    },
    {
      "id": "assessableIncomeRappen",
      "op": "logic.if",
      "args": [
        "$n.isBern",
        "$n.beMeRappen",
        "$n.zhMassgebendRappen"
      ]
    },
    {
      "id": "wealthAdditionRappen",
      "op": "logic.if",
      "args": [
        "$n.isBern",
        "$n.beWealthAddRappen",
        "$n.zhWealthAddRappen"
      ]
    },
    {
      "id": "householdDeductionRappen",
      "op": "logic.if",
      "args": [
        "$n.isBern",
        "$n.beFamDeductionRappen",
        "$n.zhHaushaltsabzugRappen"
      ]
    },
    {
      "id": "dailyGrossTariffRappen",
      "op": "logic.if",
      "args": [
        "$n.isBern",
        "$in.kitaDailyTariffChf",
        "$p.zhMaxDailyRappen"
      ]
    },
    {
      "id": "dailySubsidyRappen",
      "op": "logic.if",
      "args": [
        "$n.isBern",
        "$n.beDailyVoucherRappen",
        "$n.zhDailyReductionRappen"
      ]
    },
    {
      "id": "dailyParentCoPayRappen",
      "op": "logic.if",
      "args": [
        "$n.isBern",
        "$n.beDailyParentRappen",
        "$n.zhDailyParentRappen"
      ]
    },
    {
      "id": "monthlyGrossRappen",
      "op": "logic.if",
      "args": [
        "$n.isBern",
        "$n.beMonthlyGrossRappen",
        "$n.zhMonthlyGrossRappen"
      ]
    },
    {
      "id": "monthlySubsidyRappen",
      "op": "logic.if",
      "args": [
        "$n.isBern",
        "$n.beMonthlyVoucherRappen",
        "$n.zhMonthlyReductionRappen"
      ]
    },
    {
      "id": "monthlyParentCoPayRappen",
      "op": "logic.if",
      "args": [
        "$n.isBern",
        "$n.beMonthlyParentRappen",
        "$n.zhMonthlyParentRappen"
      ]
    },
    {
      "id": "privateSurchargeDailyRappen",
      "op": "logic.if",
      "args": [
        "$n.isBern",
        {
          "int": "0"
        },
        "$n.zhPrivateSurchargeDailyRappen"
      ]
    },
    {
      "id": "child1AnnualOutOfPocketRappen",
      "op": "math.mul",
      "args": [
        "$n.monthlyParentCoPayRappen",
        "12"
      ]
    },
    {
      "id": "totalAnnualOutOfPocketRappen",
      "op": "math.add",
      "args": [
        "$n.child1AnnualOutOfPocketRappen",
        "$in.secondChildAnnualCostChf"
      ]
    },
    {
      "id": "child1FedDeductibleRappen",
      "op": "math.min",
      "args": [
        "$n.child1AnnualOutOfPocketRappen",
        "$p.fedPerChildCapRappen"
      ]
    },
    {
      "id": "child2FedDeductibleRappen",
      "op": "math.min",
      "args": [
        "$in.secondChildAnnualCostChf",
        "$p.fedPerChildCapRappen"
      ]
    },
    {
      "id": "federalDeductibleAnnualRappen",
      "op": "math.add",
      "args": [
        "$n.child1FedDeductibleRappen",
        "$n.child2FedDeductibleRappen"
      ]
    },
    {
      "id": "federalExcessAnnualRappen",
      "op": "math.sub",
      "args": [
        "$n.totalAnnualOutOfPocketRappen",
        "$n.federalDeductibleAnnualRappen"
      ]
    },
    {
      "id": "estimatedAnnualTaxSavingRappen",
      "op": "math.mulDivRound",
      "args": [
        "$n.federalDeductibleAnnualRappen",
        "$in.marginalTaxPct",
        "1000"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "estimatedMonthlyTaxSavingRappen",
      "op": "math.divRound",
      "args": [
        "$n.estimatedAnnualTaxSavingRappen",
        "12"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "netAnnualChildcareAfterTaxRappen",
      "op": "math.sub",
      "args": [
        "$n.totalAnnualOutOfPocketRappen",
        "$n.estimatedAnnualTaxSavingRappen"
      ]
    },
    {
      "id": "netMonthlyChildcareAfterTaxRappen",
      "op": "math.divRound",
      "args": [
        "$n.netAnnualChildcareAfterTaxRappen",
        "12"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "combinedWedgeTenthsRaw",
      "op": "math.add",
      "args": [
        "$in.marginalTaxPct",
        "$in.socialSecurityPct"
      ]
    },
    {
      "id": "combinedWedgeTenths",
      "op": "math.min",
      "args": [
        "$n.combinedWedgeTenthsRaw",
        "1000"
      ]
    },
    {
      "id": "retainWageTenths",
      "op": "math.sub",
      "args": [
        "1000",
        "$n.combinedWedgeTenths"
      ]
    },
    {
      "id": "incrementalNetSalaryAnnualRappen",
      "op": "math.mulDivRound",
      "args": [
        "$in.secondEarnerGrossChf",
        "$n.retainWageTenths",
        "1000"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "rtwNetGainAnnualRappen",
      "op": "math.sub",
      "args": [
        "$n.incrementalNetSalaryAnnualRappen",
        "$n.netAnnualChildcareAfterTaxRappen"
      ]
    },
    {
      "id": "rtwNetGainMonthlyRappen",
      "op": "math.divRound",
      "args": [
        "$n.rtwNetGainAnnualRappen",
        "12"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "grossPos",
      "op": "logic.gt",
      "args": [
        "$n.monthlyGrossRappen",
        "0"
      ]
    },
    {
      "id": "safeGrossDenom",
      "op": "logic.if",
      "args": [
        "$n.grossPos",
        "$n.monthlyGrossRappen",
        {
          "int": "1"
        }
      ]
    },
    {
      "id": "subsidyRateBpsRaw",
      "op": "math.mulDivRound",
      "args": [
        "$n.monthlySubsidyRappen",
        "10000",
        "$n.safeGrossDenom"
      ],
      "rounding": "HALF_UP"
    },
    {
      "id": "subsidyRateBps",
      "op": "logic.if",
      "args": [
        "$n.grossPos",
        "$n.subsidyRateBpsRaw",
        {
          "int": "0"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "familySize",
      "ref": "$n.familySize",
      "type": "integer",
      "primary": false
    },
    {
      "id": "monthlyDays",
      "ref": "$n.monthlyDays",
      "type": "integer",
      "primary": false
    },
    {
      "id": "annualDays",
      "ref": "$n.annualDays",
      "type": "integer",
      "primary": false
    },
    {
      "id": "assessableIncomeRappen",
      "ref": "$n.assessableIncomeRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "wealthAdditionRappen",
      "ref": "$n.wealthAdditionRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "householdDeductionRappen",
      "ref": "$n.householdDeductionRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "beMaxVDailyRappen",
      "ref": "$n.beMaxVDailyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "zhBfBps",
      "ref": "$n.zhBfBps",
      "type": "integer",
      "primary": false
    },
    {
      "id": "dailyGrossTariffRappen",
      "ref": "$n.dailyGrossTariffRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "dailySubsidyRappen",
      "ref": "$n.dailySubsidyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "dailyParentCoPayRappen",
      "ref": "$n.dailyParentCoPayRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyGrossRappen",
      "ref": "$n.monthlyGrossRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlySubsidyRappen",
      "ref": "$n.monthlySubsidyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "monthlyParentCoPayRappen",
      "ref": "$n.monthlyParentCoPayRappen",
      "type": "money",
      "primary": true
    },
    {
      "id": "privateSurchargeDailyRappen",
      "ref": "$n.privateSurchargeDailyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "child1AnnualOutOfPocketRappen",
      "ref": "$n.child1AnnualOutOfPocketRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "totalAnnualOutOfPocketRappen",
      "ref": "$n.totalAnnualOutOfPocketRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "child1FedDeductibleRappen",
      "ref": "$n.child1FedDeductibleRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "child2FedDeductibleRappen",
      "ref": "$n.child2FedDeductibleRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "federalDeductibleAnnualRappen",
      "ref": "$n.federalDeductibleAnnualRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "federalExcessAnnualRappen",
      "ref": "$n.federalExcessAnnualRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "estimatedAnnualTaxSavingRappen",
      "ref": "$n.estimatedAnnualTaxSavingRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "estimatedMonthlyTaxSavingRappen",
      "ref": "$n.estimatedMonthlyTaxSavingRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "netAnnualChildcareAfterTaxRappen",
      "ref": "$n.netAnnualChildcareAfterTaxRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "netMonthlyChildcareAfterTaxRappen",
      "ref": "$n.netMonthlyChildcareAfterTaxRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "incrementalNetSalaryAnnualRappen",
      "ref": "$n.incrementalNetSalaryAnnualRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "rtwNetGainAnnualRappen",
      "ref": "$n.rtwNetGainAnnualRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "rtwNetGainMonthlyRappen",
      "ref": "$n.rtwNetGainMonthlyRappen",
      "type": "money",
      "primary": false
    },
    {
      "id": "subsidyRateBps",
      "ref": "$n.subsidyRateBps",
      "type": "integer",
      "primary": false
    }
  ],
  "layout": {
    "blocks": [
      {
        "type": "header"
      },
      {
        "type": "quickInputs"
      },
      {
        "type": "kpi",
        "refs": [
          "monthlyParentCoPayRappen",
          "dailyParentCoPayRappen",
          "monthlySubsidyRappen",
          "federalDeductibleAnnualRappen"
        ]
      },
      {
        "type": "compare"
      },
      {
        "type": "breakdown"
      },
      {
        "type": "actions"
      },
      {
        "type": "sources"
      }
    ],
    "mobileTabs": [
      "result",
      "input",
      "detail"
    ]
  },
  "oracles": {
    "manifest": "tools/oracles/index.json",
    "required": [
      "be-p2-low-infant-copay-floor",
      "be-p2-exact-minme-49k",
      "be-p2-mid-exact-50pct-taper",
      "be-p2-mid-nonround-91500",
      "be-p2-high-near-cliff-162400",
      "be-p2-exact-maxme-170k-cliff",
      "be-p2-above-maxme-200k",
      "be-p2-infant-17m-before-cutoff",
      "be-p2-toddler-18m-at-cutoff",
      "be-p2-toddler-48m-not-in-kg",
      "be-p2-kindergarten-48m",
      "be-p2-single-parent-n2-zero-famabzug",
      "be-p2-family-n5-35000",
      "be-p2-family-n6-46200",
      "be-p2-family-n7-53900",
      "be-p2-zero-income-minimalbeitrag",
      "be-p1-mid-exact-50pct-15m-toddler",
      "be-p1-infant-11m-before-cutoff",
      "be-p1-toddler-12m-at-cutoff",
      "be-p1-kindergarten-48m",
      "be-p1-exact-maxme-160k-cliff",
      "zh-mid-50pct-bf-excess-wealth",
      "zh-low-zero-bf-minimaltarif",
      "zh-high-100pct-bf-maximaltarif",
      "zh-single-parent-50k-wealth-allow",
      "zh-private-surcharge-separated",
      "fed-per-child-cap-unequal-38400-5000",
      "fed-per-child-cap-both-capped-51600",
      "rtw-negative-net-gain"
    ]
  },
  "acceptance": {
    "capabilities": [
      "amount",
      "boundary",
      "field"
    ],
    "print": true,
    "offline": true
  }
});
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = descriptor;
  } else {
    root.CalculatorDescriptor = descriptor;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof self !== 'undefined' ? self : this));
