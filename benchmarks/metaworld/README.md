[← Roll-JEPA](../../README.md) · [Project page](https://teee000.github.io/Roll-JEPA/)

# Meta-World MT50 · Multi-task manipulation

**Code release planned.** This page describes the evaluation protocol and results reported in the paper.

We jointly train one 28M-parameter policy across 50 tasks. The policy encodes the `corner` and `behindGripper` views at 224 × 224 pixels each, concatenates their visual tokens and predicts eight actions. It executes four actions before replanning.

## Results by difficulty

| Difficulty | Tasks | Success rate |
| --- | ---: | ---: |
| Easy | 28 | 96.4% |
| Medium | 11 | 83.6% |
| Hard | 6 | 89.7% |
| Very hard | 5 | 85.6% |

## Two ways to average success

- **By task · 91.7%.** Each of the 50 tasks receives equal weight. This is the result shown in the project overview.
- **By tier · 88.8%.** Each of the four difficulty tiers receives equal weight.

The easy tier contributes 28/50 of the task average and 1/4 of the tier average. Use the same weighting when comparing methods.
