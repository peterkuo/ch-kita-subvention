import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import vm from 'node:vm';
import { fixedHTML } from './history.mjs';
import { offlineHTML } from './offline.mjs';
import { isAllowedPreviewFile } from './preview.mjs';
import { validateDirectoryNames } from './directory-names.mjs';
import { loadProfile } from './test-profile.mjs';

const require = createRequire(import.meta.url);
const { messages, matchLanguage, detectLanguage } = require('../locales.js');
const {
  LAW_META,
  isLawReviewDue,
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
  parseScenarioHash,
  parseScenarioHashStatus,
  encodeScenarioHash,
  evaluateRuntimeWithDrafts,
  computeChKitaSubvention
} = require('../app.js');

const read = file => readFileSync(file, 'utf8').replaceAll('\r\n', '\n');

test('R219 test scope is versioned, linked and confirmed', () => {
  const plan = loadProfile(process.cwd());
  assert.ok(!plan.reasons.includes('missing'), 'Restore tools/test-profile.json');
  assert.match(read('docs/HANDOFF.md'), /\]\(\.\.\/tools\/test-profile\.json\)/);
  assert.equal(plan.status, 'planned');
});

test('manual update instructions, static traceRuleVal, and offline bundle invariants', () => {
  const page = read('index.html');
  assert.match(page, /<html\b[^>]*\blang="de-CH"[^>]*\bdata-region="CH"/);
  assert.match(page, /<code id="traceRuleVal"[^>]*>—<\/code>/);
  assert.match(page, /id="update"[^>]*hidden[^>]*>[^<]*<\/button>\s*<p data-text="browserUpdates"/);
  assert.match(read('style.css'), /#update\[hidden\]\s*\{\s*display:\s*none/);
  assert.match(page, /id="offline"[\s\S]*?<\/a>\s*<p data-text="downloadHelp"/);
  assert.doesNotMatch(read('offline.html'), /data-text="(?:updates|browserUpdates|downloadHelp)"/);
});

test('bilingual de-CH (primary) + en dictionary completeness and fallback', () => {
  assert.deepEqual(Object.keys(messages), ['de-CH', 'en']);
  for (const [lang, t] of Object.entries(messages)) {
    assert.equal(detectLanguage([lang]), lang);
    for (const field of Object.keys(messages['de-CH'])) {
      assert.ok(t[field]?.trim(), `${lang}.${field} missing`);
    }
    for (const [, field] of read('index.html').matchAll(/data-text="([^"]+)"/g)) {
      assert.ok(t[field], `index.html data-text="${field}" missing in ${lang}`);
    }
  }
  assert.equal(matchLanguage('de'), 'de-CH');
  assert.equal(matchLanguage('de-DE'), 'de-CH');
  assert.equal(matchLanguage('en-GB'), 'en');
  assert.equal(detectLanguage(['fr-CH']), 'de-CH');
  assert.equal(detectLanguage(['en-US']), 'en');
});

test('all 29 independent-hand-calculation Oracles match computeChKitaSubvention exactly', () => {
  const oracleDoc = JSON.parse(read('tools/oracles/index.json'));
  assert.equal(oracleDoc.cases.length, 29);
  for (const c of oracleDoc.cases) {
    assert.equal(c.origin, 'independent-hand-calculation', c.id);
    const res = computeChKitaSubvention(c.input, { evaluationDate: c.evaluationDate });
    assert.equal(res.ok, true, `${c.id} failed: ${res.reason}`);
    assert.equal(res.ruleSetId, c.ruleVersion, `${c.id}.ruleSetId`);
    for (const [k, exp] of Object.entries(c.expected)) {
      const actual = res[k];
      if (typeof exp === 'boolean') {
        assert.equal(actual, exp, `${c.id}.${k}`);
      } else {
        assert.equal(String(actual), String(exp), `${c.id}.${k}`);
      }
    }
  }
});

test('2026 Bern calendar-year split (7 mo P1 + 5 mo P2) exact BigInt arithmetic', () => {
  // 15-month child: P1 toddler MaxV 100.00 -> mE 101,500 -> 50% = 50.00/d (1,000/mo voucher, 1,600/mo co-pay)
  // P2 infant MaxV 157.50 -> mE 101,500 -> (170k-101.5k)/121k = 68.5/121 -> 157.50*20*685/1210 = 1,783.26/mo voucher, 816.74/mo co-pay
  const r = computeChKitaSubvention({
    jurisdiction: 'bern',
    incomeChf: '112900.00',
    wealthChf: '0.00',
    parentsCount: '2',
    childrenInHousehold: '1',
    childAgeMonths: '15',
    daysPerWeek: '5',
    kitaDailyTariffChf: '130.00'
  }, { evaluationDate: '2026-09-15' });
  assert.equal(r.ok, true);
  assert.equal(r.p1MonthlySubsidyRappen, 100000);
  assert.equal(r.p1MonthlyParentCoPayRappen, 160000);
  assert.equal(r.p2MonthlySubsidyRappen, 178326);
  assert.equal(r.p2MonthlyParentCoPayRappen, 81674);
  assert.equal(r.splitSubsidyAnnualRappen, 100000 * 7 + 178326 * 5);
  assert.equal(r.splitParentAnnualRappen, 160000 * 7 + 81674 * 5);
});

test('strict v1.1.0 guardrails: plain objects, unknown/Symbol/non-enum/undefined, conflicting dates & fields, exact BigInt formatters', () => {
  for (const badVal of ['100000', '1000.00', ['100000'], 500.5, null, true, NaN, -1, 100000001]) {
    const r = computeChKitaSubvention({ incomeRappen: badVal });
    assert.equal(r.ok, false);
    assert.equal(r.actionsAllowed, false);
  }
  assert.equal(computeChKitaSubvention({ incomeChf: '50000.00', incomeRappen: 5000000 }).ok, false);
  assert.equal(computeChKitaSubvention({ marginalTaxPct: '20.0', marginalTaxTenths: 200 }).ok, false);
  assert.equal(computeChKitaSubvention({ evaluationDate: '2026-09-15' }, { evaluationDate: '2026-05-15' }).ok, false);
  assert.equal(computeChKitaSubvention({ evaluationDate: '2026-09-15' }, { evaluationDate: '2026-09-15' }).ok, true);
  // P2-04: conflicting explicit rulePeriod + evaluationDate
  const mismatch = computeChKitaSubvention({ rulePeriod: 'p1', evaluationDate: '2026-09-15' });
  assert.equal(mismatch.ok, false);
  assert.equal(mismatch.reason, 'period-date-mismatch');
  // P1-04: 2nd-child cost requires >=2 children in household
  const c2Bad = computeChKitaSubvention({ childrenInHousehold: '1', secondChildAnnualCostChf: '5000.00' });
  assert.equal(c2Bad.ok, false);
  assert.equal(c2Bad.reason, 'second-child-cost-requires-2-children');
  assert.equal(computeChKitaSubvention({}, { evaluationDate: '2027-01-01' }).ok, false);
  assert.equal(computeChKitaSubvention({}, { evaluationDate: '2025-12-31' }).ok, false);

  for (const badObj of [{ foo: 1 }, { taxYear: 2026 }]) {
    assert.equal(computeChKitaSubvention(badObj).ok, false);
    assert.equal(evaluateRuntimeWithDrafts(badObj, {}).ok, false);
    assert.equal(evaluateRuntimeWithDrafts({}, badObj).ok, false);
    assert.throws(() => normalizeStateRuntime(badObj), TypeError);
    assert.throws(() => encodeScenarioHash(badObj), TypeError);
  }
  assert.equal(computeChKitaSubvention({ evaluationDate: undefined }).ok, false);
  assert.equal(computeChKitaSubvention({}, { bogus: 1 }).ok, false);

  const nonEnum = {};
  Object.defineProperty(nonEnum, 'jurisdiction', { value: 'bern', enumerable: false });
  assert.equal(computeChKitaSubvention(nonEnum).ok, false);
  assert.throws(() => normalizeStateRuntime(nonEnum), TypeError);
  assert.throws(() => normalizeStateRuntime({ [Symbol('x')]: 1 }), TypeError);

  assert.equal(fmtChf(1234.565, 'en'), 'CHF\u00a01,234.57');
  assert.equal(fmtChf(1234.565, 'de-CH'), "CHF\u00a01'234.57");
  assert.equal(fmtSignedChf(10.5, 'en'), '+CHF\u00a010.50');
  assert.equal(fmtChfRappen(9007199254740991n, 'en'), 'CHF\u00a090,071,992,547,409.91');
  assert.equal(fmtSignedChfRappen(-42000, 'en'), '−CHF\u00a0420.00');
  assert.equal(fmtPctBps(5000), '50.0%');
  assert.equal(formatRappenForInput(12850000), '128500.00');
  assert.equal(formatTenthsForInput(200), '20.0');
  assert.equal(parseChfRappenStrict('128500,50'), 12850050);
  assert.equal(parseTenthsStrict('20,5'), 205);
  assert.equal(parseIntStrict('17'), 17);
});

test('strict scenario hash parsing, roundtrip, and empty-# recovery', () => {
  const encoded = encodeScenarioHash({
    jurisdiction: 'zurich',
    rulePeriod: 'p1',
    incomeRappen: 7000000,
    wealthRappen: 14000000,
    parentsCount: '2',
    childrenInHousehold: '2',
    childAgeMonths: 24,
    child1InKindergarten: '1',
    daysPerWeek: '3',
    kitaDailyTariffRappen: 12000,
    secondChildAnnualCostRappen: 500000,
    secondEarnerGrossRappen: 4800000,
    marginalTaxTenths: 200,
    socialSecurityTenths: 100
  });
  const parsed = parseScenarioHash(encoded);
  assert.equal(parsed.jurisdiction, 'zurich');
  assert.equal(parsed.rulePeriod, 'p1');
  assert.equal(parsed.incomeRappen, 7000000);
  assert.equal(parsed.wealthRappen, 14000000);
  assert.equal(parsed.secondChildAnnualCostRappen, 500000);

  assert.equal(parseScenarioHashStatus('').status, 'empty');
  assert.equal(parseScenarioHashStatus('#').status, 'empty');
  for (const badHash of ['#?jur=bern', '#jur=bern&&rp=p2', '#jur=bern&jur=zurich', '#unknown=1', '#inc=-10', '#age=200', '#%ZZ=1']) {
    assert.equal(parseScenarioHashStatus(badHash).status, 'invalid', badHash);
  }
});

test('real workbench lifecycle: opt-in storage, Copy/CSV/Print, clean share + AbortError, R266 retraction & empty-# recovery', async () => {
  const elements = new Map();
  function makeEl(id, targetMap = elements, tag = 'div') {
    const listeners = new Map();
    const attrs = new Map();
    const classes = new Set();
    const node = {
      id,
      tagName: tag.toUpperCase(),
      textContent: '',
      value: '',
      checked: false,
      disabled: false,
      hidden: false,
      href: '',
      download: '',
      dataset: {},
      style: {},
      options: [],
      classList: {
        add: c => classes.add(c),
        remove: c => classes.delete(c),
        toggle: (c, f) => (f ? classes.add(c) : classes.delete(c)),
        contains: c => classes.has(c)
      },
      add(opt) { this.options.push(opt); },
      replaceChildren() { this.options.length = 0; },
      setAttribute(k, v) { attrs.set(k, String(v)); },
      getAttribute(k) { return attrs.get(k) ?? null; },
      addEventListener(type, fn) {
        if (!listeners.has(type)) listeners.set(type, []);
        listeners.get(type).push(fn);
      },
      async trigger(type, ev = {}) {
        for (const fn of (listeners.get(type) || [])) {
          await fn({ target: node, ...ev });
        }
      },
      click() {},
      remove() {},
      matches() { return false; }
    };
    targetMap.set(id, node);
    return node;
  }

  for (const id of [
    'version', 'language', 'lawReview', 'storageBanner', 'recoverStorageBtn', 'errorBanner', 'errorReset',
    'heroParentOut', 'heroSubOut', 'statusPill', 'barGrossFill', 'barGrossVal', 'barSubFill', 'barSubVal',
    'barTaxFill', 'barTaxVal', 'barNetFill', 'barNetVal', 'dailyParentOut', 'dailyParentSub',
    'monthlySubOut', 'monthlySubSub', 'fedDeductOut', 'fedDeductSub', 'rtwGainOut', 'rtwGainSub',
    'detailAssessOut', 'detailDeductOut', 'detailFedOut', 'detailSplitOut', 'traceRuleVal', 'zhSurchargeOut',
    'validationMsg', 'shareBtn', 'shareIncludeScenarioBtn', 'copySummaryBtn', 'exportCsvBtn', 'printBtn',
    'jurisdictionIn', 'rulePeriodIn', 'incomeIn', 'wealthIn', 'parentsIn', 'childrenIn', 'ageMonthsIn', 'kgIn',
    'daysPerWeekIn', 'tariffIn', 'secondChildIn', 'secondEarnerIn', 'marginalTaxIn', 'socialSecIn',
    'incomeLabelEl', 'wealthLabelEl', 'presetBernMidBtn', 'presetBernLowBtn', 'presetZurichMidBtn',
    'presetTwoChildBtn', 'resetBtn', 'undoStepBtn', 'redoStepBtn', 'help', 'close', 'helpDialog',
    'saveInputsOptIn', 'clearSavedBtn', 'feedback', 'toast'
  ]) {
    makeEl(id);
  }
  for (const id of ['lawReview', 'storageBanner', 'errorBanner', 'zhSurchargeOut', 'validationMsg']) {
    elements.get(id).hidden = true;
  }

  const store = new Map();
  let writeCount = 0;
  const localStorage = {
    getItem: k => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => { writeCount += 1; store.set(k, String(v)); },
    removeItem: k => store.delete(k)
  };
  const winListeners = new Map();
  const clipboardWrites = [];
  const shareCalls = [];
  let shareThrowAbort = false;
  let printCalls = 0;
  let csvDownloads = 0;

  const sandbox = {
    console,
    URLSearchParams,
    Blob,
    URL: { createObjectURL: () => { csvDownloads += 1; return 'blob:test'; }, revokeObjectURL: () => {} },
    Option: function (text, value) { return { textContent: text, value }; },
    setTimeout: () => 1,
    clearTimeout: () => {},
    RELEASE: 'v001',
    localStorage,
    location: { origin: 'https://example.ch', pathname: '/ch-kita-subvention/', search: '', hash: '' },
    history: { replaceState: () => {} },
    navigator: {
      languages: ['de-CH'],
      language: 'de-CH',
      clipboard: { writeText: async t => { clipboardWrites.push(t); } },
      share: async p => {
        shareCalls.push(p);
        if (shareThrowAbort) {
          const e = new Error('cancelled');
          e.name = 'AbortError';
          throw e;
        }
      }
    },
    document: {
      documentElement: { lang: 'de-CH' },
      title: '',
      body: { appendChild: () => {} },
      getElementById: id => elements.get(id) || null,
      querySelector: () => null,
      querySelectorAll: () => [],
      createElement: () => ({ click: () => {}, remove: () => {} })
    },
    window: {
      print: () => { printCalls += 1; },
      addEventListener: (type, fn) => {
        if (!winListeners.has(type)) winListeners.set(type, []);
        winListeners.get(type).push(fn);
      }
    }
  };
  sandbox.globalThis = sandbox;
  const ctx = vm.createContext(sandbox);
  for (const scriptFile of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
    vm.runInContext(read(scriptFile), ctx, { filename: scriptFile });
  }

  // 1. Strict opt-in storage: ZERO writes on boot or edits before opt-in
  assert.equal(writeCount, 0, 'Must perform 0 localStorage writes before opt-in');
  assert.equal(elements.get('traceRuleVal').textContent, 'ch-kita-2026-p2');

  // 2. Copy, CSV, Print onclick
  await elements.get('copySummaryBtn').trigger('click');
  assert.equal(clipboardWrites.length, 1);
  assert.match(clipboardWrites[0], /ch-kita-2026-p2/);
  await elements.get('exportCsvBtn').trigger('click');
  assert.equal(csvDownloads, 1);
  await elements.get('printBtn').trigger('click');
  assert.equal(printCalls, 1);

  // 3. Clean share (no summary unless toggle ON) + AbortError handling
  await elements.get('shareBtn').trigger('click');
  assert.equal(shareCalls.length, 1);
  assert.equal(shareCalls[0].text, undefined, 'Clean share must omit sensitive summary by default');
  await elements.get('shareIncludeScenarioBtn').trigger('click');
  assert.equal(elements.get('shareIncludeScenarioBtn').getAttribute('aria-pressed'), 'true');
  shareThrowAbort = true;
  await elements.get('shareBtn').trigger('click');
  assert.equal(shareCalls.length, 2);
  assert.ok(shareCalls[1].text && shareCalls[1].text.includes('ch-kita-2026-p2'));
  assert.equal(clipboardWrites.length, 1, 'AbortError must NOT fall back to clipboard');

  // 4. R266 retraction + preserve invalid draft across select change
  elements.get('incomeIn').value = '-500';
  await elements.get('incomeIn').trigger('input');
  assert.equal(elements.get('heroParentOut').textContent, '—');
  assert.equal(elements.get('traceRuleVal').textContent, '—');
  assert.equal(elements.get('copySummaryBtn').disabled, true);
  elements.get('jurisdictionIn').value = 'zurich';
  await elements.get('jurisdictionIn').trigger('change');
  assert.equal(elements.get('incomeIn').value, '-500', 'Select change must preserve invalid text draft');
  assert.equal(elements.get('heroParentOut').textContent, '—');

  // 5. Invalid hash -> empty-# recovery
  sandbox.location.hash = '#bad=1';
  for (const fn of (winListeners.get('hashchange') || [])) fn();
  assert.equal(elements.get('heroParentOut').textContent, '—');
  sandbox.location.hash = '#';
  for (const fn of (winListeners.get('hashchange') || [])) fn();
  assert.notEqual(elements.get('heroParentOut').textContent, '—');

  // 6. Opt-in storage: .state.v2 roundtrip + reload + ON -> OFF -> ON + resetHistory
  assert.equal(writeCount, 0);
  elements.get('incomeIn').value = '80000.00';
  await elements.get('incomeIn').trigger('input');
  elements.get('saveInputsOptIn').checked = true;
  await elements.get('saveInputsOptIn').trigger('change');
  await new Promise(r => setImmediate(r));
  assert.ok(store.has('ch-kita-subvention.state.v2'), 'Opt-in must persist .state.v2');
  assert.ok(store.get('ch-kita-subvention.state.v2').includes('8000000'), '.state.v2 must store updated income');

  // Reload in a fresh sandbox with same localStorage -> must restore CHF 80,000.00
  const reloadElements = new Map();
  for (const id of elements.keys()) {
    makeEl(id, reloadElements);
  }
  for (const id of ['lawReview', 'storageBanner', 'errorBanner', 'zhSurchargeOut', 'validationMsg']) {
    reloadElements.get(id).hidden = true;
  }
  const reloadSandbox = {
    ...sandbox,
    document: { ...sandbox.document, getElementById: id => reloadElements.get(id) || null }
  };
  reloadSandbox.globalThis = reloadSandbox;
  const reloadCtx = vm.createContext(reloadSandbox);
  for (const scriptFile of ['locales.js', 'calc-kit.js', 'calc-descriptor.js', 'calc.js', 'app.js']) {
    vm.runInContext(read(scriptFile), reloadCtx, { filename: scriptFile });
  }
  assert.equal(reloadElements.get('incomeIn').value, '80000.00', 'Reload must restore persisted .state.v2');

  // ON -> OFF (clears storage & resets undo history) -> ON (cleanly persists again without conflict)
  elements.get('saveInputsOptIn').checked = false;
  await elements.get('saveInputsOptIn').trigger('change');
  assert.equal(store.size, 0, 'Opt-out must clear all storage keys');
  assert.equal(elements.get('undoStepBtn').disabled, true, 'Opt-out must reset Undo history');

  elements.get('incomeIn').value = '95000.00';
  await elements.get('incomeIn').trigger('input');
  elements.get('saveInputsOptIn').checked = true;
  await elements.get('saveInputsOptIn').trigger('change');
  await new Promise(r => setImmediate(r));
  assert.ok(store.has('ch-kita-subvention.state.v2'), 'Re-enabling opt-in must cleanly persist .state.v2');
  assert.equal(elements.get('storageBanner').hidden, true, 'No storage conflict banner on ON->OFF->ON');

  await elements.get('clearSavedBtn').trigger('click');
  assert.equal(store.size, 0, 'Clear must remove all keys');
  assert.equal(elements.get('undoStepBtn').disabled, true, 'Clear must reset Undo history');

  // 7. Copy failure toast when clipboard API throws
  sandbox.navigator.clipboard = { writeText: async () => { throw new Error('denied'); } };
  await elements.get('copySummaryBtn').trigger('click');
  assert.equal(elements.get('toast').textContent, messages['de-CH'].copyFailedMsg);
});

test('LAW_META & Europe/Zurich reviewDue timezone boundary', () => {
  assert.equal(LAW_META.region, 'CH');
  assert.equal(LAW_META.taxYear, 2026);
  assert.equal(LAW_META.reviewDue, '2027-01-01');
  assert.equal(isLawReviewDue(new Date('2026-12-31T22:59:59Z')), false); // 23:59:59 CET
  assert.equal(isLawReviewDue(new Date('2026-12-31T23:00:00Z')), true);  // 00:00:00 CET 2027-01-01
});

test('directory-names, preview allowlist, offlineHTML, and fixedHTML', () => {
  const dirNames = JSON.parse(read('tools/directory-names.json'));
  assert.doesNotThrow(() => validateDirectoryNames(dirNames));
  assert.equal(isAllowedPreviewFile('index.html'), true);
  assert.equal(isAllowedPreviewFile('calc.js'), true);
  assert.equal(isAllowedPreviewFile('.env'), false);
  const off = offlineHTML();
  assert.ok(off.includes('ChKitaSubventionCalc'));
  const verMatch = read('version.js').match(/const RELEASE = '(v\d{3,})';/);
  assert.ok(verMatch);
  const fix = fixedHTML(off, verMatch[1], read('LICENSE'));
  assert.ok(fix.includes(verMatch[1]));
});
