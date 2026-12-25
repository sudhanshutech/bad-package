// Bundles the game into public/
const fs = require('fs');
fs.rmSync('public', { recursive: true, force: true });
fs.cpSync('static', 'public', { recursive: true });
require('esbuild').buildSync({ entryPoints: ['src/game.js'], bundle: true, minify: true, format: 'iife', outfile: 'public/game.js' });
fs.mkdirSync('public/draco');
for (const f of ['draco_wasm_wrapper.js', 'draco_decoder.wasm', 'draco_decoder.js'])
  fs.copyFileSync('node_modules/three/examples/jsm/libs/draco/gltf/' + f, 'public/draco/' + f);
