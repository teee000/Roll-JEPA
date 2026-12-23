[← Roll-JEPA](../../README.md) · [Project page](https://teee000.github.io/Roll-JEPA/)

# DexJoCo · Dexterous manipulation

**Code release planned.** This page describes the evaluation protocol and results reported in the paper.

One policy learns six single-arm tasks with randomized object placement (`rand-obj`). It uses head and wrist views at 224 × 224 pixels each. The policy predicts 24 actions, executes the first 12 and then replans.

## Results

We evaluate one checkpoint on 50 trials per task with one seed.

| Task | Successes | Success rate |
| --- | ---: | ---: |
| Click Mouse | 43/50 | 86% |
| Fold Glasses | 24/50 | 48% |
| Hammer Nail | 30/50 | 60% |
| Pick Bucket | 42/50 | 84% |
| Pinch Tongs | 10/50 | 20% |
| Water Plant | 44/50 | 88% |
| **All six tasks** | **193/300** | **64.3%** |

Fold Glasses and Pinch Tongs account for 66 of the 107 failed trials. Both involve manipulating an articulated object. When comparing policies, report the tasks used for training as well as the six tasks used for evaluation.
