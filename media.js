// Asset paths resolve from index.html. Chapter boundaries follow the 30 fps source.
const demoMedia = {
  dexjoco: {
    src: 'assets/demos/dexjoco.mp4', duration: '1:45', poster: 'assets/demos/dexjoco.jpg',
    title: 'DexJoCo',
    description: 'Compare a successful rollout (left) with a failure (right) for each task. Across all 300 trials, the 28M policy achieved 64.3% success.',
    chapters: [
      [0, 'Hammer the nail'],
      [365/30, 'Lift the basket'],
      [979/30, 'Water the plant'],
      [1421/30, 'Fold the glasses'],
      [2158/30, 'Squeeze the tongs'],
      [2655/30, 'Click the mouse']
    ]
  },
  metaworld: {
    src: 'assets/demos/metaworld.mp4', duration: '0:07', poster: 'assets/demos/metaworld.jpg',
    title: 'Meta-World MT50', description: 'Each panel shows a successful rollout. The 28M-parameter policy averages 91.7% success across all 50 tasks.'
  },
  plug: {src: 'assets/robot/plug.mp4', duration: '2:08', poster: 'assets/robot/plug.jpg', title:'Plug insertion'},
  block: {src: 'assets/robot/block.mp4', duration: '1:46', poster: 'assets/robot/block.jpg', title:'Block stacking'}
};
