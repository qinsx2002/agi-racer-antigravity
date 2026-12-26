/**
 * AGI Racer entry point:
 * initializes WebGL 2, optional WASM vertex packer, audio, forest stage,
 * cockpit stage, simulation controller, keyboard/pointer controls, and RAF loop.
 */
import { isPerfBuild } from './core/embeddedAssets.js';
import {
  initWebGL,
  isContextLost,
  REQUIRED_TEXTURES,
  preloadArtTextures,
  gl as a,
  canvas as Qe,
  createTexture as be,
  deleteTexture as mn,
  createCheckedFramebuffer as an,
  bindFramebuffer as Xe,
  resetViewportCache as vs,
  loadArtTexture as _s,
} from './core/webgl.js';
import { wasmBridge } from './core/wasmBridge.js';
import { stageSystem as ge, bindForestStageToAudio } from './audio/stageAudio.js';
import { createForestStage } from './world/forestStage.js';
import { createCockpitStage } from './cockpit/cockpitStage.js';
import { createRaceController } from './simulation/raceController.js';

let stopped = false;

function handleFatalError(err) {
  stopped = true;
  if (err) {
    console.error('[AGI Racer] Fatal error:', err);
  }
  const boot = document.getElementById('boot');
  if (boot) {
    boot.hidden = false;
    boot.textContent =
      'AGI Racer stopped. Reload to try again. Use a desktop browser with WebGL 2 and hardware acceleration enabled.';
  }
}

function setBootProgress(percent, phase) {
  const bar = document.getElementById('bar');
  const label = document.getElementById('phase');
  if (bar) bar.value = percent;
  if (label) label.textContent = phase;
}

async function boot() {
  const perfMode = isPerfBuild();
  setBootProgress(5, 'Loading');

  const canvasEl = document.getElementById('c');
  initWebGL(canvasEl);

  // In perf mode, kick off off-main-thread createImageBitmap decode for all 6 textures
  // in parallel with WASM instantiation and Web Audio decoding at T=0.
  if (perfMode) {
    preloadArtTextures(REQUIRED_TEXTURES);
    ge.prepareAudio();
  }

  // Initialize optional WASM vertex packer (falls back seamlessly to bit-exact JS packer)
  await wasmBridge.init();

  setBootProgress(20, 'Graphics');
  if (!perfMode) {
    ge.prepareAudio();
  }

  setBootProgress(35, 'Textures');
  const stock = await _s('stage-stock');

  setBootProgress(50, 'Forest');
  const forestStage = await createForestStage(stock);
  bindForestStageToAudio(forestStage);

  setBootProgress(80, 'Cockpit');
  const cockpitStage = await createCockpitStage(forestStage, stock);

  setBootProgress(95, 'Starting');
  const raceController = createRaceController(forestStage, cockpitStage.onAir);

  let exteriorTarget = null;
  let lastTimestamp = null;
  let frameDelta = 0;

  // Perf mode: DPR cap (max 1.5x to prevent 4K/3x fillrate collapse) + optional Auto-DRS (F4) & HUD (F3)
  let renderScale = 1.0;
  let autoDrs = false;
  let hudEl = null;
  let hudVisible = false;
  let emaFrameMs = 16.67;
  let hudFrames = 0;
  let hudLastAt = performance.now();
  let drsCooldown = 0;

  if (perfMode) {
    hudEl = document.createElement('div');
    hudEl.id = 'perf-hud';
    hudEl.style.cssText =
      'position:fixed;top:10px;right:10px;z-index:9;padding:5px 9px;border-radius:6px;' +
      'background:rgba(10,16,18,.72);color:#d7f5e8;font:600 11px/1.35 ui-monospace,SFMono-Regular,monospace;' +
      'letter-spacing:.03em;pointer-events:none;border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(4px);display:none';
    document.body.append(hudEl);
  }

  function targetDimensions() {
    const dpr = perfMode ? Math.min(devicePixelRatio || 1, 1.5) * renderScale : devicePixelRatio;
    return [
      Math.max(1, Math.round(Qe.clientWidth * dpr)),
      Math.max(1, Math.round(Qe.clientHeight * dpr)),
    ];
  }

  const pressedKeys = new Set();
  const isDown = (...codes) => codes.some((code) => pressedKeys.has(code));
  const DRIVE_KEYS = new Set([
    'KeyW',
    'KeyS',
    'KeyA',
    'KeyD',
    'ArrowUp',
    'ArrowDown',
    'ArrowLeft',
    'ArrowRight',
    'ShiftLeft',
    'ShiftRight',
    'Space',
  ]);

  function sampleDriveInput() {
    if (!pressedKeys.size) {
      return null;
    }
    return {
      gas: isDown('KeyW', 'ArrowUp'),
      brake: isDown('KeyS', 'ArrowDown'),
      turn: +isDown('KeyD', 'ArrowRight') - isDown('KeyA', 'ArrowLeft'),
      drift: isDown('Space'),
      boost: isDown('ShiftLeft', 'ShiftRight'),
    };
  }

  function renderFrame(dt, snap = false) {
    const [width, height] = targetDimensions();

    if (!exteriorTarget || exteriorTarget.w !== width || exteriorTarget.h !== height) {
      if (exteriorTarget) {
        Xe(null);
        a.deleteFramebuffer(exteriorTarget.f);
        mn(exteriorTarget.colors[0]);
        mn(exteriorTarget.depth);
      }
      Qe.width = width;
      Qe.height = height;
      if (a.drawingBufferWidth !== width || a.drawingBufferHeight !== height) {
        throw Error('Native display dimensions unavailable');
      }
      vs();
      exteriorTarget = an(
        [be(width, height, 'rgba8')],
        be(width, height, 'd24', { filter: 'nearest' }),
        'Stage exterior',
      );
      snap = true;
    }

    const frame = {
      ...raceController.frame(),
      dt,
      w: width,
      h: height,
      snap,
    };

    forestStage.draw(frame, exteriorTarget);
    cockpitStage.draw(frame, exteriorTarget.colors[0]);
    ge.stage.mix();

    if (frame.snap) {
      const err = a.getError();
      if (err !== a.NO_ERROR) {
        throw Error(`Stage draw failed (WebGL ${err})`);
      }
    }
  }

  function restartStage() {
    pressedKeys.clear();
    lastTimestamp = null;
    frameDelta = 0;
    raceController.restart();
    return renderFrame(0, true);
  }

  function advanceTo(timestamp) {
    if (lastTimestamp === null || ge.phase === 'paused') {
      lastTimestamp = timestamp;
      return;
    }
    if (timestamp <= lastTimestamp) {
      return;
    }
    const step = Math.min((timestamp - lastTimestamp) * 0.001, 0.25 - frameDelta);
    lastTimestamp = timestamp;
    if (step > 0) {
      raceController.advance(step, sampleDriveInput());
      frameDelta += step;
    }
  }

  function tick(timestamp) {
    if (isContextLost() || stopped) {
      return;
    }
    try {
      if (ge.phase !== 'paused') {
        advanceTo(timestamp);
        const fStart = perfMode ? performance.now() : 0;
        renderFrame(frameDelta);
        frameDelta = 0;
        if (perfMode) {
          const now = performance.now();
          hudFrames++;
          const dtWall = now - hudLastAt;
          if (dtWall >= 500) {
            const fps = (hudFrames * 1000) / dtWall;
            const avgMs = dtWall / hudFrames;
            emaFrameMs = emaFrameMs * 0.6 + avgMs * 0.4;
            if (autoDrs && drsCooldown <= 0) {
              if (emaFrameMs > 20 && renderScale > 0.65) {
                renderScale = Math.max(0.65, +(renderScale - 0.1).toFixed(2));
                drsCooldown = 3;
              } else if (emaFrameMs < 13 && renderScale < 1.0) {
                renderScale = Math.min(1.0, +(renderScale + 0.05).toFixed(2));
                drsCooldown = 4;
              }
            } else if (drsCooldown > 0) {
              drsCooldown--;
            }
            if (hudVisible && hudEl) {
              const cpuMs = (now - fStart).toFixed(1);
              hudEl.textContent =
                `PERF ${fps.toFixed(1)} FPS | ${avgMs.toFixed(1)}ms (CPU ${cpuMs}ms) | ` +
                `${exteriorTarget.w}x${exteriorTarget.h} (${Math.round(renderScale * 100)}%) | DRS:${autoDrs ? 'ON' : 'OFF'} [F3/F4]`;
            }
            hudFrames = 0;
            hudLastAt = now;
          }
        }
      } else {
        const [tw, th] = targetDimensions();
        if (exteriorTarget.w !== tw || exteriorTarget.h !== th) {
          renderFrame(0, true);
        }
      }
      requestAnimationFrame(tick);
    } catch (err) {
      handleFatalError(err);
    }
  }

  window.addEventListener('keydown', (e) => {
    if (perfMode && e.code === 'F3') {
      e.preventDefault();
      hudVisible = !hudVisible;
      if (hudEl) hudEl.style.display = hudVisible ? 'block' : 'none';
      return;
    }
    if (perfMode && e.code === 'F4') {
      e.preventDefault();
      autoDrs = !autoDrs;
      if (!autoDrs) renderScale = 1.0;
      return;
    }
    if (
      e.ctrlKey ||
      e.altKey ||
      e.metaKey ||
      (!DRIVE_KEYS.has(e.code) && !['KeyP', 'Escape', 'Enter', 'KeyM', 'KeyR'].includes(e.code))
    ) {
      return;
    }
    e.preventDefault();
    if (e.repeat) return;

    advanceTo(e.timeStamp);
    ge.stage.wake(e.code === 'KeyM');

    if (DRIVE_KEYS.has(e.code)) {
      pressedKeys.add(e.code);
      if (ge.phase === 'paused') {
        ge.pause();
      }
    } else if (e.code === 'KeyP' || e.code === 'Escape') {
      ge.pause();
    } else if (e.code === 'Enter') {
      pressedKeys.clear();
      raceController.handBack();
      if (ge.phase === 'paused') {
        ge.pause();
      }
    } else if (e.code === 'KeyR') {
      restartStage();
      lastTimestamp = e.timeStamp;
    }
  });

  window.addEventListener('keyup', (e) => {
    if (pressedKeys.has(e.code)) {
      advanceTo(e.timeStamp);
      pressedKeys.delete(e.code);
    }
  });

  window.addEventListener('blur', (e) => {
    advanceTo(e.timeStamp);
    pressedKeys.clear();
    if (ge.phase === 'race') {
      ge.pause();
    }
  });

  Qe.addEventListener('pointerdown', () => ge.stage.wake());

  restartStage();
  document.getElementById('boot').hidden = true;
  requestAnimationFrame(tick);
}

boot().catch(handleFatalError);
