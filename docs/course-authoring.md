# Authoring a course

## Files and responsibilities

- `courses/*.json`: plain course data, one file per course.
- `schema/course.schema.json`: JSON Schema (draft 2020-12), closed objects and typed component alternatives.
- `src/validate.js`: browser/CLI validator for the explicit schema keyword subset, plus semantic checks.
- `src/course.js`: topic-independent routes, storage keys, numeric input normalization.
- `src/app.js`: player UI and event handling, without subject-specific drawing/model branches.
- `src/components/index.js`: trusted visual and experiment registries.
- `src/components/system-*`: Scale Lab-specific rendering and model code.

## Create and open

Copy `courses/starter.json` to `courses/<slug>.json`, change its ID to the same slug and replace its title, audience, description and lessons. Do not change only the headings: replace outcomes, explanations, visuals and experiments together.

Run `npm run validate -- courses/<slug>.json`, then `npm run dev`. Open `http://127.0.0.1:4173/?course=<slug>`. The default is `scale-lab`; links on the sidebar also open the `starter` example. Unknown or invalid files show an error instead of partially rendering.

There is no fixed lesson or step count. The starter deliberately has lessons with three steps and one step. The timeline scrolls horizontally when needed. Completion, route bounds, totals and progress derive from the loaded data. Progress and the last route use a separate storage namespace for each course ID. Editing a course while retaining its ID retains progress; change the ID to start a new course identity.

## Content contract

A course defines schemaVersion, id, title, tagline, audience, description and lessons. Each lesson defines id, name, category, icon, estimated minutes, summary, outcome, goals and steps. Each step defines id, short, title, body, idea, change, phase, visual, experiment and sources. Consult the schema and examples for exact types. Unknown fields are rejected so misspelled properties do not silently disappear.

Sources are arrays of `{ "title": "Source name", "url": "https://..." }`. Empty arrays are permitted for original illustrative examples, but agents must verify substantive factual claims. Text is escaped before HTML/SVG insertion; HTML and code inside course files are not evaluated.

## Visual components

Every renderer receives `{config, value, metric}` and returns `{viewBox, markup, caption}`. It must escape all course-provided strings using `escapeText`. The player supplies an accessible SVG title and description from the step and controls animation pause state.

- `flow`: config `{nodes: ["Observe", "Explain", "Apply"], caption: "..."}`. Sequential labeled boxes. Use short labels and a small set of nodes for mobile readability.
- `bars`: config `{labels: ["A", "B"], values: [4,7], caption: "...", inputIndex: 0}`. Nonnegative values; optional inputIndex replaces one bar value with the experiment input. Labels and values must have equal length. Input binding requires a numeric experiment with nonnegative minimum. Bar widths rescale to the current maximum; do not present them as a fixed axis across steps.
- `system`: config `{kind: "balancing" | "caching" | "queues", stage: 0..4}`. Legacy Scale Lab scenes, intentionally isolated. Requires a system experiment with matching kind/stage. Other subjects should use generic components or add a new renderer.

## Experiment components

- `none`: `{ "type": "none" }`. Hides the experiment and metrics. No numeric input required.
- Numeric experiments define type, title, description, label, unit, min, max, step, default and config. Max must exceed min, step must be positive and no larger than the range, and default must be in range and aligned to the step. Inputs reset to the selected step's default on navigation. Replay preserves the current input.
- `linear`: config `{factor: 2, offset: 1, outputLabel: "Output", outputUnit: "units", explanation: "output = 2 × input + 1"}`. Pure arithmetic model, not an arbitrary formula evaluator. Do not use it to imply a scientific relationship without justification.
- `system`: the same kind/stage config as the system renderer. Uses the illustrative capacity, cache and queue models.

Every model receives `{config,value}` and returns `{items: [[label, formattedValue]], note}` plus optional renderer-specific values. Models must be pure and deterministic. For new input types (choices, multiple sliders, direct manipulation), extend the schema and player control adapter deliberately; these are not currently supported.

## Verification

`npm run validate` validates every JSON course; `npm test` checks invalid configurations, variable lengths, course isolation, original model behavior and safe renderer output; `npm run check` checks application/module syntax. Validation cannot prove factual correctness or learning effectiveness. A course is not complete until its learning outcome, explanations, experiment, accessibility and actual UI behavior have been reviewed.

Scored assessments and prerequisite gating are not implemented. Include practice prompts in lesson prose and report this limit honestly; completion is an explicit user acknowledgment.
