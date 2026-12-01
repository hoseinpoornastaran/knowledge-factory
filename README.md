# Knowledge Factory / Scale Lab

An original, standalone interactive system-design lesson player inspired by [Designed to Scale](https://designed-to-scale.vercel.app/).

## Run

Requires Node.js 18 or newer. No dependency installation or build is needed.

```sh
npm run dev
```

Open http://127.0.0.1:4173. The server binds to loopback only. Alternatively, serve the repository using any static HTTP server. Google Fonts are optional; system fonts work offline.

## Features

- Load balancing, caching, and message queues: five steps per lesson.
- Original isometric SVG scenes with animated request traffic, pause, and replay.
- Adjustable traffic and explicitly illustrative metrics; these are teaching models, not benchmarks or live telemetry.
- Deep links, browser history, restored last position, explicit lesson completion, and saved theme.
- Search, keyboard navigation (arrows, R, Space, /), modal evidence viewer, responsive layout, and reduced-motion support.
- No account, backend, external API, or analytics. Progress is saved on the current browser/device and is not synchronized.

## Add to another project

Start with [AGENTS.md](AGENTS.md) and [the authoring guide](docs/course-authoring.md). Course data lives in `courses/*.json`, validated against `schema/course.schema.json` before rendering. Lesson and step counts are configurable; visual and experiment components are selected by type through trusted registries.

Open `http://127.0.0.1:4173/?course=starter` to see a second course with three-step and one-step lessons, flow diagrams, bar charts, and a linear experiment. Add your own JSON course and open `/?course=<filename-without-json>`.

Run `npm run validate` to validate all course files. No package install is required. Completion remains an acknowledgment, not a scored assessment.

## Evidence

Open `evidence/report.html`, or choose **Behind the build** inside the app. `evidence/evidence.json` includes exact excerpts, character offsets and file SHA-256 fingerprints. The original public assets are in `evidence/reference/`; the app itself never imports them.

The live URL failed in the browser. The downloaded public assets ran locally, allowing inspection of the reference's round-robin step, diagram, metrics, and Pause/Play control. This is local-capture runtime evidence, not proof of the live site's backend or full-course behavior. The capture changes only the HTML asset URLs. REA was not available; its diagnostic was blocked by npm DNS access. No REA evidence IDs are claimed.

## Validation

```sh
npm test
npm run check
```

Automated tests verify route bounds and fallbacks, loss/recovery of serving capacity, cache hit reduction, queue backlog and spare capacity, and lesson data completeness.

Browser checks performed:
- Load-balancing timeline updates the URL, explanation and healthy-server count.
- Traffic at 1,800 req/s with two healthy servers displays overload.
- Pause changes the label to Play and exposes the paused status.
- Completing a lesson and reloading preserves its completion and last step.
- Cache-hit step displays 90% hits and 60 database reads/s at 600 req/s.
- Queue worker scene and stacked mobile layout inspected at 390 × 844.

Not a full accessibility audit or cross-browser test suite. Source diagrams and lesson prose are not copied into the app. The reference capture is separate evidence, not a production dependency.

## Reuse this as a teaching template

See [Knowledge Factory](docs/knowledge-factory.md) for the topic-independent architecture and workflow, and [seven agent prompts](docs/agent-prompts.md) for authoring another course.

Downloaded third-party files in `evidence/reference/` are excluded from Git. Evidence records retain public source URLs, excerpts and fingerprints; links to local captures work only in the original inspection workspace.

Reusable-player verification: both JSON courses validate; 14 tests pass. Browser checks confirmed a configurable linear input produces 21 units at input 10, one-step completion survives reload, the original Scale Lab scene still renders, and mobile width fits at 390px.
