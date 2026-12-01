# Knowledge Factory: instructions for course-building agents

## Purpose

This repository is a reusable interactive teaching player. Scale Lab is one example course, not the required subject. When a user gives a topic, create a course for that topic using the existing player and component contracts.

## Start here

1. Read `README.md`, `docs/knowledge-factory.md`, `docs/agent-prompts.md`, and `docs/course-authoring.md`.
2. Inspect `schema/course.schema.json` and both examples in `courses/`.
3. Run `npm test` and `npm run validate` before changing code to establish the baseline.
4. Identify the intended audience and observable outcomes. If unspecified, state reasonable audience assumptions. Ask only when missing information would materially change the course. Never invent a subject when none is provided.

## Follow the seven-stage workflow

Produce a learning brief, curriculum, lesson storyboards, visual specifications, experiment specifications, implementation, and validation report. Save course-specific planning in `docs/courses/<course-id>/`. Use the seven prompts as guidance; do not make the user run seven separate agents or require approval between routine stages.

Write original explanations and examples. Verify substantive subject claims using authoritative sources and include source links in each step's `sources`. Explain simplifications and uncertainty. Illustrative measurements are not real-world benchmarks. Do not copy reference-site content or import its downloaded bundles into the app.

## Course implementation

- Add a new `courses/<slug>.json`; preserve existing courses unless replacement is requested.
- Use schemaVersion 1 and a unique stable course ID matching its filename. Lesson IDs are unique per course; step IDs are unique per lesson.
- Lesson and step counts are variable. Use the number needed for the outcome, including one-step lessons where appropriate.
- Text is plain text, never HTML or executable code. Do not introduce eval, executable expressions, remote scripts, or arbitrary module imports from course data.
- Select existing visual and experiment components through their `type` and `config`. Keep subject-specific logic out of `src/app.js`.
- For a new component, implement trusted code in `src/components/`, register it in `src/components/index.js`, extend the JSON Schema union and semantic validation if needed, document its contract, and add tests.
- Sources must be HTTPS URLs. Schema validation checks structure, not truth or educational effectiveness.
- Make the course available using `/?course=<slug>`. Update the example links only when appropriate; no player changes are needed to load another valid slug.

## Validation and delivery

Run `npm run validate`, `npm test`, and `npm run check`. Invalid content must fail clearly before rendering. Test actual lesson navigation, experiment inputs and endpoints, pause/replay when available, completion persistence, search, mobile layout, and keyboard access. Test a non-five-step lesson. If browser testing is unavailable, state that explicitly rather than claiming verification.

Preserve unrelated user work. Do not change repository visibility, delete boards, create issues, or publish externally without task authorization. Course completion currently records acknowledgment, not a scored assessment; do not claim mastery tracking. Provide the course URL, changed files, factual sources, test results, and remaining limitations.
