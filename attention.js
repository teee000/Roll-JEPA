// Task IDs and original sample steps from the 50 RoboTwin PDF panels.
const attentionTasks = [
  {
    "id": "adjust_bottle",
    "name": "Adjust bottle",
    "steps": [
      0,
      32,
      48,
      64,
      96
    ]
  },
  {
    "id": "beat_block_hammer",
    "name": "Hit block with hammer",
    "steps": [
      0,
      32,
      48,
      64,
      96
    ]
  },
  {
    "id": "blocks_ranking_rgb",
    "name": "Rank blocks by color",
    "steps": [
      0,
      96,
      208,
      320,
      416
    ]
  },
  {
    "id": "blocks_ranking_size",
    "name": "Rank blocks by size",
    "steps": [
      0,
      96,
      208,
      320,
      416
    ]
  },
  {
    "id": "click_alarmclock",
    "name": "Press alarm clock",
    "steps": [
      0,
      16,
      32,
      48
    ]
  },
  {
    "id": "click_bell",
    "name": "Ring bell",
    "steps": [
      0,
      16,
      32,
      48
    ]
  },
  {
    "id": "dump_bin_bigbin",
    "name": "Empty bin into larger bin",
    "steps": [
      0,
      64,
      128,
      192,
      256
    ]
  },
  {
    "id": "grab_roller",
    "name": "Grab roller",
    "steps": [
      0,
      16,
      32,
      64,
      80
    ]
  },
  {
    "id": "handover_block",
    "name": "Hand over block",
    "steps": [
      0,
      160,
      320,
      480,
      640
    ]
  },
  {
    "id": "handover_mic",
    "name": "Hand over microphone",
    "steps": [
      0,
      48,
      96,
      144,
      192
    ]
  },
  {
    "id": "hanging_mug",
    "name": "Hang mug",
    "steps": [
      0,
      160,
      320,
      480,
      640
    ]
  },
  {
    "id": "lift_pot",
    "name": "Lift pot",
    "steps": [
      0,
      16,
      32,
      64,
      80
    ]
  },
  {
    "id": "move_can_pot",
    "name": "Move can to pot",
    "steps": [
      0,
      32,
      64,
      96,
      128
    ]
  },
  {
    "id": "move_pillbottle_pad",
    "name": "Move pill bottle to pad",
    "steps": [
      0,
      32,
      64,
      80,
      112
    ]
  },
  {
    "id": "move_playingcard_away",
    "name": "Move playing card away",
    "steps": [
      0,
      32,
      48,
      64,
      96
    ]
  },
  {
    "id": "move_stapler_pad",
    "name": "Move stapler to pad",
    "steps": [
      0,
      32,
      64,
      96,
      128
    ]
  },
  {
    "id": "open_laptop",
    "name": "Open laptop",
    "steps": [
      0,
      16,
      32,
      64,
      80
    ]
  },
  {
    "id": "open_microwave",
    "name": "Open microwave",
    "steps": [
      0,
      128,
      256,
      368,
      496
    ]
  },
  {
    "id": "pick_diverse_bottles",
    "name": "Pick up different bottles",
    "steps": [
      0,
      80,
      160,
      256,
      336
    ]
  },
  {
    "id": "pick_dual_bottles",
    "name": "Pick up two bottles",
    "steps": [
      0,
      16,
      32,
      64,
      80
    ]
  },
  {
    "id": "place_a2b_left",
    "name": "Move from A to B (left)",
    "steps": [
      0,
      32,
      64,
      96,
      128
    ]
  },
  {
    "id": "place_a2b_right",
    "name": "Move from A to B (right)",
    "steps": [
      0,
      80,
      160,
      256,
      336
    ]
  },
  {
    "id": "place_bread_basket",
    "name": "Place bread in basket",
    "steps": [
      0,
      64,
      128,
      208,
      272
    ]
  },
  {
    "id": "place_bread_skillet",
    "name": "Place bread in skillet",
    "steps": [
      0,
      32,
      64,
      80,
      112
    ]
  },
  {
    "id": "place_burger_fries",
    "name": "Place burger and fries",
    "steps": [
      0,
      48,
      96,
      160,
      208
    ]
  },
  {
    "id": "place_can_basket",
    "name": "Place can in basket",
    "steps": [
      0,
      144,
      288,
      448,
      592
    ]
  },
  {
    "id": "place_cans_plasticbox",
    "name": "Place cans in plastic box",
    "steps": [
      0,
      48,
      96,
      160,
      208
    ]
  },
  {
    "id": "place_container_plate",
    "name": "Place container on plate",
    "steps": [
      0,
      32,
      64,
      80,
      112
    ]
  },
  {
    "id": "place_dual_shoes",
    "name": "Place two shoes",
    "steps": [
      0,
      48,
      96,
      160,
      208
    ]
  },
  {
    "id": "place_empty_cup",
    "name": "Place empty cup",
    "steps": [
      0,
      32,
      64,
      96,
      128
    ]
  },
  {
    "id": "place_fan",
    "name": "Place fan",
    "steps": [
      0,
      32,
      64,
      96,
      128
    ]
  },
  {
    "id": "place_mouse_pad",
    "name": "Place mouse on pad",
    "steps": [
      0,
      32,
      64,
      112,
      144
    ]
  },
  {
    "id": "place_object_basket",
    "name": "Place object in basket",
    "steps": [
      0,
      48,
      96,
      160,
      208
    ]
  },
  {
    "id": "place_object_scale",
    "name": "Place object on scale",
    "steps": [
      0,
      80,
      160,
      256,
      336
    ]
  },
  {
    "id": "place_object_stand",
    "name": "Place object on stand",
    "steps": [
      0,
      32,
      64,
      80,
      112
    ]
  },
  {
    "id": "place_phone_stand",
    "name": "Place phone on stand",
    "steps": [
      0,
      32,
      64,
      80,
      112
    ]
  },
  {
    "id": "place_shoe",
    "name": "Place shoe",
    "steps": [
      0,
      32,
      64,
      96,
      128
    ]
  },
  {
    "id": "press_stapler",
    "name": "Press stapler",
    "steps": [
      0,
      16,
      32,
      48,
      64
    ]
  },
  {
    "id": "put_bottles_dustbin",
    "name": "Put bottles in bin",
    "steps": [
      0,
      128,
      240,
      352,
      480
    ]
  },
  {
    "id": "put_object_cabinet",
    "name": "Put object in cabinet",
    "steps": [
      0,
      64,
      128,
      176,
      240
    ]
  },
  {
    "id": "rotate_qrcode",
    "name": "Rotate QR code",
    "steps": [
      0,
      32,
      64,
      112,
      144
    ]
  },
  {
    "id": "scan_object",
    "name": "Scan object",
    "steps": [
      0,
      32,
      80,
      128,
      160
    ]
  },
  {
    "id": "shake_bottle",
    "name": "Shake bottle",
    "steps": [
      0,
      16,
      32,
      48,
      64
    ]
  },
  {
    "id": "shake_bottle_horizontally",
    "name": "Shake bottle horizontally",
    "steps": [
      0,
      16,
      32,
      48,
      64
    ]
  },
  {
    "id": "stack_blocks_three",
    "name": "Stack three blocks",
    "steps": [
      0,
      96,
      192,
      304,
      400
    ]
  },
  {
    "id": "stack_blocks_two",
    "name": "Stack two blocks",
    "steps": [
      0,
      64,
      128,
      208,
      272
    ]
  },
  {
    "id": "stack_bowls_three",
    "name": "Stack three bowls",
    "steps": [
      0,
      240,
      480,
      704,
      944
    ]
  },
  {
    "id": "stack_bowls_two",
    "name": "Stack two bowls",
    "steps": [
      0,
      64,
      144,
      224,
      288
    ]
  },
  {
    "id": "stamp_seal",
    "name": "Use stamp",
    "steps": [
      0,
      32,
      64,
      80,
      112
    ]
  },
  {
    "id": "turn_switch",
    "name": "Flip switch",
    "steps": [
      0,
      16,
      32,
      48
    ]
  }
];
