import * as THREE from 'three';
import { AudioEngine } from './game/audio.js';
import { GameController } from './game/gameController.js';
import { SceneManager } from './scene/sceneManager.js';
import { Hud } from './ui/hud.js';

function boot() {
  let scene;
  try {
    scene = new SceneManager(document.getElementById('scene'));
  } catch (error) {
    console.error(error);
    const p = document.createElement('p');
    p.className = 'fatal';
    p.textContent = 'WebGL tidak tersedia. Aktifkan akselerasi hardware di browser, lalu muat ulang.';
    document.body.append(p);
    return;
  }
  const audio = new AudioEngine();
  const game = new GameController(scene, audio, (on) => new Hud(document.getElementById('ui'), on));
  const timer = new THREE.Timer();
  scene.renderer.setAnimationLoop((now) => {
    timer.update(now);
    game.update(Math.min(timer.getDelta(), 0.05));
  });

  if (import.meta.env.DEV) window.__pk = { game, scene, audio }; // untuk debug, tidak ikut build
  import.meta.hot?.dispose(() => { scene.renderer.setAnimationLoop(null); audio.dispose(); scene.dispose(); });
  import.meta.hot?.accept(() => location.reload());
}

boot();
