[← Roll-JEPA](../../README.md) · [Data and rendering tools](https://modelscope.cn/models/yangfan97/roll_jepa_libero/files) · [LIBERO-Plus](#libero-plus)

# LIBERO · Reproduce the base policy

> **Working directory.** This folder contains documentation only. Run all training and evaluation commands from the **repository root**, where [train_roll_jepa.py](../../train_roll_jepa.py) and the [reference configuration](../../configs/libero_unfreeze30_roll_jepa.yaml) live. Existing checkouts keep the same entry points and paths.

[Setup](#setup) · [Data preparation](#data-preparation) · [Training](#train-and-evaluate) · [Saved checkpoints](#evaluate-an-existing-run) · [Results](#libero-results) · [Code guide](#code-guide)

**Public base run.** One ResNet-18 policy trained jointly on 40 tasks reached **1,934/2,000 successes (96.70%)** at epoch 44 after about two hours on one RTX 5090. This is the best of three reported checkpoints in a single run with seed 8. The paper's **97.3%** result uses an augmented policy from a different run.

**Already have the converted demonstrations?** Set the paths under [Setup](#setup), activate your existing environment and go to [Configure the base run](#configure-the-base-run). To reevaluate a trained run, jump to [Evaluate an existing run](#evaluate-an-existing-run).

## Setup

For a fresh checkout, clone the repository. Otherwise, start in the existing checkout.

```bash
git clone https://github.com/teee000/Roll-JEPA.git
cd Roll-JEPA
```

Use a dedicated Python environment for LIBERO. Set `BASE` to the absolute path of the data directory. Run the blocks below in one Bash session.

```bash
export RJ_HOME="$PWD"
test -f "$RJ_HOME/train_roll_jepa.py" || echo "Start from the Roll-JEPA repository root."
export BASE="$HOME/datasets/roll-jepa"
export LIBERO_HOME="$BASE/LIBERO-master"
export LIBERO_RAW_DIR="$BASE/libero_dataset_original"
export DATA224="$BASE/libero_dataset_hdf5_224"
export LIBERO_CONFIG_PATH="$DATA224/libero_config"
export PYTHONPATH="$LIBERO_HOME${PYTHONPATH:+:$PYTHONPATH}"
export MUJOCO_GL=egl PYOPENGL_PLATFORM=egl
export OMP_NUM_THREADS=1 MKL_NUM_THREADS=1 OPENBLAS_NUM_THREADS=1
mkdir -p "$BASE"
```

## Data preparation

Place these six files from [ModelScope](https://modelscope.cn/models/yangfan97/roll_jepa_libero/files) in that directory. Reserve at least 40 GiB of extra space for the conversion.

| Files | Purpose |
| --- | --- |
| `LIBERO-master.zip` | Reference benchmark code, tasks and simulator assets |
| `libero_goal.zip`, `libero_spatial.zip`, `libero_object.zip`, `libero_10.zip` | Raw demonstrations for Goal, Spatial, Object and Long |
| `libero_render_support.zip` | Renderer, checks and environment instructions |

For a fresh conversion, extract the archives once.

```bash
(
  set -e
  cd "$BASE"
  unzip -q LIBERO-master.zip
  unzip -q libero_render_support.zip -d "$DATA224"
  for suite in goal spatial object 10; do
    unzip -q "libero_${suite}.zip" -d "$LIBERO_RAW_DIR"
  done
)
```

### Simulator versions

Follow the rendering toolkit's README to install the simulator. The reference stack used **MuJoCo 3.3.7, robosuite 1.4.1 and Gym 0.26.2**. The bundled requirements list robosuite 1.4.0 and Gym 0.25.2. Check the installed versions after setup. Keep the same simulator, assets and camera conventions for rendering and evaluation.

Use compatible CUDA builds of PyTorch and torchvision. The workflow also needs OmegaConf, PyYAML, NumPy, h5py, tqdm, OpenCV and imageio. Cache the default torchvision ResNet-18 weights if the training machine is offline.

### Render and verify

Use the toolkit to restore each recorded state and render **before** the corresponding action. Replaying an entire demonstration from its initial state can accumulate contact errors. The loader expects converted episodes instead of raw HDF5 demonstrations.

Load the demonstration XML once. For step `t`, restore `states[t]` using `env.set_init_state`, then read the cameras and pose and pair them with `actions[t]`. Rendering each frame from its recorded state avoids cumulative drift from sequential simulation.

```bash
(
  set -e
  cd "$DATA224"
  if test -f configure_libero.py; then
    python -B configure_libero.py
  else
    python - <<'PYCFG'
from pathlib import Path
from os import environ as env
import yaml

base = Path(env["LIBERO_HOME"]) / "libero/libero"
paths = {k: str(base / v) for k, v in {
    "benchmark_root": ".", "assets": "assets",
    "bddl_files": "bddl_files", "init_states": "init_files"
}.items()}
paths["datasets"] = env["LIBERO_RAW_DIR"]
out = Path(env["LIBERO_CONFIG_PATH"]) / "config.yaml"
out.parent.mkdir(exist_ok=True, parents=True)
if out.is_file():
    if yaml.safe_load(out.read_text()) != paths:
        raise SystemExit(f"Existing configuration differs at {out}. Check the data paths.")
else:
    out.write_text(yaml.safe_dump(paths))
PYCFG
  fi
  python -u render_224.py --workers 2
  python verify_224.py
  python check_224.py cameras
  python check_224.py loader
)
```

The reference conversion contains **2,000 episodes**, **338,575 time steps** and **677,150 images**. Each converted episode follows `$DATA224/<suite>_hdf5_224/<task>/demo_clean/data/episode_XXXXX.hdf5`. Conversion rotates the external view by 180° and keeps the original wrist orientation. The base policy reads only the wrist view (`robot0_eye_in_hand`), the first seven proprioceptive values (end-effector position and quaternion), and a learned task ID. Keep the images in their converted orientation.

<details>
<summary>Rendering diagnostics and common pitfalls</summary>

- The last recorded state precedes the last action. In the reference conversion, 14 demonstrations with a final reward of 1 had not yet met the success condition in this state. Keep these episodes.
- If disk utilization stalls rendering, try one worker and a local disk. Use a fresh output directory after changing simulator versions or preprocessing.
- LIBERO-Goal tasks can share the same starting scene. The task ID distinguishes goals that an image alone cannot resolve. The public policy takes no text instruction.

</details>

## Train and evaluate

### Configure the base run

Generate a local copy of the [reference YAML](../../configs/libero_unfreeze30_roll_jepa.yaml). The original file contains machine-specific paths. Keep your local YAML out of commits. The statistics path must stay accessible when you evaluate the saved run.

```bash
cd "$RJ_HOME"
export CONFIG_PATH="configs/roll_jepa_local.yaml"
export RUN_NAME="roll_jepa_40tasks"
export PYTHON_BIN="$(command -v python)"

python - <<'PYDATA'
from pathlib import Path
from os import environ as env
import yaml

source = Path("configs/libero_unfreeze30_roll_jepa.yaml")
config = yaml.safe_load(source.read_text())
data = config["dataset"]
root = Path(env["DATA224"]).resolve()
for name in data["task_suites"]:
    directory = root / (name + "_hdf5_224")
    counts = [len(list(d.glob("*.hdf5"))) for d in directory.glob("*/demo_clean/data")]
    if sorted(counts) != [50] * 10:
        raise SystemExit(f"{directory} needs 10 tasks with 50 demos each. Found {counts}")
    data["dataset_dirs"][name] = str(directory)
data["norm_stats_path"] = str(root / "libero_all_stats_proprio7.json")
dest = Path(env["CONFIG_PATH"])
body = yaml.safe_dump(config, sort_keys=False)
if dest.exists() and dest.read_text() != body:
    raise SystemExit(f"Choose a new CONFIG_PATH to keep the existing file at {dest}")
dest.write_text(body)
print(f"Local configuration saved to {dest}")
PYDATA

python scripts/calculate_joint_stats_roll_jepa.py --config "$CONFIG_PATH"
```

To check the data pipeline before launching a full run, run one small batch with a separate run name.

```bash
python train_roll_jepa.py --config "$CONFIG_PATH" --run_name "${RUN_NAME}_smoke" \
  --num_workers 0 --batch_size 4 --stop_epoch 1 --max_batches 1 --seed 8
```

### Train jointly and evaluate epoch 44

Run the wrapper from the directory containing `train_roll_jepa.py`. The training model has 23.18M parameters. Removing the predictor and its action projection leaves 19.88M at inference.

```bash
EVAL_WORKERS=2 NUM_TRIALS=50 SEED=8 bash scripts/train_eval_roll_jepa.sh 44
```

The wrapper trains for **45 epochs**. Its argument selects **epoch 44 for evaluation**. Pass `36 40 44` to evaluate all three checkpoints. The training entry point defaults to seed 8. The wrapper uses `SEED` for evaluation.

### Evaluate an existing run

Use the same run name, saved configuration, checkpoint and normalization statistics as the original run. If you opened a new shell, restore the [setup variables](#setup) first. The example uses the original public run name. Change it for a different run.

```bash
cd "$RJ_HOME"
export PYTHON_BIN="$(command -v python)"
export RUN_NAME="roll_jepa_40tasks"
export CONFIG_PATH="checkpoints/$RUN_NAME/config_roll_jepa.yaml"
SKIP_TRAIN=1 EVAL_WORKERS=2 NUM_TRIALS=50 SEED=8 bash scripts/train_eval_roll_jepa.sh 44
```

The run directory `checkpoints/$RUN_NAME/` contains `config_roll_jepa.yaml` and `checkpoint_epoch_44.pt`. Evaluation writes one `success_rates.json` per suite. Aggregate only complete evaluations.

```bash
python - <<'PYSCORES'
from pathlib import Path
from os import environ
import json

logs = Path("log/rollout_roll_jepa") / environ["RUN_NAME"]
wins = 0
for name in ("libero_goal", "libero_spatial", "libero_object", "libero_10"):
    file = logs / name / "checkpoint_epoch_44" / "success_rates.json"
    r = json.loads(file.read_text())
    if not r["complete"] or r["total_episodes"] != 500 or r["total_skipped_episodes"] != 0:
        raise SystemExit(f"Check incomplete evaluation in {file}")
    wins += r["total_successes"]
    print(name, r["total_successes"], "/ 500")
print(f"Overall {wins}/2000 ({wins / 2000:.2%})")
PYSCORES
```

<details>
<summary>Test an existing checkpoint on a single task</summary>

This diagnostic writes to a separate directory so it cannot replace a full suite result.

```bash
CHECKPOINT_DIR="$RJ_HOME/checkpoints/$RUN_NAME"
python eval_parallel_roll_jepa.py \
  --config "$CHECKPOINT_DIR/config_roll_jepa.yaml" \
  --checkpoint "$CHECKPOINT_DIR/checkpoint_epoch_44.pt" \
  --task_suite libero_goal --max_tasks 1 --num_trials 1 \
  --num_workers 1 --seed 8 --no_video \
  --output_dir "$RJ_HOME/log/smoke/$RUN_NAME/libero_goal"
```

</details>

## LIBERO results

Each suite contains ten tasks with 50 trials each. Bold marks the highest overall score among the reported checkpoints for each setting. These runs use the original release settings. The paper reports a separate LIBERO-Plus ablation.

| Backbone / objective | Epoch | Goal | Spatial | Object | Long | Overall | Wins / 2,000 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Unfreeze at 20 | 36 | 95.80% | 97.60% | 96.80% | 90.00% | 95.05% | 1,901 |
| Unfreeze at 20 | 40 | 96.00% | 97.80% | 97.80% | 89.20% | 95.20% | 1,904 |
| Unfreeze at 20 | 44 | 96.00% | 97.40% | 99.00% | 90.40% | **95.70%** | 1,914 |
| Unfreeze at 30 | 36 | 95.40% | 97.20% | 98.20% | 89.80% | 95.15% | 1,903 |
| Unfreeze at 30 | 40 | 96.60% | 98.20% | 98.00% | 88.00% | 95.20% | 1,904 |
| Unfreeze at 30 | 44 | 97.60% | 98.60% | 98.60% | 92.00% | **96.70%** | 1,934 |
| Always frozen | 36 | 92.00% | 94.20% | 98.20% | 86.40% | 92.70% | 1,854 |
| Always frozen | 40 | 95.00% | 96.20% | 97.40% | 85.40% | **93.50%** | 1,870 |
| Always frozen | 44 | 94.00% | 95.20% | 96.40% | 86.20% | 92.95% | 1,859 |
| No future prediction | 36 | 97.20% | 96.20% | 98.40% | 82.00% | 93.45% | 1,869 |
| No future prediction | 40 | 96.40% | 95.40% | 98.80% | 84.60% | 93.80% | 1,876 |
| No future prediction | 44 | 98.00% | 96.20% | 98.00% | 89.40% | **95.40%** | 1,908 |

### Training schedules

The three ResNet-18 schedules use training seed 8. The adapter, action head and predictor train from the first epoch. The schedule controls when the pretrained backbone starts receiving updates.

| Configuration | Backbone updates | Peak vision learning rate |
| --- | --- | ---: |
| [Unfreeze at 20](../../configs/libero_unfreeze20_lr5e-5_roll_jepa.yaml) | From epoch 20 | 5e-5 |
| [Unfreeze at 30](../../configs/libero_unfreeze30_roll_jepa.yaml) | From epoch 30 | 1e-4 |
| [Always frozen](../../configs/libero_frozen_roll_jepa.yaml) | Frozen for all 45 epochs | 1e-4 |

The base run uses the second schedule. It exceeds the best frozen checkpoint by 3.20 percentage points. The first two schedules change both the unfreezing epoch and the peak learning rate. To fine-tune from the first update in a separate run, set `model.vision_encoder.unfreeze_epoch` to `1`.

## LIBERO-Plus

During training, we sample image augmentations independently for the current and future observations. We evaluate the **same augmented checkpoint** on LIBERO and LIBERO-Plus without fine-tuning.

| Evaluation | Successful trials | Success |
| --- | ---: | ---: |
| LIBERO | 1,946 / 2,000 | **97.3%** |
| LIBERO-Plus | 8,635 / 10,030 | **86.1%** |

The second score pools all 10,030 perturbation instances. The commands above reproduce the **base** setup. The augmented recipe and LIBERO-Plus evaluator are outside this release.

## Representation analysis

In a separate ViT study, adding future prediction reduced the effective rank of the feature covariance from 234.28 to 49.85. At evaluation, we reconstructed a 384-dimensional token from its leading 32 principal components and kept the action head unchanged. We evaluated both policies on the same 120 closed-loop trials without retraining.

| Policy | Full token | Leading 32 PCs |
| --- | ---: | ---: |
| Without future prediction | 103/120 | 73/120 |
| Roll-JEPA | 108/120 | **113/120** |

This diagnostic uses a different backbone and trial set from the 2,000-trial ResNet-18 evaluation.

## Code guide

[Architecture diagram](../../assets/roll-jepa/Roll-JEPA-Architecture.pdf) · [Detailed results](../../assets/roll-jepa/Roll-JEPA-Results-v2.pdf)


| Component | Base configuration |
| --- | --- |
| [Visual encoder](../../models/vision_encoder.py) | ImageNet-pretrained ResNet-18, three adapter layers in the public YAML, one query, 384 features |
| [Policy](../../models/policy.py) | Separate action and predictor MLPs, each with three 1,024-unit hidden layers |
| [Losses](../../models/losses.py) | Masked L1 on both action chunks and MSE on the final valid future token |
| [Dataset](../../dataloader/libero_dataset.py) | Pre-action 224 × 224 wrist RGB, pose and task index |
| Dropout | 0.08 for the action head and 0 for the adapter and predictor |
| [Optimization](../../train_roll_jepa.py) | AdamW, batch 192, 45 epochs, 1,000 warmup steps, peak 1e-4, cosine decay to 4e-5 |
| Precision | FP32 parameters and optimizer state with BF16 autocast where supported |
| [Single-process evaluation](../../eval_roll_jepa.py) | Predict 16 actions, execute 9, then replan |
| [Parallel evaluation](../../eval_parallel_roll_jepa.py) | Distribute trials and aggregate per-task and per-suite results |

## Temporally factorized latent prediction

Let $h=nk$. For each of the $n$ updates, the shared predictor receives a block $B_i$ of $k$ consecutive expert actions. Only the last predicted token is compared with the encoded future observation.

$$
u_0=z_t, \quad B_i=(a_{t+ik},\ldots,a_{t+(i+1)k-1}), \quad u_{i+1}=P_\psi(u_i,B_i), \quad i=0,\ldots,n-1.
$$

The action head receives each observed token, its associated pose and the task embedding.

$$
\mathcal{L}=\mathcal{L}_{\mathrm{act}}(t)+\mathcal{L}_{\mathrm{act}}(t+h)+\operatorname{MSE}(u_n,z_{t+h}).
$$

For the base run, the training objective adds masked L1 action losses at the current and future observations to an MSE loss on the final valid predicted token. Backpropagation through time carries the gradients through every rollout step. Both encoder branches receive prediction gradients when trainable. The action head predicts directly from the current inputs at inference.

The rollout reuses one predictor over four blocks of four expert actions. When changing the horizon, keep `common.action_chunk_size` equal to the product of `model.future_feature_bptt.steps` and `model.future_feature_bptt.action_chunk_size`. The number of actions executed before replanning is set independently by `inference.action_execution_horizon`.

[Back to Roll-JEPA](../../README.md)
