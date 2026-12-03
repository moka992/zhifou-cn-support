# 知否运势 · Website

Source of the public website for **知否运势** (Zhifou Fortune), the China mainland edition of Zhifou for iPhone and iPad: fully offline, with no AI services ("复制提示词" copies a prompt to the clipboard instead).

| Page | 简体中文 | English |
| --- | --- | --- |
| Overview | https://moka992.github.io/zhifou-cn-support/ | `/en/` |
| Privacy Policy | https://moka992.github.io/zhifou-cn-support/privacy/ | `/en/privacy/` |
| Terms of Use | https://moka992.github.io/zhifou-cn-support/terms/ | `/en/terms/` |
| Support | https://moka992.github.io/zhifou-cn-support/support/ | `/en/support/` |

The old single-page anchors (`/#privacy`, `/#terms`, `/#support`) redirect to these pages.

Developer: Yusen Wang · Contact: wm88889@hotmail.com

## How it's built

- Same design and generator as the international site (`../website`, https://moka992.github.io/zhifou/); only the text differs.
- `node build.mjs` validates the English text against the Simplified Chinese text, then writes `docs/`, which GitHub Pages serves.
- Screenshots in `src/img/shots/` come from the international app; the Today, tarot and I Ching screens are cropped above the AI controls, which this edition does not have. Replace them with screenshots from the China build when available.
- Once the China edition has an App Store ID, set `APP_ID` in `build.mjs` to show the App Store buttons and Smart App Banner.
- The pages load nothing from other sites: no cookies, analytics, fonts or scripts from third parties.

## Copyright

Copyright © 2026 Yusen Wang. All rights reserved. Tarot artwork shown in screenshots is Pamela Colman Smith's 1909 deck (public domain).
