'use strict';

// Single-source-of-truth adapter delegating all Switzerland 2026 Kita Childcare Subvention
// (Canton Bern FKJV BSG 860.22 P1/P2 & City of Zurich VO KB AS 410.130) + Federal Direct Tax
// Childcare Deduction (DBG Art. 33 Abs. 3, CHF 25,800 per child) exact BigInt Rappen
// calculations to calculator-kit v1.1.0 + calc-descriptor.js.
const ChKitaSubventionCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const P2_PARAMS = DESCRIPTOR.params.ch2026P2;
const P1_PARAMS = DESCRIPTOR.params.ch2026P1;

const LAW_META = Object.freeze({
  region: 'CH',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function isLawReviewDue(now = new Date()) {
  if (!(now instanceof Date) || Number.isNaN(now.getTime())) {
    throw new TypeError('isLawReviewDue requires a valid Date');
  }
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('de-CH', {
      timeZone: LAW_META.timeZone || 'Europe/Zurich',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  const localDay = Number(`${parts.year}${parts.month}${parts.day}`);
  return localDay >= Number(LAW_META.reviewDue.replaceAll('-', ''));
}

const MAX_INCOME_RAPPEN = Number(P2_PARAMS.maxIncomeRappen); // 100000000 (CHF 1,000,000.00)
const MAX_WEALTH_RAPPEN = Number(P2_PARAMS.maxWealthRappen); // 1000000000 (CHF 10,000,000.00)
const MIN_TARIFF_RAPPEN = Number(P2_PARAMS.minTariffRappen); // 1200 (CHF 12.00)
const MAX_TARIFF_RAPPEN = Number(P2_PARAMS.maxTariffRappen); // 50000 (CHF 500.00)
const MAX_SECOND_CHILD_RAPPEN = Number(P2_PARAMS.maxSecondChildRappen); // 10000000 (CHF 100,000.00)
const MAX_MARGINAL_TENTHS = Number(P2_PARAMS.maxMarginalTenths); // 450 (45.0%)
const MAX_SOCIAL_TENTHS = Number(P2_PARAMS.maxSocialTenths); // 200 (20.0%)
const FED_PER_CHILD_CAP_RAPPEN = Number(P2_PARAMS.fedPerChildCapRappen); // 2580000 (CHF 25,800.00)

const VALID_JURISDICTIONS = Object.freeze(['bern', 'zurich']);
const VALID_RULE_PERIODS = Object.freeze(['p2', 'p1']);
const VALID_PARENTS = Object.freeze(['2', '1']);
const VALID_CHILDREN = Object.freeze(['1', '2', '3', '4', '5']);
const VALID_KG = Object.freeze(['0', '1']);
const VALID_DAYS_PER_WEEK = Object.freeze(['1', '2', '3', '4', '5']);

const DEFAULT_EVAL_DATE_P2 = '2026-09-15';
const DEFAULT_EVAL_DATE_P1 = '2026-05-15';

const RUNTIME_STATE_ALLOWED_KEYS = Object.freeze([
  'jurisdiction',
  'rulePeriod',
  'incomeRappen',
  'wealthRappen',
  'parentsCount',
  'childrenInHousehold',
  'childAgeMonths',
  'child1InKindergarten',
  'daysPerWeek',
  'kitaDailyTariffRappen',
  'secondChildAnnualCostRappen',
  'secondEarnerGrossRappen',
  'marginalTaxTenths',
  'socialSecurityTenths'
]);
const RUNTIME_STATE_KEY_SET = new Set(RUNTIME_STATE_ALLOWED_KEYS);

const RUNTIME_DRAFT_ALLOWED_KEYS = Object.freeze([
  'incomeChf',
  'wealthChf',
  'childAgeMonths',
  'kitaDailyTariffChf',
  'secondChildAnnualCostChf',
  'secondEarnerGrossChf',
  'marginalTaxPct',
  'socialSecurityPct'
]);
const RUNTIME_DRAFT_KEY_SET = new Set(RUNTIME_DRAFT_ALLOWED_KEYS);

const COMPUTE_INPUT_ALLOWED_KEYS = Object.freeze([
  'jurisdiction',
  'rulePeriod',
  'incomeChf',
  'incomeRappen',
  'wealthChf',
  'wealthRappen',
  'parentsCount',
  'childrenInHousehold',
  'childAgeMonths',
  'child1InKindergarten',
  'daysPerWeek',
  'kitaDailyTariffChf',
  'kitaDailyTariffRappen',
  'secondChildAnnualCostChf',
  'secondChildAnnualCostRappen',
  'secondEarnerGrossChf',
  'secondEarnerGrossRappen',
  'marginalTaxPct',
  'marginalTaxTenths',
  'socialSecurityPct',
  'socialSecurityTenths',
  'evaluationDate'
]);
const COMPUTE_INPUT_KEY_SET = new Set(COMPUTE_INPUT_ALLOWED_KEYS);

const OPTIONS_ALLOWED_KEYS = Object.freeze([
  'evaluationDate',
  'now'
]);
const OPTIONS_KEY_SET = new Set(OPTIONS_ALLOWED_KEYS);

const HASH_ALLOWED_KEYS = Object.freeze([
  'jur', 'rp', 'inc', 'wl', 'pa', 'ch', 'age', 'kg', 'dw', 'tf', 'c2', 'se', 'mt', 'ss'
]);
const HASH_KEY_SET = new Set(HASH_ALLOWED_KEYS);

const DEFAULT_STATE = Object.freeze({
  jurisdiction: 'bern',
  rulePeriod: 'p2',
  incomeRappen: 12850000,
  wealthRappen: 10000000,
  parentsCount: '2',
  childrenInHousehold: '2',
  childAgeMonths: 30,
  child1InKindergarten: '0',
  daysPerWeek: '4',
  kitaDailyTariffRappen: 12500,
  secondChildAnnualCostRappen: 0,
  secondEarnerGrossRappen: 4800000,
  marginalTaxTenths: 200,
  socialSecurityTenths: 100
});

const SCENARIO_PRESETS = Object.freeze({
  bernMidIncome: DEFAULT_STATE,
  bernLowInfant: Object.freeze({
    jurisdiction: 'bern',
    rulePeriod: 'p2',
    incomeRappen: 4800000,
    wealthRappen: 2000000,
    parentsCount: '2',
    childrenInHousehold: '1',
    childAgeMonths: 10,
    child1InKindergarten: '0',
    daysPerWeek: '3',
    kitaDailyTariffRappen: 13000,
    secondChildAnnualCostRappen: 0,
    secondEarnerGrossRappen: 3600000,
    marginalTaxTenths: 150,
    socialSecurityTenths: 100
  }),
  zurichMidIncome: Object.freeze({
    jurisdiction: 'zurich',
    rulePeriod: 'p2',
    incomeRappen: 7000000,
    wealthRappen: 14000000,
    parentsCount: '2',
    childrenInHousehold: '1',
    childAgeMonths: 24,
    child1InKindergarten: '0',
    daysPerWeek: '3',
    kitaDailyTariffRappen: 12000,
    secondChildAnnualCostRappen: 0,
    secondEarnerGrossRappen: 4800000,
    marginalTaxTenths: 200,
    socialSecurityTenths: 100
  }),
  bernHighTwoChildCap: Object.freeze({
    jurisdiction: 'bern',
    rulePeriod: 'p2',
    incomeRappen: 21000000,
    wealthRappen: 0,
    parentsCount: '2',
    childrenInHousehold: '2',
    childAgeMonths: 24,
    child1InKindergarten: '0',
    daysPerWeek: '5',
    kitaDailyTariffRappen: 16000,
    secondChildAnnualCostRappen: 500000,
    secondEarnerGrossRappen: 6000000,
    marginalTaxTenths: 200,
    socialSecurityTenths: 100
  })
});

function fmtChfRappen(rappen, lang = 'de-CH') {
  const isDe = lang === 'de-CH';
  return CK.formatMinorCurrencyBigInt(rappen, {
    digits: 2,
    decimal: '.',
    group: isDe ? "'" : ',',
    symbol: 'CHF',
    symbolPosition: 'prefix',
    space: '\u00a0',
    signed: false
  });
}

function fmtSignedChfRappen(rappen, lang = 'de-CH') {
  const isDe = lang === 'de-CH';
  return CK.formatMinorCurrencyBigInt(rappen, {
    digits: 2,
    decimal: '.',
    group: isDe ? "'" : ',',
    symbol: 'CHF',
    symbolPosition: 'prefix',
    space: '\u00a0',
    signed: true
  });
}

function fmtChf(major, lang = 'de-CH') {
  const minor = CK.roundMajorNumberToMinorBigInt(major, 2, 'HALF_UP');
  return fmtChfRappen(minor, lang);
}

function fmtSignedChf(major, lang = 'de-CH') {
  const minor = CK.roundMajorNumberToMinorBigInt(major, 2, 'HALF_UP');
  return fmtSignedChfRappen(minor, lang);
}

function fmtPctBps(bps) {
  const n = typeof bps === 'bigint' ? Number(bps) : bps;
  if (!Number.isSafeInteger(n)) throw new RangeError('bps must be a safe integer');
  const abs = Math.abs(n);
  const whole = Math.floor(abs / 100);
  const tenths = Math.floor((abs % 100 + 5) / 10);
  const adjWhole = tenths === 10 ? whole + 1 : whole;
  const adjTenths = tenths === 10 ? 0 : tenths;
  const sign = n < 0 ? '−' : '';
  return `${sign}${adjWhole}.${adjTenths}%`;
}

function formatRappenForInput(rappen) {
  return CK.formatMinorCurrencyBigInt(rappen, {
    digits: 2,
    decimal: '.',
    group: '',
    symbol: '',
    signed: false
  });
}

function formatTenthsForInput(tenths) {
  return CK.formatMinorCurrencyBigInt(tenths, {
    digits: 1,
    decimal: '.',
    group: '',
    symbol: '',
    signed: false
  });
}

function parseChfRappenStrict(raw, { min = 0, max = MAX_INCOME_RAPPEN } = {}) {
  if (raw === undefined || raw === null || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const normalized = trimmed.includes(',') && !trimmed.includes('.') ? trimmed.replace(',', '.') : trimmed;
  const parsed = CK.parseStrictInputNumber(normalized, {
    digits: 2,
    decimal: '.',
    group: "'",
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function parseTenthsStrict(raw, { min = 0, max = MAX_MARGINAL_TENTHS } = {}) {
  if (raw === undefined || raw === null || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  const normalized = trimmed.includes(',') && !trimmed.includes('.') ? trimmed.replace(',', '.') : trimmed;
  const parsed = CK.parseStrictInputNumber(normalized, {
    digits: 1,
    decimal: '.',
    group: "'",
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') return null;
  return Number(parsed.value);
}

function parseIntStrict(raw, { min = 0, max = 167 } = {}) {
  if (raw === undefined || raw === null || typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const n = Number(trimmed);
  if (!Number.isSafeInteger(n) || n < min || n > max) return null;
  return n;
}

function assertSafeIntInRange(val, min, max, label) {
  if (typeof val !== 'number' || !Number.isSafeInteger(val) || val < min || val > max) {
    throw new TypeError(`${label} must be an integer in [${min}, ${max}]`);
  }
  return val;
}

function normalizeStateRuntime(raw) {
  CK.assertPlainObjectKeys(raw, RUNTIME_STATE_KEY_SET, {
    allowUndefinedValues: false,
    rejectAccessors: true,
    label: 'state'
  });
  const s = { ...DEFAULT_STATE, ...raw };
  if (!VALID_JURISDICTIONS.includes(s.jurisdiction)) {
    throw new TypeError(`Invalid jurisdiction: ${s.jurisdiction}`);
  }
  if (!VALID_RULE_PERIODS.includes(s.rulePeriod)) {
    throw new TypeError(`Invalid rulePeriod: ${s.rulePeriod}`);
  }
  if (!VALID_PARENTS.includes(s.parentsCount)) {
    throw new TypeError(`Invalid parentsCount: ${s.parentsCount}`);
  }
  if (!VALID_CHILDREN.includes(s.childrenInHousehold)) {
    throw new TypeError(`Invalid childrenInHousehold: ${s.childrenInHousehold}`);
  }
  if (!VALID_KG.includes(s.child1InKindergarten)) {
    throw new TypeError(`Invalid child1InKindergarten: ${s.child1InKindergarten}`);
  }
  if (!VALID_DAYS_PER_WEEK.includes(s.daysPerWeek)) {
    throw new TypeError(`Invalid daysPerWeek: ${s.daysPerWeek}`);
  }
  return {
    jurisdiction: s.jurisdiction,
    rulePeriod: s.rulePeriod,
    incomeRappen: assertSafeIntInRange(s.incomeRappen, 0, MAX_INCOME_RAPPEN, 'incomeRappen'),
    wealthRappen: assertSafeIntInRange(s.wealthRappen, 0, MAX_WEALTH_RAPPEN, 'wealthRappen'),
    parentsCount: s.parentsCount,
    childrenInHousehold: s.childrenInHousehold,
    childAgeMonths: assertSafeIntInRange(s.childAgeMonths, 0, 167, 'childAgeMonths'),
    child1InKindergarten: s.child1InKindergarten,
    daysPerWeek: s.daysPerWeek,
    kitaDailyTariffRappen: assertSafeIntInRange(s.kitaDailyTariffRappen, MIN_TARIFF_RAPPEN, MAX_TARIFF_RAPPEN, 'kitaDailyTariffRappen'),
    secondChildAnnualCostRappen: assertSafeIntInRange(s.secondChildAnnualCostRappen, 0, MAX_SECOND_CHILD_RAPPEN, 'secondChildAnnualCostRappen'),
    secondEarnerGrossRappen: assertSafeIntInRange(s.secondEarnerGrossRappen, 0, MAX_INCOME_RAPPEN, 'secondEarnerGrossRappen'),
    marginalTaxTenths: assertSafeIntInRange(s.marginalTaxTenths, 0, MAX_MARGINAL_TENTHS, 'marginalTaxTenths'),
    socialSecurityTenths: assertSafeIntInRange(s.socialSecurityTenths, 0, MAX_SOCIAL_TENTHS, 'socialSecurityTenths')
  };
}

function encodeScenarioHash(state) {
  const s = normalizeStateRuntime(state);
  const parts = [
    `jur=${s.jurisdiction}`,
    `rp=${s.rulePeriod}`,
    `inc=${formatRappenForInput(s.incomeRappen)}`,
    `wl=${formatRappenForInput(s.wealthRappen)}`,
    `pa=${s.parentsCount}`,
    `ch=${s.childrenInHousehold}`,
    `age=${s.childAgeMonths}`,
    `kg=${s.child1InKindergarten}`,
    `dw=${s.daysPerWeek}`,
    `tf=${formatRappenForInput(s.kitaDailyTariffRappen)}`,
    `c2=${formatRappenForInput(s.secondChildAnnualCostRappen)}`,
    `se=${formatRappenForInput(s.secondEarnerGrossRappen)}`,
    `mt=${formatTenthsForInput(s.marginalTaxTenths)}`,
    `ss=${formatTenthsForInput(s.socialSecurityTenths)}`
  ];
  return '#' + parts.join('&');
}

function parseScenarioHashStatus(rawHash) {
  const parsed = CK.parseStrictScenarioHash(rawHash, HASH_KEY_SET);
  if (parsed.status === 'empty') {
    return { status: 'empty', state: null, reason: null };
  }
  if (parsed.status !== 'valid') {
    return { status: 'invalid', state: null, reason: parsed.reason };
  }
  const p = parsed.params;
  const next = { ...DEFAULT_STATE };

  if (p.jur !== undefined) {
    if (!VALID_JURISDICTIONS.includes(p.jur)) return { status: 'invalid', state: null, reason: 'invalid-jurisdiction' };
    next.jurisdiction = p.jur;
  }
  if (p.rp !== undefined) {
    if (!VALID_RULE_PERIODS.includes(p.rp)) return { status: 'invalid', state: null, reason: 'invalid-rulePeriod' };
    next.rulePeriod = p.rp;
  }
  if (p.inc !== undefined) {
    const v = parseChfRappenStrict(p.inc, { min: 0, max: MAX_INCOME_RAPPEN });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-income' };
    next.incomeRappen = v;
  }
  if (p.wl !== undefined) {
    const v = parseChfRappenStrict(p.wl, { min: 0, max: MAX_WEALTH_RAPPEN });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-wealth' };
    next.wealthRappen = v;
  }
  if (p.pa !== undefined) {
    if (!VALID_PARENTS.includes(p.pa)) return { status: 'invalid', state: null, reason: 'invalid-parentsCount' };
    next.parentsCount = p.pa;
  }
  if (p.ch !== undefined) {
    if (!VALID_CHILDREN.includes(p.ch)) return { status: 'invalid', state: null, reason: 'invalid-childrenInHousehold' };
    next.childrenInHousehold = p.ch;
  }
  if (p.age !== undefined) {
    const v = parseIntStrict(p.age, { min: 0, max: 167 });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-childAgeMonths' };
    next.childAgeMonths = v;
  }
  if (p.kg !== undefined) {
    if (!VALID_KG.includes(p.kg)) return { status: 'invalid', state: null, reason: 'invalid-child1InKindergarten' };
    next.child1InKindergarten = p.kg;
  }
  if (p.dw !== undefined) {
    if (!VALID_DAYS_PER_WEEK.includes(p.dw)) return { status: 'invalid', state: null, reason: 'invalid-daysPerWeek' };
    next.daysPerWeek = p.dw;
  }
  if (p.tf !== undefined) {
    const v = parseChfRappenStrict(p.tf, { min: MIN_TARIFF_RAPPEN, max: MAX_TARIFF_RAPPEN });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-tariff' };
    next.kitaDailyTariffRappen = v;
  }
  if (p.c2 !== undefined) {
    const v = parseChfRappenStrict(p.c2, { min: 0, max: MAX_SECOND_CHILD_RAPPEN });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-secondChild' };
    next.secondChildAnnualCostRappen = v;
  }
  if (p.se !== undefined) {
    const v = parseChfRappenStrict(p.se, { min: 0, max: MAX_INCOME_RAPPEN });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-secondEarner' };
    next.secondEarnerGrossRappen = v;
  }
  if (p.mt !== undefined) {
    const v = parseTenthsStrict(p.mt, { min: 0, max: MAX_MARGINAL_TENTHS });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-marginalTax' };
    next.marginalTaxTenths = v;
  }
  if (p.ss !== undefined) {
    const v = parseTenthsStrict(p.ss, { min: 0, max: MAX_SOCIAL_TENTHS });
    if (v === null) return { status: 'invalid', state: null, reason: 'invalid-socialSecurity' };
    next.socialSecurityTenths = v;
  }

  return { status: 'valid', state: next, reason: null };
}

function parseScenarioHash(rawHash) {
  const res = parseScenarioHashStatus(rawHash);
  return res.status === 'valid' ? res.state : null;
}

function failResult(reason, errorField = null) {
  return {
    ok: false,
    actionsAllowed: false,
    reason,
    errorField
  };
}

function resolveDualMoneyField(input, strKey, intKey, { min, max, defaultInt }) {
  const hasStr = Object.prototype.hasOwnProperty.call(input, strKey);
  const hasInt = Object.prototype.hasOwnProperty.call(input, intKey);
  if (hasStr && hasInt) return { ok: false, reason: `conflicting-${strKey}`, field: strKey };
  if (hasStr) {
    const v = parseChfRappenStrict(input[strKey], { min, max });
    if (v === null) return { ok: false, reason: `invalid-${strKey}`, field: strKey };
    return { ok: true, value: v, str: formatRappenForInput(v) };
  }
  if (hasInt) {
    const v = input[intKey];
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max) {
      return { ok: false, reason: `invalid-${intKey}`, field: strKey };
    }
    return { ok: true, value: v, str: formatRappenForInput(v) };
  }
  return { ok: true, value: defaultInt, str: formatRappenForInput(defaultInt) };
}

function resolveDualTenthsField(input, strKey, intKey, { min, max, defaultInt }) {
  const hasStr = Object.prototype.hasOwnProperty.call(input, strKey);
  const hasInt = Object.prototype.hasOwnProperty.call(input, intKey);
  if (hasStr && hasInt) return { ok: false, reason: `conflicting-${strKey}`, field: strKey };
  if (hasStr) {
    const v = parseTenthsStrict(input[strKey], { min, max });
    if (v === null) return { ok: false, reason: `invalid-${strKey}`, field: strKey };
    return { ok: true, value: v, str: formatTenthsForInput(v) };
  }
  if (hasInt) {
    const v = input[intKey];
    if (typeof v !== 'number' || !Number.isSafeInteger(v) || v < min || v > max) {
      return { ok: false, reason: `invalid-${intKey}`, field: strKey };
    }
    return { ok: true, value: v, str: formatTenthsForInput(v) };
  }
  return { ok: true, value: defaultInt, str: formatTenthsForInput(defaultInt) };
}

function toNumberMap(outputs) {
  const out = {};
  for (const [k, v] of Object.entries(outputs)) {
    out[k] = typeof v === 'bigint' ? CK.toSafeIntegerOrThrow(v) : v;
  }
  return out;
}

function computeChKitaSubvention(input = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(input, COMPUTE_INPUT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'input'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return failResult(err.message);
  }

  const jurisdiction = Object.prototype.hasOwnProperty.call(input, 'jurisdiction')
    ? input.jurisdiction : DEFAULT_STATE.jurisdiction;
  if (!VALID_JURISDICTIONS.includes(jurisdiction)) {
    return failResult('invalid-jurisdiction', 'jurisdiction');
  }

  const hasExplicitRulePeriod = Object.prototype.hasOwnProperty.call(input, 'rulePeriod');
  const rulePeriod = hasExplicitRulePeriod ? input.rulePeriod : DEFAULT_STATE.rulePeriod;
  if (!VALID_RULE_PERIODS.includes(rulePeriod)) {
    return failResult('invalid-rulePeriod', 'rulePeriod');
  }

  const hasExplicitEvalDate =
    Object.prototype.hasOwnProperty.call(input, 'evaluationDate') ||
    Object.prototype.hasOwnProperty.call(options, 'evaluationDate');
  const fallbackEvalDate = rulePeriod === 'p1' ? DEFAULT_EVAL_DATE_P1 : DEFAULT_EVAL_DATE_P2;
  const evalCheck = CK.resolveEvaluationDateStrict(
    input.evaluationDate,
    options.evaluationDate,
    fallbackEvalDate
  );
  if (!evalCheck.ok) {
    return failResult(evalCheck.reason, 'evaluationDate');
  }

  const parentsCount = Object.prototype.hasOwnProperty.call(input, 'parentsCount')
    ? String(input.parentsCount) : DEFAULT_STATE.parentsCount;
  if (!VALID_PARENTS.includes(parentsCount) || (Object.prototype.hasOwnProperty.call(input, 'parentsCount') && typeof input.parentsCount !== 'string')) {
    return failResult('invalid-parentsCount', 'parentsCount');
  }

  const childrenInHousehold = Object.prototype.hasOwnProperty.call(input, 'childrenInHousehold')
    ? String(input.childrenInHousehold) : DEFAULT_STATE.childrenInHousehold;
  if (!VALID_CHILDREN.includes(childrenInHousehold) || (Object.prototype.hasOwnProperty.call(input, 'childrenInHousehold') && typeof input.childrenInHousehold !== 'string')) {
    return failResult('invalid-childrenInHousehold', 'childrenInHousehold');
  }

  const child1InKindergarten = Object.prototype.hasOwnProperty.call(input, 'child1InKindergarten')
    ? String(input.child1InKindergarten) : DEFAULT_STATE.child1InKindergarten;
  if (!VALID_KG.includes(child1InKindergarten) || (Object.prototype.hasOwnProperty.call(input, 'child1InKindergarten') && typeof input.child1InKindergarten !== 'string')) {
    return failResult('invalid-child1InKindergarten', 'child1InKindergarten');
  }

  const daysPerWeek = Object.prototype.hasOwnProperty.call(input, 'daysPerWeek')
    ? String(input.daysPerWeek) : DEFAULT_STATE.daysPerWeek;
  if (!VALID_DAYS_PER_WEEK.includes(daysPerWeek) || (Object.prototype.hasOwnProperty.call(input, 'daysPerWeek') && typeof input.daysPerWeek !== 'string')) {
    return failResult('invalid-daysPerWeek', 'daysPerWeek');
  }

  let childAgeMonths = DEFAULT_STATE.childAgeMonths;
  if (Object.prototype.hasOwnProperty.call(input, 'childAgeMonths')) {
    const rawAge = input.childAgeMonths;
    if (typeof rawAge === 'string') {
      const parsedAge = parseIntStrict(rawAge, { min: 0, max: 167 });
      if (parsedAge === null) return failResult('invalid-childAgeMonths', 'childAgeMonths');
      childAgeMonths = parsedAge;
    } else if (typeof rawAge === 'number' && Number.isSafeInteger(rawAge) && rawAge >= 0 && rawAge <= 167) {
      childAgeMonths = rawAge;
    } else {
      return failResult('invalid-childAgeMonths', 'childAgeMonths');
    }
  }

  const inc = resolveDualMoneyField(input, 'incomeChf', 'incomeRappen', {
    min: 0, max: MAX_INCOME_RAPPEN, defaultInt: DEFAULT_STATE.incomeRappen
  });
  if (!inc.ok) return failResult(inc.reason, inc.field);

  const wl = resolveDualMoneyField(input, 'wealthChf', 'wealthRappen', {
    min: 0, max: MAX_WEALTH_RAPPEN, defaultInt: DEFAULT_STATE.wealthRappen
  });
  if (!wl.ok) return failResult(wl.reason, wl.field);

  const tf = resolveDualMoneyField(input, 'kitaDailyTariffChf', 'kitaDailyTariffRappen', {
    min: MIN_TARIFF_RAPPEN, max: MAX_TARIFF_RAPPEN, defaultInt: DEFAULT_STATE.kitaDailyTariffRappen
  });
  if (!tf.ok) return failResult(tf.reason, tf.field);

  const c2 = resolveDualMoneyField(input, 'secondChildAnnualCostChf', 'secondChildAnnualCostRappen', {
    min: 0, max: MAX_SECOND_CHILD_RAPPEN, defaultInt: DEFAULT_STATE.secondChildAnnualCostRappen
  });
  if (!c2.ok) return failResult(c2.reason, c2.field);

  // P1-04 cross-field guard: 2nd-child annual Kita cost requires at least 2 children in household
  if (childrenInHousehold === '1' && c2.value > 0) {
    return failResult('second-child-cost-requires-2-children', 'secondChildAnnualCostChf');
  }

  const se = resolveDualMoneyField(input, 'secondEarnerGrossChf', 'secondEarnerGrossRappen', {
    min: 0, max: MAX_INCOME_RAPPEN, defaultInt: DEFAULT_STATE.secondEarnerGrossRappen
  });
  if (!se.ok) return failResult(se.reason, se.field);

  const mt = resolveDualTenthsField(input, 'marginalTaxPct', 'marginalTaxTenths', {
    min: 0, max: MAX_MARGINAL_TENTHS, defaultInt: DEFAULT_STATE.marginalTaxTenths
  });
  if (!mt.ok) return failResult(mt.reason, mt.field);

  const ss = resolveDualTenthsField(input, 'socialSecurityPct', 'socialSecurityTenths', {
    min: 0, max: MAX_SOCIAL_TENTHS, defaultInt: DEFAULT_STATE.socialSecurityTenths
  });
  if (!ss.ok) return failResult(ss.reason, ss.field);

  const engineInput = {
    jurisdiction,
    incomeChf: inc.str,
    wealthChf: wl.str,
    parentsCount,
    childrenInHousehold,
    childAgeMonths: String(childAgeMonths),
    child1InKindergarten,
    daysPerWeek,
    kitaDailyTariffChf: tf.str,
    secondChildAnnualCostChf: c2.str,
    secondEarnerGrossChf: se.str,
    marginalTaxPct: mt.str,
    socialSecurityPct: ss.str
  };

  const res = kitEngine.evaluate(engineInput, { evaluationDate: evalCheck.date });
  if (!res.actionsAllowed) {
    return failResult(res.reason || 'engine-rejected', res.errorField || null);
  }

  // P2-04: Reject conflicting explicit rulePeriod + evaluationDate
  const resolvedPeriod = res.snapshot.ruleSetId === 'ch-kita-2026-p1' ? 'p1' : 'p2';
  if (hasExplicitRulePeriod && hasExplicitEvalDate && rulePeriod !== resolvedPeriod) {
    return failResult('period-date-mismatch', 'rulePeriod');
  }

  const out = toNumberMap(res.snapshot.outputs);

  // 2026 Bern calendar-year split reference (7 months P1 Jan–Jul + 5 months P2 Aug–Dec) in pure BigInt
  const p1Res = kitEngine.evaluate(engineInput, { evaluationDate: DEFAULT_EVAL_DATE_P1 });
  const p2Res = kitEngine.evaluate(engineInput, { evaluationDate: DEFAULT_EVAL_DATE_P2 });
  const p1Out = p1Res.actionsAllowed ? p1Res.snapshot.outputs : res.snapshot.outputs;
  const p2Out = p2Res.actionsAllowed ? p2Res.snapshot.outputs : res.snapshot.outputs;

  const splitGrossAnnualRappen = CK.toSafeIntegerOrThrow(p1Out.monthlyGrossRappen * 7n + p2Out.monthlyGrossRappen * 5n);
  const splitSubsidyAnnualRappen = CK.toSafeIntegerOrThrow(p1Out.monthlySubsidyRappen * 7n + p2Out.monthlySubsidyRappen * 5n);
  const splitParentAnnualRappen = CK.toSafeIntegerOrThrow(p1Out.monthlyParentCoPayRappen * 7n + p2Out.monthlyParentCoPayRappen * 5n);

  return {
    ok: true,
    actionsAllowed: true,
    reason: null,
    errorField: null,
    jurisdiction,
    rulePeriod: resolvedPeriod,
    ruleSetId: res.snapshot.ruleSetId,
    evaluationDate: evalCheck.date,
    ...out,
    p1MonthlySubsidyRappen: CK.toSafeIntegerOrThrow(p1Out.monthlySubsidyRappen),
    p1MonthlyParentCoPayRappen: CK.toSafeIntegerOrThrow(p1Out.monthlyParentCoPayRappen),
    p2MonthlySubsidyRappen: CK.toSafeIntegerOrThrow(p2Out.monthlySubsidyRappen),
    p2MonthlyParentCoPayRappen: CK.toSafeIntegerOrThrow(p2Out.monthlyParentCoPayRappen),
    splitGrossAnnualRappen,
    splitSubsidyAnnualRappen,
    splitParentAnnualRappen,
    snapshot: res.snapshot
  };
}

function evaluateRuntimeWithDrafts(state, drafts = {}, options = {}) {
  try {
    CK.assertPlainObjectKeys(state, RUNTIME_STATE_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'state'
    });
    CK.assertPlainObjectKeys(drafts, RUNTIME_DRAFT_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'drafts'
    });
    CK.assertPlainObjectKeys(options, OPTIONS_KEY_SET, {
      allowUndefinedValues: false,
      rejectAccessors: true,
      label: 'options'
    });
  } catch (err) {
    return failResult(err.message);
  }

  let s;
  try {
    s = normalizeStateRuntime(state);
  } catch (err) {
    return failResult(err.message);
  }

  const payload = {
    jurisdiction: s.jurisdiction,
    rulePeriod: s.rulePeriod,
    parentsCount: s.parentsCount,
    childrenInHousehold: s.childrenInHousehold,
    child1InKindergarten: s.child1InKindergarten,
    daysPerWeek: s.daysPerWeek,
    incomeChf: Object.prototype.hasOwnProperty.call(drafts, 'incomeChf') ? drafts.incomeChf : formatRappenForInput(s.incomeRappen),
    wealthChf: Object.prototype.hasOwnProperty.call(drafts, 'wealthChf') ? drafts.wealthChf : formatRappenForInput(s.wealthRappen),
    childAgeMonths: Object.prototype.hasOwnProperty.call(drafts, 'childAgeMonths') ? drafts.childAgeMonths : String(s.childAgeMonths),
    kitaDailyTariffChf: Object.prototype.hasOwnProperty.call(drafts, 'kitaDailyTariffChf') ? drafts.kitaDailyTariffChf : formatRappenForInput(s.kitaDailyTariffRappen),
    secondChildAnnualCostChf: Object.prototype.hasOwnProperty.call(drafts, 'secondChildAnnualCostChf') ? drafts.secondChildAnnualCostChf : formatRappenForInput(s.secondChildAnnualCostRappen),
    secondEarnerGrossChf: Object.prototype.hasOwnProperty.call(drafts, 'secondEarnerGrossChf') ? drafts.secondEarnerGrossChf : formatRappenForInput(s.secondEarnerGrossRappen),
    marginalTaxPct: Object.prototype.hasOwnProperty.call(drafts, 'marginalTaxPct') ? drafts.marginalTaxPct : formatTenthsForInput(s.marginalTaxTenths),
    socialSecurityPct: Object.prototype.hasOwnProperty.call(drafts, 'socialSecurityPct') ? drafts.socialSecurityPct : formatTenthsForInput(s.socialSecurityTenths)
  };

  return computeChKitaSubvention(payload, options);
}

const api = {
  LAW_META,
  isLawReviewDue,
  MAX_INCOME_RAPPEN,
  MAX_WEALTH_RAPPEN,
  MIN_TARIFF_RAPPEN,
  MAX_TARIFF_RAPPEN,
  MAX_SECOND_CHILD_RAPPEN,
  MAX_MARGINAL_TENTHS,
  MAX_SOCIAL_TENTHS,
  FED_PER_CHILD_CAP_RAPPEN,
  VALID_JURISDICTIONS,
  VALID_RULE_PERIODS,
  VALID_PARENTS,
  VALID_CHILDREN,
  VALID_KG,
  VALID_DAYS_PER_WEEK,
  DEFAULT_EVAL_DATE_P2,
  DEFAULT_EVAL_DATE_P1,
  DEFAULT_STATE,
  SCENARIO_PRESETS,
  fmtChf,
  fmtSignedChf,
  fmtChfRappen,
  fmtSignedChfRappen,
  fmtPctBps,
  formatRappenForInput,
  formatTenthsForInput,
  parseChfRappenStrict,
  parseTenthsStrict,
  parseIntStrict,
  normalizeStateRuntime,
  encodeScenarioHash,
  parseScenarioHash,
  parseScenarioHashStatus,
  computeChKitaSubvention,
  evaluateRuntimeWithDrafts
};

if (isNodeCjs) module.exports = api;
return api;
})();
