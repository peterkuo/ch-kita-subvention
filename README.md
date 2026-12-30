# Kita-Subvention & Betreuungsgutscheine 2026 (`ch-kita-subvention`)

100% offline Swiss childcare subsidy & federal tax deduction calculator (`de-CH` + `en`) built on `calculator-kit` v1.1.0 with exact BigInt Rappen arithmetic:

- **Canton Bern (`FKJV`, BSG 860.22)**: Dual 2026 periods (`P1` Jan–Jul 2026 & `P2` Aug–Dec 2026), per-family-member `Familienabzug` (`Art. 54 Abs. 1`), `5%` net-wealth inclusion (`Art. 53`), `<12m` / `<18m` infant cutoff, `CHF 7.00/day` `Minimalbeitrag` (`Art. 58`), and 7m+5m 2026 calendar-year split.
- **City of Zurich (`VO KB`, AS 410.130)**: `CHF 50,000`/parent wealth allowance + `10%` excess wealth, `Haushaltsabzug`, `Beitragsfaktor` (`0%–100%`), contracted `CHF 12.00–120.00/day` parent fee scale, and separated private surcharge display.
- **Federal Direct Tax (`DBG Art. 33 Abs. 3`, 2026)**: Strict per-child `CHF 25,800` deduction cap (`D = sum_i min(C_i, 25,800)`) plus transparent user-editable Return-to-Work Net Gain proxies.

See [docs/LAW-SPEC.md](./docs/LAW-SPEC.md) for verified primary sources and [docs/HANDOFF.md](./docs/HANDOFF.md) for release status.
