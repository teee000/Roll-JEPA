# Roll-JEPA: Compressing the World Without Losing Control

Fan Yang<sup>1</sup>, Yuting Su<sup>1</sup>, Yuncheng You<sup>1</sup>, Zesen Gan<sup>2</sup>, Fugui Fan, Ningyuan Zhao<sup>1</sup>, Xiaobo Wang<sup>3</sup>, Peiguang Jing<sup>1</sup>

<sup>1</sup> Tianjin University · <sup>2</sup> HKUST · <sup>3</sup> SUAT

**[arXiv](https://arxiv.org/abs/2612.37438)** · **[Project page](https://teee000.github.io/Roll-JEPA/)** · [Demos](https://teee000.github.io/Roll-JEPA/#demos) · [Architecture](assets/roll-jepa/Roll-JEPA-Architecture.pdf) · [Full results](assets/roll-jepa/Roll-JEPA-Results-v2.pdf) · **[Reproduce LIBERO](benchmarks/libero/README.md)**

**How can a robot extract compact, control-relevant features from visual observations?** Roll-JEPA trains a visual encoder end to end with two complementary objectives. Future prediction encourages compression, while action supervision helps preserve the details needed for precise control.

[![Roll-JEPA results on five simulation benchmarks with 23–28M parameters. The base LIBERO policy trains in about two hours and the RoboTwin policy in about 23 hours on one RTX 5090.](assets/roll-jepa/Roll-JEPA-Highlights-v2.png)](assets/roll-jepa/Roll-JEPA-Highlights-v2.png)

## Benchmarks

Each environment has its own guide.

| Environment | Setting | Success | Release status |
| --- | --- | --- | --- |
| [LIBERO](benchmarks/libero/README.md) | 40 tasks | **96.7%** base · **97.3%** augmented | [Base code available](benchmarks/libero/README.md) |
| [RoboTwin 2.0](benchmarks/robotwin/README.md) | 50 bimanual tasks | **86.3%** clean · **83.7%** randomized | Code release planned |
| [DexJoCo](benchmarks/dexjoco/README.md) | 6 dexterous tasks | **64.3%** | Code release planned |
| [Meta-World MT50](benchmarks/metaworld/README.md) | 50 tasks | **91.7%** by task | Code release planned |

We train the augmented LIBERO policy by applying independently sampled image transformations to the current and future observations. The same checkpoint achieves **97.3%** on LIBERO and **86.1%** on [LIBERO-Plus](benchmarks/libero/README.md#libero-plus) without fine-tuning.

## How Roll-JEPA works

**Roll** refers to an action-conditioned rollout in latent space. A shared predictor updates the visual representation using short blocks of expert actions. We supervise only the final predicted representation. An action head predicts expert actions from both observed endpoints.

Prediction gradients reach both branches of the joint-embedding predictive architecture (JEPA). Action supervision helps counter representation collapse without a separate target encoder, stop-gradient or an explicit anti-collapse loss. At deployment, the policy acts from the current inputs.

[![The shared encoder and action head learn from both observations. A recurrent predictor rolls the latent state forward using expert actions.](assets/roll-jepa/Roll-JEPA-Architecture.png)](assets/roll-jepa/Roll-JEPA-Architecture.pdf)

## Interesting Findings

In a [closed-loop LIBERO test](benchmarks/libero/README.md#representation-analysis), Roll-JEPA succeeded in **113 of 120 trials** using only the leading **32 principal components** of a 384-dimensional visual token. The intervention required no retraining.

## Real-world manipulation

On an AgileX PiPER arm, future prediction improved plug insertion from **58% to 68%** and block stacking from **64% to 76%** over 50 trials per task and policy. [Watch the robot](https://teee000.github.io/Roll-JEPA/#real-world).

<details>
<summary><b>View the detailed results poster</b></summary>

[![Benchmark comparisons, training costs, representation analysis and real-world results](assets/roll-jepa/Roll-JEPA-Results-v2.png)](assets/roll-jepa/Roll-JEPA-Results-v2.png)

</details>

### Figures

| Figure | PNG | PDF |
| --- | --- | --- |
| Highlights | [Image](assets/roll-jepa/Roll-JEPA-Highlights-v2.png) | [PDF](assets/roll-jepa/Roll-JEPA-Highlights-v2.pdf) |
| Benchmark comparisons and experiments | [Image](assets/roll-jepa/Roll-JEPA-Results-v2.png) | [PDF](assets/roll-jepa/Roll-JEPA-Results-v2.pdf) |
| Architecture | [Image](assets/roll-jepa/Roll-JEPA-Architecture.png) | [PDF](assets/roll-jepa/Roll-JEPA-Architecture.pdf) |

[Project page](https://teee000.github.io/Roll-JEPA/) · [Dragonfly logo](assets/roll-jepa/dragonfly.png)
