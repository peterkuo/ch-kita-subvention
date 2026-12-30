# AGENTS — `ch-kita-subvention`

- 開工前先讀 `docs/LAW-SPEC.md`、`docs/HANDOFF.md` 與 `docs/KNOWLEDGE.md`。
- 本專案採用 `calculator-kit` v1.1.0（`tools/calculator-kit/descriptor.json` 編譯至 `calc-descriptor.js` 與 `calc-kit.js`），所有金額使用 BigInt Rappen（`CHF 0.01` `HALF_UP`），嚴禁手寫浮點試算繞過引擎。
- 涉及 2026/2027 瑞士聯邦（`DBG`）、伯恩州（`FKJV`）或蘇黎世市（`VO KB`）法規變更時，必先走 `docs/LAW-SPEC.md` 變更核實閘門並更新 `tools/oracles/index.json`。
- 維持隱私預設：`storage: "optIn"`（未勾選前 `0` 寫入）與 `privacy.share: "none"`（分享預設不含情境摘要）。
