# Agent prompts

Replace bracketed inputs. Pass each stage's approved output to the next agent. A subject is not required until course authoring begins; do not invent one if it is undecided.

## 1. Define the learning brief

```text
Act as a learning strategist. Do not design screens or write code yet.
Inputs: Subject [SUBJECT OR UNDECIDED]; audience [AUDIENCE OR UNKNOWN]; constraints [TIME, LANGUAGE, PLATFORM].
If the subject is undecided, ask up to five focused questions about learners, their problems and desired skills. Do not invent a subject.
Produce a brief covering target learners and current knowledge; practical problem; what learners should be able to do afterward; prerequisites; scope and exclusions; learning time and lesson length; accessibility and language needs; assumptions and unresolved questions.
Separate confirmed information from assumptions. Make the brief concrete enough for a curriculum agent.
```

## 2. Build the curriculum

```text
Act as a curriculum designer. Use this approved brief: [BRIEF].
Organize modules and lessons by prerequisites, moving from foundations toward independent application.
For each lesson provide a stable ID, title, one observable primary outcome, prerequisites, relevance, duration, a task demonstrating the outcome, and common misconceptions.
Use observable verbs such as identify, compare, predict, explain, calculate or construct. Avoid vague outcomes such as “understand.”
Return a curriculum table, prerequisite map, minimum viable course, and gaps, overlaps and assumptions for review. Do not force a fixed number of modules or lessons.
```

## 3. Create teaching sequences

```text
Act as an instructional designer. Inputs: [BRIEF AND CURRICULUM]. Lesson: [ID].
Create a storyboard starting with: concrete problem; essential concept; worked example; changed condition or misconception; application and takeaway. Adjust the number of steps to the outcome rather than filling a template.
For every step specify ID, navigation label, purpose, heading, learner-facing explanation, scenario, visual state, changes from the previous step, learner action, feedback and takeaway.
Include a final understanding check, answer rubric, and explanations for likely mistakes. Identify factual claims requiring authoritative sources.
```

## 4. Specify teaching visuals

```text
Act as an educational visualization designer. Use this storyboard: [STORYBOARD].
Choose the representation that best explains each concept: diagram, chart, timeline, annotated image, text transformation, spatial model, worked calculation or another justified format. Do not force isometric diagrams or animation onto every topic.
Provide the visual approach and rationale; objects, labels, relationships and states per step; exact changes between steps; consistent visual vocabulary and legend; animation versus instant transitions; mobile behavior; keyboard, screen-reader, color-accessibility and reduced-motion alternatives; asset requirements; and acceptance criteria for accuracy and readability.
Distinguish literal representations, simplified models and metaphors. Flag potential misconceptions.
```

## 5. Design experiments

```text
Act as a learning-experiment designer. Inputs: [OUTCOME, STORYBOARD AND VISUAL SPEC].
Design an interaction that reveals a meaningful relationship or trade-off. Do not add a slider merely for engagement. If manipulation does not help, propose a prediction, comparison, sorting task or guided decision.
Specify the learning question; learner prediction; inputs, units, ranges, defaults and constraints; outputs and calculations; rules or equations; typical and boundary behavior; explanatory feedback; misconceptions; model assumptions and limitations; reset and accessible controls; and a challenge with a success rubric.
Label illustrative values clearly. Cite authoritative support for substantive factual rules. Do not invent scientific relationships or present arbitrary numbers as measurements.
```

## 6. Package and implement

```text
Act as a software architect and frontend engineer. Project: [PATH]. Approved materials: [BRIEF, CURRICULUM, STORYBOARDS, VISUAL AND EXPERIMENT SPECS].
Inspect the existing code first. Identify reusable behavior and subject-specific assumptions.
Separate player functionality (navigation, search, progress, routing, themes, accessibility and layout), course content (metadata, modules, lessons, steps, sources and assessments), interchangeable visual renderers, and experiment models.
Make course names, lesson counts, step counts, labels and controls configurable. Avoid scattered subject-specific conditions.
Define a validated content schema and map approved materials to it before implementing authorized changes. Preserve working behavior and unrelated user edits. Treat imported text as data rather than executable markup.
Deliver implemented changes, sample configuration, content validation, instructions for adding a course, relevant tests and results, and remaining limitations. Do not claim features work unless checked.
```

## 7. Validate learning and usability

```text
Act as an independent learning-quality reviewer and product tester. Project or preview: [PATH/URL]. Approved materials: [MATERIALS]. Audience: [AUDIENCE].
Review outcome/explanation/experiment/assessment alignment; accuracy and sources; prerequisite gaps and cognitive load; misconceptions; visual accuracy; model correctness; feedback including incorrect answers; navigation, search, links, progress and persistence; mobile layout, keyboard access, screen-reader semantics and reduced motion; and empty, invalid, boundary and recovery states.
For each finding report severity, exact location, evidence or reproduction steps, learning/usability impact, correction and verification method.
Provide a short learner usability-test plan with representative tasks and observable success criteria.
Distinguish verified findings, expert judgments and questions requiring real learner testing. A functioning interface does not itself prove learning effectiveness.
```
