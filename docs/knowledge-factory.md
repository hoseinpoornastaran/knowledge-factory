# Knowledge Factory

A topic-independent process for turning knowledge into interactive learning experiences.

## Reusable structure

Course → modules → lessons → steps. Each lesson specifies an observable outcome, explanation, changing visual, learner experiment, understanding check, and takeaway.

Keep the player (routing, navigation, search, progress, themes, accessibility, responsive layout) separate from course content (text, examples, sources, visual states, experiments, assessments).

The player loads validated JSON courses with variable lesson and step counts. Scale Lab remains an example; a separate starter demonstrates generic flow/bar visuals and a linear experiment. Trusted components are registered separately from course data. Scored assessments and prerequisite gating are not implemented. See [course-authoring.md](course-authoring.md) for the contract.

## Seven-stage workflow

1. Learning brief: identify learners, their problem, scope and constraints.
2. Curriculum: sequence measurable outcomes by prerequisite.
3. Storyboards: turn each outcome into a coherent teaching sequence.
4. Visual specifications: choose representations that explain the concept.
5. Experiment specifications: define meaningful inputs, outputs and feedback.
6. Implementation: package content separately from the player.
7. Validation: test accuracy, usability and alignment with learning outcomes.

Use the prompts in [agent-prompts.md](agent-prompts.md) sequentially. Pass approved outputs to the next stage. Review factual claims before implementation; record uncertainties instead of inventing evidence. A functioning interface alone does not establish learning effectiveness.
