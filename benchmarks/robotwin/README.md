[← Roll-JEPA](../../README.md) · [Project page](https://teee000.github.io/Roll-JEPA/)

# RoboTwin 2.0 · Bimanual manipulation

**Code release planned.** This page describes the paper evaluation. The public [LIBERO implementation](../libero/README.md) uses a different robot and observation format.

We jointly train one policy on 50 tasks. Each task contributes 50 clean and 500 randomized demonstrations, for **27,500 demonstrations** in total. The same checkpoint is evaluated under both conditions.

| Training data | Evaluation scenes | Protocol | Success |
| --- | --- | --- | ---: |
| Clean + randomized | Clean | CR2C | **86.3%** |
| Clean + randomized | Randomized | CR2R | **83.7%** |

## Policy and compute

| Setting | Paper experiment |
| --- | --- |
| Visual input | One 320 × 240 head-camera view |
| Action horizon | Predict 32 actions, execute 16, then replan |
| Training model | 26M parameters |
| Hardware | One NVIDIA RTX 5090 |
| Training time | About 23 hours |
| GPU memory during training | 10.9 GB |

## Comparing results

The first part of the protocol name identifies the training distribution. CR2R evaluates mixed training on randomized scenes. A policy trained only on clean demonstrations and evaluated on randomized scenes belongs to C2R. Keep these results separate even when the evaluation scenes match.
