![Matter Deck](docs/images/banner.png)

# Matter Deck

[中文](README.md) · [Try a PowerPoint file](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/paper.pptx) · [View the PDF](examples/transit.pdf)

An editorial presentation skill for Codex, built around Chinese typography. Pick one concrete detail and use a different view of it on each slide. The bus lesson opens with a question and compares two timetables. The paper booklet turns the page numbers upside down to explain the fold.

**Unsure what to make?** Attach your material and try “Use $matter-deck to help me present this coffee shop.” Depending on your audience, the same photos might work as a leasing proposal, a storefront poster or a phone carousel. Pick an option, type your own answer or ask the skill to decide. Clients without interactive choices use numbered replies. The skill asks at most four questions per brief and starts immediately when the request is clear.

## What color is 青?

In three lines of Tang poetry, 青 (*qīng*) describes a blue sky, green hills and black hair. The lesson asks students to choose the colors before revealing them in the verse.

[![The three phrases 青天, 青山 and 青丝 appear in blue, green and ink black beneath a detail of Wang Ximeng’s landscape scroll.](examples/qing/02-poems.png)](examples/qing/)

Each highlighted phrase has its own editable text box. The final slide leaves a line by Wang Wei uncolored for the class to try. The PowerPoint file includes speaker notes in Chinese.

[All three slides and the prompt](examples/qing/) · [Download PPTX](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/qing/qing.pptx) · [View PDF](examples/qing/qing.pdf)

## Bus timetables and paper folding

![When a bus runs every six minutes on average, how long do you wait?](docs/images/transit.png)

![Eight pages folded from one sheet of paper](docs/images/paper.png)

## One lesson, three viewing distances

> Use $matter-deck to explain an eclipse to a middle school class in five slides. Rework the lesson as five phone images and one poster for a gallery entrance.

![Brief and results](docs/images/v2/demo.gif)

[Download the slide deck](https://github.com/leixinhao8-del/matter-deck/raw/refs/heads/main/examples/eclipse/lesson.pptx) · [Browse the phone images](examples/eclipse/mobile/) · [View the poster](examples/eclipse/poster.png)

![The eclipse explained for a classroom, a phone and a gallery](docs/images/v2/distance.jpg)

A teacher can trace a shadow on a diagram. On a phone, the reader starts with a piece of paper held at two distances. Across a gallery, only a thin ring needs to register. Each piece draws on the [same evidence](studio/solar.json). The [three studies](docs/images/v2/lab.jpg) explore a section, a time sequence and an experiment.

| Cinema | Income statistics |
|---|---|
| ![Storyboards](docs/images/v2/film.jpg) | ![Charts](docs/images/v2/economy.jpg) |
| ![Rail yard](docs/images/v2/photo.jpg) | ![Blues](docs/images/v2/blues.jpg) |

[Photo credits](photo/README.md) · [Experimental poster](docs/images/v2/phase.jpg) · [Social series](docs/images/v2/social.jpg) · [Motion storyboard](motion/product.json) · [Examples](examples/)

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

With 1.2.0 or later, standard macOS and Linux installs can check the latest stable GitHub Release on use, at most once per day. To check manually, run `node scripts/update.cjs check`. Approval is required before backup, download and replacement. Local edits remain in the backup and are not merged. Set `MATTER_DECK_NO_UPDATE=1` to skip automatic checks. [Update and recovery guide](references/updates.md).

For older installs without the checker, if you already have a clean clone on main, use `git pull --ff-only origin main && npm ci --ignore-scripts && npm test` from that directory. Back up local edits before updating a manual installation. Keep the full repository together. Start a new Codex session. Restart Codex if the skill is missing.

> Use $matter-deck to turn my notes into four slides. Start with the observation that contradicts my hypothesis. Draw the comparison before introducing the equation. Give me an editable PPTX and a PDF.

## Reproduce the examples

- `npm run demo` builds [a pocket booklet](examples/paper.pdf) with [this script](scripts/example.cjs).
- `npm run transit` builds [a lesson on waiting times](examples/transit.pdf) with [this script](scripts/transit.cjs).
- `npm test` checks geometry, escaping, object types and the waiting-time calculation.

Outputs land in `dist/`. The scripts reproduce fixed examples. Use Codex for new briefs, or write your own Node script. Rendering requires Playwright and a local browser. Set `CHROME_PATH` to use an existing Chrome instead of downloading Chromium. The examples use local fonts and no image-generation API.

Run `npm run studio` and `npm run photo` from the repository root to reproduce the examples in dist/studio. Open site/index.html to try the comparison and blues/listen.html to hear the exercise. `node studio/identity.cjs` builds the brand assets. With FFmpeg and ffprobe installed, follow with `npm run motion` and `npm run check:motion` to render and verify the 36 s launch and 12 s explainer in both orientations. [Motion instructions](motion/README.md).

![Actual launch keyframes](docs/images/v2/filmstrip.png)

## Editing and limits

PPTX exports native text, basic shapes, equal-width tables and nonnegative single-series bar charts. Detailed illustrations are separate images. Edit their sources in code. Other exports include offline HTML, PDF, SVG pages, numbered PNG/JPEG files, contact sheets, ZIP and optional MP4. Codex or a human editor supplies the interpretation and composition. The command line reproduces authored work. No paid media API is required.

The examples were proofed on macOS with PingFang SC, Songti SC, Menlo and Helvetica Neue. Check line breaks after font substitution. Office previews used LibreOffice. Native PowerPoint, Keynote, other platforms and social app compression remain unverified.

[Research](research/COMPETITIVE_ANALYSIS.md) · [Controlled rendering comparison](benchmarks/README.md) · [MIT code and docs](LICENSE) · [Artwork and third-party rights](RIGHTS.md)
