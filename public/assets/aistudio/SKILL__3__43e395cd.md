---
name: smh-digital-experience
description: Builds web/UI/e-commerce/AI-automation experiences: bilingual, responsive, interactive, fast. Use when build <page>..
---
# smh-digital-experience
## Purpose
Builds web/UI/e-commerce/AI-automation experiences: bilingual, responsive, interactive, fast.
## Inputs
- Art direction brief
- Asset inventory
- Content (real or [PLACEHOLDER])
- Target devices
## Workflow
1. Confirm inputs; list placeholders instead of inventing content.
2. Plan sections and responsive behavior (phone first, then desktop).
3. Build semantic HTML, tokens on :root, EN/AR with dir switching.
4. Hover only on pointer devices; clear on scroll; respect prefers-reduced-motion.
5. Self-test at 390 and 1440 widths, EN and AR; then run smh-quality-seo.
## Quality Criteria
- No horizontal scroll at 390px
- Numbers match source data exactly
- Hover never sticks on touch/scroll
- Hero and page share one background
## Failure Analysis
- Text overlapping images on mobile
- Counters showing wrong final values
- Stuck hover
- Missing charset/viewport in tests (false bugs)
## Improvement Protocol
After each use, log lessons via smh-continuous-improvement. Skill edits need founder approval; locked brand rules are never auto-changed.
## Output
Output: working page/component plus test notes.
## Invocation
`Use smh-digital-experience to build <page>.` (manual: paste this SKILL.md into the chat if auto-loading is unsupported.)
## Dependencies
smh-brand-intelligence, smh-visual-art-direction, smh-asset-intelligence; checked by smh-quality-seo.