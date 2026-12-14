![Matter Deck](docs/images/banner.png)

# Matter Deck

[中文](README.md) · [Try a PowerPoint file](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/paper.pptx) · [View the PDF](examples/transit.pdf)

An editorial presentation skill for Codex, built around Chinese typography. Pick one concrete detail and use a different view of it on each slide. The bus lesson opens with a question and compares two timetables. The paper booklet turns the page numbers upside down to explain the fold.

![When a bus runs every six minutes on average, how long do you wait?](docs/images/transit.png)

## Install

Ask Codex to inspect and install the skill at the root of this repository, or use Git and Node.js 20+ on macOS or Linux. Use an empty target directory.

```bash
mkdir -p "$HOME/.agents/skills"
git clone https://github.com/leixinhao8-del/matter-deck.git "$HOME/.agents/skills/matter-deck" &&
cd "$HOME/.agents/skills/matter-deck" &&
npm ci --ignore-scripts &&
npx playwright install chromium &&
npm run demo
```

Start a new Codex session. Restart Codex if the skill is missing.

> Use $matter-deck to turn my notes into four slides. Start with the observation that contradicts my hypothesis. Draw the comparison before introducing the equation. Give me an editable PPTX and a PDF.

## Reproduce the examples

- `npm run demo` builds [a pocket booklet](examples/paper.pdf) with [this script](scripts/example.cjs).
- `npm run transit` builds [a lesson on waiting times](examples/transit.pdf) with [this script](scripts/transit.cjs).
- `npm test` checks geometry, escaping, object types and the waiting-time calculation.

Outputs land in `dist/`. The scripts reproduce fixed examples. Use Codex for new briefs, or write your own Node script. Rendering requires Playwright and a local browser. Set `CHROME_PATH` to use an existing Chrome instead of downloading Chromium. The examples use local fonts and no image-generation API.

PowerPoint text boxes are editable. Illustrations are separate PNG objects, including any labels drawn inside them. The booklet contains 29 editable text boxes and six pictures. HTML is self-contained and PDF is intended for reading. The examples were built on macOS and checked in Chrome and LibreOffice. Microsoft PowerPoint and other operating systems have not been tested. Install CJK fonts before rendering Chinese text.

Code, skill instructions and documentation text are [MIT licensed](LICENSE). Example and promotional artwork is [reserved](RIGHTS.md).
