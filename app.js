'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const calcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof ChKitaSubventionCalc !== 'undefined' ? ChKitaSubventionCalc : null);

if (!calcMod) {
  throw new Error('ChKitaSubventionCalc (calc.js) must be loaded before app.js');
}

const {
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
} = calcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);
  const APP_ID = 'ch-kita-subvention';
  const OPT_IN_KEY = `${APP_ID}.storageOptIn`;
  const LANG_KEY = `${APP_ID}.language`;

  // R266 guardrail: EVERY derived output node (including #traceRuleVal) retracts to '—' on invalid state/draft/hash.
  const DERIVED_OUTPUT_IDS = Object.freeze([
    'heroParentOut', 'heroSubOut',
    'barGrossVal', 'barSubVal', 'barTaxVal', 'barNetVal',
    'dailyParentOut', 'dailyParentSub',
    'monthlySubOut', 'monthlySubSub',
    'fedDeductOut', 'fedDeductSub',
    'rtwGainOut', 'rtwGainSub',
    'detailAssessOut', 'detailDeductOut', 'detailFedOut', 'detailSplitOut',
    'traceRuleVal'
  ]);

  const BAR_FILL_IDS = Object.freeze(['barGrossFill', 'barSubFill', 'barTaxFill', 'barNetFill']);

  const TEXT_INPUT_MAP = Object.freeze({
    incomeChf: 'incomeIn',
    wealthChf: 'wealthIn',
    childAgeMonths: 'ageMonthsIn',
    kitaDailyTariffChf: 'tariffIn',
    secondChildAnnualCostChf: 'secondChildIn',
    secondEarnerGrossChf: 'secondEarnerIn',
    marginalTaxPct: 'marginalTaxIn',
    socialSecurityPct: 'socialSecIn'
  });

  function safeStorageNormalize(raw) {
    const obj = raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
    const validInt = (v, min, max, fb) =>
      typeof v === 'number' && Number.isSafeInteger(v) && v >= min && v <= max ? v : fb;
    return {
      jurisdiction: VALID_JURISDICTIONS.includes(obj.jurisdiction) ? obj.jurisdiction : DEFAULT_STATE.jurisdiction,
      rulePeriod: VALID_RULE_PERIODS.includes(obj.rulePeriod) ? obj.rulePeriod : DEFAULT_STATE.rulePeriod,
      incomeRappen: validInt(obj.incomeRappen, 0, MAX_INCOME_RAPPEN, DEFAULT_STATE.incomeRappen),
      wealthRappen: validInt(obj.wealthRappen, 0, MAX_WEALTH_RAPPEN, DEFAULT_STATE.wealthRappen),
      parentsCount: VALID_PARENTS.includes(obj.parentsCount) ? obj.parentsCount : DEFAULT_STATE.parentsCount,
      childrenInHousehold: VALID_CHILDREN.includes(obj.childrenInHousehold) ? obj.childrenInHousehold : DEFAULT_STATE.childrenInHousehold,
      childAgeMonths: validInt(obj.childAgeMonths, 0, 167, DEFAULT_STATE.childAgeMonths),
      child1InKindergarten: VALID_KG.includes(obj.child1InKindergarten) ? obj.child1InKindergarten : DEFAULT_STATE.child1InKindergarten,
      daysPerWeek: VALID_DAYS_PER_WEEK.includes(obj.daysPerWeek) ? obj.daysPerWeek : DEFAULT_STATE.daysPerWeek,
      kitaDailyTariffRappen: validInt(obj.kitaDailyTariffRappen, MIN_TARIFF_RAPPEN, MAX_TARIFF_RAPPEN, DEFAULT_STATE.kitaDailyTariffRappen),
      secondChildAnnualCostRappen: validInt(obj.secondChildAnnualCostRappen, 0, MAX_SECOND_CHILD_RAPPEN, DEFAULT_STATE.secondChildAnnualCostRappen),
      secondEarnerGrossRappen: validInt(obj.secondEarnerGrossRappen, 0, MAX_INCOME_RAPPEN, DEFAULT_STATE.secondEarnerGrossRappen),
      marginalTaxTenths: validInt(obj.marginalTaxTenths, 0, MAX_MARGINAL_TENTHS, DEFAULT_STATE.marginalTaxTenths),
      socialSecurityTenths: validInt(obj.socialSecurityTenths, 0, MAX_SOCIAL_TENTHS, DEFAULT_STATE.socialSecurityTenths)
    };
  }

  const stateSchema = CalculatorKit.createStrictStateSchema({
    jurisdiction: { type: 'enum', options: [...VALID_JURISDICTIONS], default: DEFAULT_STATE.jurisdiction },
    rulePeriod: { type: 'enum', options: [...VALID_RULE_PERIODS], default: DEFAULT_STATE.rulePeriod },
    incomeRappen: { type: 'int', min: 0, max: MAX_INCOME_RAPPEN, default: DEFAULT_STATE.incomeRappen, v2String: true },
    wealthRappen: { type: 'int', min: 0, max: MAX_WEALTH_RAPPEN, default: DEFAULT_STATE.wealthRappen, v2String: true },
    parentsCount: { type: 'enum', options: [...VALID_PARENTS], default: DEFAULT_STATE.parentsCount },
    childrenInHousehold: { type: 'enum', options: [...VALID_CHILDREN], default: DEFAULT_STATE.childrenInHousehold },
    childAgeMonths: { type: 'int', min: 0, max: 167, default: DEFAULT_STATE.childAgeMonths },
    child1InKindergarten: { type: 'enum', options: [...VALID_KG], default: DEFAULT_STATE.child1InKindergarten },
    daysPerWeek: { type: 'enum', options: [...VALID_DAYS_PER_WEEK], default: DEFAULT_STATE.daysPerWeek },
    kitaDailyTariffRappen: { type: 'int', min: MIN_TARIFF_RAPPEN, max: MAX_TARIFF_RAPPEN, default: DEFAULT_STATE.kitaDailyTariffRappen, v2String: true },
    secondChildAnnualCostRappen: { type: 'int', min: 0, max: MAX_SECOND_CHILD_RAPPEN, default: DEFAULT_STATE.secondChildAnnualCostRappen, v2String: true },
    secondEarnerGrossRappen: { type: 'int', min: 0, max: MAX_INCOME_RAPPEN, default: DEFAULT_STATE.secondEarnerGrossRappen, v2String: true },
    marginalTaxTenths: { type: 'int', min: 0, max: MAX_MARGINAL_TENTHS, default: DEFAULT_STATE.marginalTaxTenths },
    socialSecurityTenths: { type: 'int', min: 0, max: MAX_SOCIAL_TENTHS, default: DEFAULT_STATE.socialSecurityTenths }
  }, {
    normalizeState: safeStorageNormalize
  });

  // Strict opt-in storage with per-generation fence: NEVER write to localStorage unless opted in,
  // and drop any queued async write from a previous opt-in generation after opt-out/clear.
  function readStorageOptIn() {
    try { return localStorage.getItem(OPT_IN_KEY) === '1'; } catch { return false; }
  }
  let storageOptIn = readStorageOptIn();
  let storageGeneration = 0;

  const baseAdapter = CalculatorKit.createBrowserStorageAdapter();
  function createStorageCtrl(ctrlGen) {
    const gatedAdapter = {
      get(key) {
        return storageOptIn && ctrlGen === storageGeneration ? baseAdapter.get(key) : null;
      },
      set(key, val) {
        if (!storageOptIn || ctrlGen !== storageGeneration) return false;
        return baseAdapter.set(key, val);
      },
      remove(key) {
        if (ctrlGen !== storageGeneration) return false;
        return baseAdapter.remove(key);
      }
    };
    return CalculatorKit.createRevisionSafeStorage({
      appId: APP_ID,
      defaultState: stateSchema.defaultV2,
      validateV2: stateSchema.isValidV2,
      transformV1ToV2: stateSchema.transformV1ToV2,
      projectV2ToV1: stateSchema.projectV2ToV1,
      adapter: gatedAdapter
    });
  }

  let storageCtrl = createStorageCtrl(storageGeneration);

  function clearAllStorageKeys() {
    try {
      for (const k of [
        OPT_IN_KEY,
        LANG_KEY,
        `${APP_ID}.state.v1`,
        `${APP_ID}.state.v2`,
        `${APP_ID}.state.v2.lock`,
        `${APP_ID}.state.v2.mirror`
      ]) {
        localStorage.removeItem(k);
      }
    } catch {}
  }

  let langChoice = matchLanguage(new URLSearchParams(location.search).get('lang'));
  if (!langChoice && storageOptIn) {
    try { langChoice = matchLanguage(localStorage.getItem(LANG_KEY)); } catch {}
  }
  function getLang() {
    return langChoice || detectLanguage(navigator.languages, navigator.language);
  }
  function tr(key) {
    const lang = getLang();
    return (messages[lang] && messages[lang][key]) || messages['de-CH'][key] || key;
  }

  const languageSel = el('language');
  if (languageSel) {
    languageSel.replaceChildren();
    languageSel.add(new Option(tr('languageAuto'), 'auto'));
    for (const [code, t] of Object.entries(messages)) {
      languageSel.add(new Option(t.name, code));
    }
    languageSel.value = langChoice || 'auto';
  }

  if (el('version') && typeof RELEASE === 'string') {
    el('version').textContent = RELEASE;
  }

  let activeHashError = null;
  let initialState = { ...DEFAULT_STATE };
  if (storageOptIn) {
    const loaded = storageCtrl.load();
    if (loaded.status === 'corrupted' || loaded.status === 'newer-schema') {
      const sb = el('storageBanner');
      if (sb) sb.hidden = false;
    } else if (loaded.state) {
      initialState = stateSchema.v2ToRuntime(loaded.state);
    }
  }

  const bootHash = parseScenarioHashStatus(location.hash);
  if (bootHash.status === 'valid' && bootHash.state) {
    initialState = bootHash.state;
  } else if (bootHash.status === 'invalid') {
    activeHashError = bootHash.reason;
  }

  let state = { ...initialState };
  let drafts = {};
  let lastResult = null;
  const undoStack = [];
  const redoStack = [];
  const MAX_HISTORY = 40;

  function persistIfOptedIn() {
    if (!storageOptIn) return;
    const gen = storageGeneration;
    const ctrl = storageCtrl;
    try {
      localStorage.setItem(OPT_IN_KEY, '1');
      if (langChoice) localStorage.setItem(LANG_KEY, langChoice);
      else localStorage.removeItem(LANG_KEY);
    } catch {}
    const v2 = stateSchema.runtimeToV2(state);
    if (typeof ctrl.saveAsync === 'function') {
      return ctrl.saveAsync(v2).then(res => {
        if (gen !== storageGeneration || !storageOptIn) return;
        if (res && !res.saved && res.conflict) {
          const sb = el('storageBanner');
          if (sb) sb.hidden = false;
        }
      });
    }
    ctrl.save(v2);
  }

  function resetHistory() {
    undoStack.length = 0;
    redoStack.length = 0;
    syncHistoryButtons();
  }

  function pushUndo(prev) {
    undoStack.push({ ...prev });
    if (undoStack.length > MAX_HISTORY) undoStack.shift();
    redoStack.length = 0;
    syncHistoryButtons();
  }

  function syncHistoryButtons() {
    const u = el('undoStepBtn');
    const r = el('redoStepBtn');
    if (u) u.disabled = undoStack.length === 0;
    if (r) r.disabled = redoStack.length === 0;
  }

  let toastTimer = null;
  function showToast(msg) {
    const toast = el('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    try { if (typeof toast.showPopover === 'function' && !toast.matches(':popover-open')) toast.showPopover(); } catch {}
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      try { if (typeof toast.hidePopover === 'function' && toast.matches(':popover-open')) toast.hidePopover(); } catch {}
    }, 2200);
  }

  function syncControlsFromState({ preserveInvalidDrafts = false } = {}) {
    if (el('jurisdictionIn')) el('jurisdictionIn').value = state.jurisdiction;
    if (el('rulePeriodIn')) {
      el('rulePeriodIn').value = state.rulePeriod;
      el('rulePeriodIn').disabled = state.jurisdiction === 'zurich';
    }
    if (el('parentsIn')) el('parentsIn').value = state.parentsCount;
    if (el('childrenIn')) el('childrenIn').value = state.childrenInHousehold;
    if (el('kgIn')) {
      el('kgIn').value = state.child1InKindergarten;
      el('kgIn').disabled = state.jurisdiction === 'zurich';
    }
    if (el('daysPerWeekIn')) el('daysPerWeekIn').value = state.daysPerWeek;

    const canonicalText = {
      incomeChf: formatRappenForInput(state.incomeRappen),
      wealthChf: formatRappenForInput(state.wealthRappen),
      childAgeMonths: String(state.childAgeMonths),
      kitaDailyTariffChf: formatRappenForInput(state.kitaDailyTariffRappen),
      secondChildAnnualCostChf: formatRappenForInput(state.secondChildAnnualCostRappen),
      secondEarnerGrossChf: formatRappenForInput(state.secondEarnerGrossRappen),
      marginalTaxPct: formatTenthsForInput(state.marginalTaxTenths),
      socialSecurityPct: formatTenthsForInput(state.socialSecurityTenths)
    };

    for (const [draftKey, domId] of Object.entries(TEXT_INPUT_MAP)) {
      const inp = el(domId);
      if (!inp) continue;
      if (preserveInvalidDrafts && Object.prototype.hasOwnProperty.call(drafts, draftKey)) {
        inp.value = drafts[draftKey];
      } else {
        inp.value = canonicalText[draftKey];
      }
    }

    const optCb = el('saveInputsOptIn');
    if (optCb) optCb.checked = storageOptIn;
  }

  function updateLanguageDOM() {
    const lang = getLang();
    document.documentElement.lang = lang;
    document.title = tr('title');
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.getAttribute('data-text');
      if (key && messages[lang] && messages[lang][key] !== undefined) {
        node.textContent = messages[lang][key];
      }
    }
    if (languageSel && languageSel.options.length > 0) {
      languageSel.options[0].textContent = tr('languageAuto');
    }
    const fb = el('feedback');
    if (fb) fb.href = `https://peterkuo.github.io/webApps/feedback/?app=${APP_ID}&lang=${encodeURIComponent(lang)}`;
  }

  function syncContextualLabels() {
    const isBern = state.jurisdiction === 'bern';
    const incLbl = el('incomeLabelEl');
    const wlLbl = el('wealthLabelEl');
    if (incLbl) incLbl.textContent = isBern ? tr('incomeHintBern') : tr('incomeHintZurich');
    if (wlLbl) wlLbl.textContent = isBern ? tr('wealthHintBern') : tr('wealthHintZurich');
  }

  function setActionButtonsEnabled(enabled) {
    for (const id of ['shareBtn', 'copySummaryBtn', 'exportCsvBtn', 'printBtn']) {
      const btn = el(id);
      if (btn) btn.disabled = !enabled;
    }
  }

  function retractDerivedOutputs(errorMsg, errorField) {
    for (const id of DERIVED_OUTPUT_IDS) {
      const node = el(id);
      if (node) node.textContent = '—';
    }
    for (const id of BAR_FILL_IDS) {
      const bar = el(id);
      if (bar) bar.style.width = '0%';
    }
    for (const domId of Object.values(TEXT_INPUT_MAP)) {
      const inp = el(domId);
      if (inp) inp.classList.remove('is-invalid');
    }
    if (errorField && TEXT_INPUT_MAP[errorField]) {
      const badInp = el(TEXT_INPUT_MAP[errorField]);
      if (badInp) badInp.classList.add('is-invalid');
    }
    const pill = el('statusPill');
    if (pill) {
      pill.dataset.status = 'error';
      pill.textContent = tr('statusInvalid');
    }
    const sur = el('zhSurchargeOut');
    if (sur) sur.hidden = true;
    const vmsg = el('validationMsg');
    if (vmsg) {
      vmsg.textContent = errorMsg;
      vmsg.hidden = false;
    }
    setActionButtonsEnabled(false);
    lastResult = null;
  }

  function updatePresetActiveState() {
    const map = {
      presetBernMidBtn: SCENARIO_PRESETS.bernMidIncome,
      presetBernLowBtn: SCENARIO_PRESETS.bernLowInfant,
      presetZurichMidBtn: SCENARIO_PRESETS.zurichMidIncome,
      presetTwoChildBtn: SCENARIO_PRESETS.bernHighTwoChildCap
    };
    const keys = Object.keys(DEFAULT_STATE);
    for (const [btnId, preset] of Object.entries(map)) {
      const btn = el(btnId);
      if (!btn) continue;
      const matches = Object.keys(drafts).length === 0 && keys.every(k => state[k] === preset[k]);
      btn.classList.toggle('is-active', matches);
    }
  }

  function render() {
    syncContextualLabels();
    updatePresetActiveState();
    const lr = el('lawReview');
    if (lr) lr.hidden = !isLawReviewDue(new Date());

    if (activeHashError) {
      retractDerivedOutputs(`${tr('invalidHashMsg')} (${activeHashError})`, null);
      return;
    }

    const res = evaluateRuntimeWithDrafts(state, drafts);
    if (!res.ok || !res.actionsAllowed) {
      const msg = res.reason === 'second-child-cost-requires-2-children'
        ? tr('secondChildRequiresTwoMsg')
        : tr('invalidInputMsg');
      retractDerivedOutputs(msg, res.errorField);
      return;
    }

    lastResult = res;
    const lang = getLang();
    for (const domId of Object.values(TEXT_INPUT_MAP)) {
      const inp = el(domId);
      if (inp) inp.classList.remove('is-invalid');
    }
    const vmsg = el('validationMsg');
    if (vmsg) vmsg.hidden = true;
    setActionButtonsEnabled(true);

    const isBern = res.jurisdiction === 'bern';
    el('heroParentOut').textContent = fmtChfRappen(res.monthlyParentCoPayRappen, lang);
    el('heroSubOut').textContent =
      `${fmtChfRappen(res.child1AnnualOutOfPocketRappen, lang)} ${tr('perYear')} · ${res.monthlyDays}d${tr('perMonth')} (${res.annualDays}d${tr('perYear')})`;

    const pill = el('statusPill');
    if (pill) {
      if (res.monthlySubsidyRappen === 0) {
        pill.dataset.status = 'enhanced';
        pill.textContent = tr('statusNoSubsidy');
      } else if (isBern && res.dailyParentCoPayRappen === 700) {
        pill.dataset.status = 'enhanced';
        pill.textContent = tr('statusMinFloor');
      } else {
        pill.dataset.status = 'ok';
        pill.textContent = isBern
          ? `${tr('statusOk')} · ${res.rulePeriod.toUpperCase()}`
          : `${tr('bfLabel')} ${fmtPctBps(res.zhBfBps)}`;
      }
    }

    const maxBar = Math.max(
      1,
      res.monthlyGrossRappen,
      res.monthlySubsidyRappen,
      res.estimatedMonthlyTaxSavingRappen,
      res.netMonthlyChildcareAfterTaxRappen
    );
    const pct = v => `${Math.min(100, Math.max(0, Math.round((v / maxBar) * 100)))}%`;

    el('barGrossFill').style.width = pct(res.monthlyGrossRappen);
    el('barGrossVal').textContent = fmtChfRappen(res.monthlyGrossRappen, lang);
    el('barSubFill').style.width = pct(res.monthlySubsidyRappen);
    el('barSubVal').textContent = fmtChfRappen(res.monthlySubsidyRappen, lang);
    el('barTaxFill').style.width = pct(res.estimatedMonthlyTaxSavingRappen);
    el('barTaxVal').textContent = fmtChfRappen(res.estimatedMonthlyTaxSavingRappen, lang);
    el('barNetFill').style.width = pct(res.netMonthlyChildcareAfterTaxRappen);
    el('barNetVal').textContent = fmtChfRappen(res.netMonthlyChildcareAfterTaxRappen, lang);

    el('dailyParentOut').textContent = `${fmtChfRappen(res.dailyParentCoPayRappen, lang)}${tr('perDay')}`;
    el('dailyParentSub').textContent = isBern
      ? `MaxV ${fmtChfRappen(res.beMaxVDailyRappen, lang)}${tr('perDay')}`
      : `${tr('bfLabel')} ${fmtPctBps(res.zhBfBps)}`;

    el('monthlySubOut').textContent = fmtChfRappen(res.monthlySubsidyRappen, lang);
    el('monthlySubSub').textContent = `${fmtChfRappen(res.dailySubsidyRappen, lang)}${tr('perDay')} · ${fmtPctBps(res.subsidyRateBps)}`;

    el('fedDeductOut').textContent = fmtChfRappen(res.federalDeductibleAnnualRappen, lang);
    el('fedDeductSub').textContent = res.federalExcessAnnualRappen > 0
      ? `+${fmtChfRappen(res.federalExcessAnnualRappen, lang)} > Cap`
      : `${fmtChfRappen(res.estimatedAnnualTaxSavingRappen, lang)} ${tr('perYear')}`;

    el('rtwGainOut').textContent = fmtSignedChfRappen(res.rtwNetGainMonthlyRappen, lang);
    el('rtwGainSub').textContent = `${fmtSignedChfRappen(res.rtwNetGainAnnualRappen, lang)} ${tr('perYear')}`;

    el('traceRuleVal').textContent = res.snapshot.ruleSetId;

    el('detailAssessOut').textContent = fmtChfRappen(res.assessableIncomeRappen, lang);
    el('detailDeductOut').textContent =
      `+${fmtChfRappen(res.wealthAdditionRappen, lang)} / −${fmtChfRappen(res.householdDeductionRappen, lang)} (N=${res.familySize})`;
    el('detailFedOut').textContent =
      `${fmtChfRappen(res.child1FedDeductibleRappen, lang)} + ${fmtChfRappen(res.child2FedDeductibleRappen, lang)} = ${fmtChfRappen(res.federalDeductibleAnnualRappen, lang)}`;
    el('detailSplitOut').textContent = isBern
      ? `${fmtChfRappen(res.splitParentAnnualRappen, lang)} (${fmtChfRappen(res.splitSubsidyAnnualRappen, lang)} Subv.)`
      : `${fmtChfRappen(res.child1AnnualOutOfPocketRappen, lang)} (${fmtChfRappen(res.monthlySubsidyRappen * 12, lang)} Red.)`;

    const sur = el('zhSurchargeOut');
    if (sur) {
      if (!isBern && res.privateSurchargeDailyRappen > 0) {
        sur.textContent = `${tr('zhSurchargeNote')} +${fmtChfRappen(res.privateSurchargeDailyRappen, lang)}${tr('perDay')} (+${fmtChfRappen(res.privateSurchargeDailyRappen * res.monthlyDays, lang)}${tr('perMonth')})`;
        sur.hidden = false;
      } else {
        sur.hidden = true;
      }
    }
  }

  function buildSummaryText() {
    if (!lastResult) return '';
    const lang = getLang();
    const r = lastResult;
    const lines = [
      `${tr('title')} [${r.snapshot.ruleSetId}]`,
      `${tr('jurisdictionLabel')}: ${r.jurisdiction === 'bern' ? tr('jurBern') : tr('jurZurich')}`,
      `${tr('heroLabel')}: ${fmtChfRappen(r.monthlyParentCoPayRappen, lang)} (${fmtChfRappen(r.dailyParentCoPayRappen, lang)}${tr('perDay')})`,
      `${tr('kpiSubLabel')}: ${fmtChfRappen(r.monthlySubsidyRappen, lang)} (${fmtPctBps(r.subsidyRateBps)})`,
      `${tr('kpiFedLabel')} (12-mo constant-rate projection): ${fmtChfRappen(r.federalDeductibleAnnualRappen, lang)} (Est. tax saving ${fmtChfRappen(r.estimatedAnnualTaxSavingRappen, lang)}${tr('perYear')})`,
      `${tr('kpiRtwLabel')} (12-mo constant-rate projection): ${fmtSignedChfRappen(r.rtwNetGainMonthlyRappen, lang)}${tr('perMonth')} (${fmtSignedChfRappen(r.rtwNetGainAnnualRappen, lang)}${tr('perYear')})`
    ];
    if (r.jurisdiction === 'bern') {
      lines.push(`${tr('detailSplitLabel')}: ${fmtChfRappen(r.splitParentAnnualRappen, lang)} (${fmtChfRappen(r.splitSubsidyAnnualRappen, lang)} Subv.)`);
    }
    return lines.join('\n');
  }

  function csvSafeCell(v) {
    const s = String(v ?? '');
    const safe = /^[=+\-@\t\r]/.test(s) ? `'${s}` : s;
    return /[",\n\r]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
  }

  function buildCsvText() {
    if (!lastResult) return '';
    const r = lastResult;
    const rows = [
      ['Metric', 'Value_CHF', 'Basis_and_Notes'],
      ['RuleSet', r.snapshot.ruleSetId, r.evaluationDate],
      ['Jurisdiction', r.jurisdiction, `N=${r.familySize}`],
      ['AssessableIncome', formatRappenForInput(r.assessableIncomeRappen), 'mE / massgebender Betrag'],
      ['WealthAddition', formatRappenForInput(r.wealthAdditionRappen), r.jurisdiction === 'bern' ? '5% NetWealth' : '10% > 50k/parent'],
      ['HouseholdDeduction', formatRappenForInput(r.householdDeductionRappen), r.jurisdiction === 'bern' ? 'FKJV Art. 54 per member' : 'VO KB Haushaltsabzug'],
      ['DailyParentCoPay', formatRappenForInput(r.dailyParentCoPayRappen), `${r.monthlyDays} days/mo`],
      ['DailySubsidy', formatRappenForInput(r.dailySubsidyRappen), fmtPctBps(r.subsidyRateBps)],
      ['MonthlyParentCoPay', formatRappenForInput(r.monthlyParentCoPayRappen), 'Child 1 (selected period)'],
      ['MonthlySubsidy', formatRappenForInput(r.monthlySubsidyRappen), 'Child 1 (selected period)'],
      ['FederalDeductibleDBG2026_ConstantRate12Mo', formatRappenForInput(r.federalDeductibleAnnualRappen), 'Constant-rate 12-mo projection; per-child cap CHF 25800'],
      ['EstimatedAnnualTaxSaving_ConstantRate12Mo', formatRappenForInput(r.estimatedAnnualTaxSavingRappen), `Constant-rate 12-mo projection; assumption ${formatTenthsForInput(state.marginalTaxTenths)}%`],
      ['ReturnToWorkNetGainAnnual_ConstantRate12Mo', formatRappenForInput(r.rtwNetGainAnnualRappen), `Constant-rate 12-mo projection; SS assumption ${formatTenthsForInput(state.socialSecurityTenths)}%`],
      ['CalendarYear2026Reference_BE_7mP1_5mP2_Parent', formatRappenForInput(r.splitParentAnnualRappen), '2026 calendar-year reference (7m P1 + 5m P2)'],
      ['CalendarYear2026Reference_BE_7mP1_5mP2_Subsidy', formatRappenForInput(r.splitSubsidyAnnualRappen), '2026 calendar-year reference (7m P1 + 5m P2)']
    ];
    return rows.map(row => row.map(csvSafeCell).join(',')).join('\n') + '\n';
  }

  function bindTextInput(domId, draftKey, stateKey, parser) {
    const inp = el(domId);
    if (!inp) return;
    inp.addEventListener('input', () => {
      activeHashError = null;
      const raw = inp.value;
      const parsed = parser(raw);
      if (parsed === null) {
        drafts = { ...drafts, [draftKey]: raw };
        render();
        return;
      }
      const nextDrafts = { ...drafts };
      delete nextDrafts[draftKey];
      drafts = nextDrafts;
      if (state[stateKey] !== parsed) {
        pushUndo(state);
        state = { ...state, [stateKey]: parsed };
        persistIfOptedIn();
      }
      render();
    });
  }

  bindTextInput('incomeIn', 'incomeChf', 'incomeRappen', raw => parseChfRappenStrict(raw, { min: 0, max: MAX_INCOME_RAPPEN }));
  bindTextInput('wealthIn', 'wealthChf', 'wealthRappen', raw => parseChfRappenStrict(raw, { min: 0, max: MAX_WEALTH_RAPPEN }));
  bindTextInput('ageMonthsIn', 'childAgeMonths', 'childAgeMonths', raw => parseIntStrict(raw, { min: 0, max: 167 }));
  bindTextInput('tariffIn', 'kitaDailyTariffChf', 'kitaDailyTariffRappen', raw => parseChfRappenStrict(raw, { min: MIN_TARIFF_RAPPEN, max: MAX_TARIFF_RAPPEN }));
  bindTextInput('secondChildIn', 'secondChildAnnualCostChf', 'secondChildAnnualCostRappen', raw => parseChfRappenStrict(raw, { min: 0, max: MAX_SECOND_CHILD_RAPPEN }));
  bindTextInput('secondEarnerIn', 'secondEarnerGrossChf', 'secondEarnerGrossRappen', raw => parseChfRappenStrict(raw, { min: 0, max: MAX_INCOME_RAPPEN }));
  bindTextInput('marginalTaxIn', 'marginalTaxPct', 'marginalTaxTenths', raw => parseTenthsStrict(raw, { min: 0, max: MAX_MARGINAL_TENTHS }));
  bindTextInput('socialSecIn', 'socialSecurityPct', 'socialSecurityTenths', raw => parseTenthsStrict(raw, { min: 0, max: MAX_SOCIAL_TENTHS }));

  function bindSelect(domId, stateKey, validList) {
    const sel = el(domId);
    if (!sel) return;
    sel.addEventListener('change', () => {
      activeHashError = null;
      const val = sel.value;
      if (!validList.includes(val) || state[stateKey] === val) return;
      pushUndo(state);
      state = { ...state, [stateKey]: val };
      persistIfOptedIn();
      // Preserve any invalid text drafts so select changes never silently clear user errors!
      syncControlsFromState({ preserveInvalidDrafts: true });
      render();
    });
  }

  bindSelect('jurisdictionIn', 'jurisdiction', VALID_JURISDICTIONS);
  bindSelect('rulePeriodIn', 'rulePeriod', VALID_RULE_PERIODS);
  bindSelect('parentsIn', 'parentsCount', VALID_PARENTS);
  bindSelect('childrenIn', 'childrenInHousehold', VALID_CHILDREN);
  bindSelect('kgIn', 'child1InKindergarten', VALID_KG);
  bindSelect('daysPerWeekIn', 'daysPerWeek', VALID_DAYS_PER_WEEK);

  function applyPreset(presetObj) {
    activeHashError = null;
    pushUndo(state);
    state = { ...presetObj };
    drafts = {};
    persistIfOptedIn();
    syncControlsFromState();
    render();
  }

  el('presetBernMidBtn')?.addEventListener('click', () => applyPreset(SCENARIO_PRESETS.bernMidIncome));
  el('presetBernLowBtn')?.addEventListener('click', () => applyPreset(SCENARIO_PRESETS.bernLowInfant));
  el('presetZurichMidBtn')?.addEventListener('click', () => applyPreset(SCENARIO_PRESETS.zurichMidIncome));
  el('presetTwoChildBtn')?.addEventListener('click', () => applyPreset(SCENARIO_PRESETS.bernHighTwoChildCap));

  function doReset() {
    activeHashError = null;
    pushUndo(state);
    state = { ...DEFAULT_STATE };
    drafts = {};
    if (location.hash) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch {}
    }
    persistIfOptedIn();
    syncControlsFromState();
    render();
  }

  el('resetBtn')?.addEventListener('click', doReset);
  el('errorReset')?.addEventListener('click', () => {
    const eb = el('errorBanner');
    if (eb) eb.hidden = true;
    doReset();
  });

  el('undoStepBtn')?.addEventListener('click', () => {
    if (!undoStack.length) return;
    activeHashError = null;
    redoStack.push({ ...state });
    state = undoStack.pop();
    drafts = {};
    persistIfOptedIn();
    syncControlsFromState();
    syncHistoryButtons();
    render();
  });

  el('redoStepBtn')?.addEventListener('click', () => {
    if (!redoStack.length) return;
    activeHashError = null;
    undoStack.push({ ...state });
    state = redoStack.pop();
    drafts = {};
    persistIfOptedIn();
    syncControlsFromState();
    syncHistoryButtons();
    render();
  });

  // Mobile tabs
  const wbGrid = document.querySelector('.workbench-grid');
  for (const btn of document.querySelectorAll('.tab-btn')) {
    btn.addEventListener('click', () => {
      const tab = btn.dataset.tab;
      if (!tab || !wbGrid) return;
      wbGrid.dataset.activeTab = tab;
      for (const b of document.querySelectorAll('.tab-btn')) {
        b.classList.toggle('is-active', b === btn);
      }
    });
  }

  // Share toggle & clean share (privacy-first: never attach summary unless opted in!)
  let includeScenarioOnShare = false;
  const shareToggle = el('shareIncludeScenarioBtn');
  shareToggle?.addEventListener('click', () => {
    includeScenarioOnShare = !includeScenarioOnShare;
    shareToggle.setAttribute('aria-pressed', includeScenarioOnShare ? 'true' : 'false');
  });

  el('shareBtn')?.addEventListener('click', async () => {
    if (!lastResult) return;
    const cleanUrl = `${location.origin}${location.pathname}`;
    const payload = includeScenarioOnShare
      ? { title: tr('title'), text: buildSummaryText(), url: cleanUrl }
      : { title: tr('title'), url: cleanUrl };
    if (typeof navigator.share === 'function') {
      try {
        await navigator.share(payload);
        showToast(tr('sharedMsg'));
        return;
      } catch (err) {
        if (err && err.name === 'AbortError') {
          showToast(tr('shareCancelledMsg'));
          return;
        }
      }
    }
    const clipText = includeScenarioOnShare ? `${buildSummaryText()}\n${cleanUrl}` : cleanUrl;
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        showToast(tr('copyFailedMsg'));
        return;
      }
      await navigator.clipboard.writeText(clipText);
      showToast(tr('copiedMsg'));
    } catch {
      showToast(tr('copyFailedMsg'));
    }
  });

  el('copySummaryBtn')?.addEventListener('click', async () => {
    if (!lastResult) return;
    const text = buildSummaryText();
    try {
      if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
        showToast(tr('copyFailedMsg'));
        return;
      }
      await navigator.clipboard.writeText(text);
      showToast(tr('copiedMsg'));
    } catch {
      showToast(tr('copyFailedMsg'));
    }
  });

  el('exportCsvBtn')?.addEventListener('click', () => {
    if (!lastResult) return;
    const csv = buildCsvText();
    try {
      if (typeof Blob !== 'function' || !URL || typeof URL.createObjectURL !== 'function') {
        showToast(tr('csvFailedMsg'));
        return;
      }
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ch-kita-subvention-${lastResult.jurisdiction}-2026.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast(tr('csvExportedMsg'));
    } catch {
      showToast(tr('csvFailedMsg'));
    }
  });

  el('printBtn')?.addEventListener('click', () => {
    if (!lastResult) return;
    if (typeof window.print === 'function') window.print();
  });

  // Help dialog, language selector, strict opt-in storage
  const helpDialog = el('helpDialog');
  el('help')?.addEventListener('click', () => {
    if (helpDialog && typeof helpDialog.showModal === 'function') helpDialog.showModal();
  });
  el('close')?.addEventListener('click', () => {
    if (helpDialog && helpDialog.open) helpDialog.close();
  });
  helpDialog?.addEventListener('click', ev => {
    if (ev.target === helpDialog) helpDialog.close();
  });

  languageSel?.addEventListener('change', () => {
    langChoice = languageSel.value === 'auto' ? null : matchLanguage(languageSel.value);
    persistIfOptedIn();
    updateLanguageDOM();
    render();
  });

  el('saveInputsOptIn')?.addEventListener('change', ev => {
    storageOptIn = Boolean(ev.target.checked);
    storageGeneration += 1;
    if (storageOptIn) {
      storageCtrl = createStorageCtrl(storageGeneration);
      persistIfOptedIn();
    } else {
      storageCtrl = createStorageCtrl(storageGeneration);
      clearAllStorageKeys();
      resetHistory();
    }
  });

  function handleClearStorage() {
    storageOptIn = false;
    storageGeneration += 1;
    storageCtrl = createStorageCtrl(storageGeneration);
    clearAllStorageKeys();
    resetHistory();
    const cb = el('saveInputsOptIn');
    if (cb) cb.checked = false;
    const sb = el('storageBanner');
    if (sb) sb.hidden = true;
    showToast(tr('storageClearedMsg'));
  }

  el('clearSavedBtn')?.addEventListener('click', handleClearStorage);
  el('recoverStorageBtn')?.addEventListener('click', handleClearStorage);

  // Hashchange: supports both valid scenario hashes and empty-# recovery!
  window.addEventListener('hashchange', () => {
    const parsed = parseScenarioHashStatus(location.hash);
    if (parsed.status === 'empty') {
      activeHashError = null;
      drafts = {};
      syncControlsFromState();
      render();
      return;
    }
    if (parsed.status === 'valid' && parsed.state) {
      activeHashError = null;
      pushUndo(state);
      state = parsed.state;
      drafts = {};
      persistIfOptedIn();
      syncControlsFromState();
      render();
      return;
    }
    activeHashError = parsed.reason || 'invalid-hash';
    render();
  });

  window.addEventListener('error', () => {
    const eb = el('errorBanner');
    if (eb) eb.hidden = false;
  });

  updateLanguageDOM();
  syncControlsFromState();
  syncHistoryButtons();
  render();
}

if (isNodeCjs) {
  module.exports = calcMod;
}
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();
