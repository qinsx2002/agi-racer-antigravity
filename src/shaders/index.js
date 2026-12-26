/**
 * Central registry of all 39 GLSL shader sources and `#include <...>` snippets.
 * Every shader is imported directly from its standalone `.glsl` source file.
 */
import fullscreenVert from './common/fullscreen.vert.glsl?raw';
import includeMath from './includes/math.glsl?raw';
import includeBrdf from './includes/brdf.glsl?raw';
import includePrintCurve from './includes/printCurve.glsl?raw';
import includeHideSpecular from './includes/hideSpecular.glsl?raw';
import includeLensFocus from './includes/lensFocus.glsl?raw';
import meshVert from './common/mesh.vert.glsl?raw';
import gravelReliefFrag from './forest/gravelRelief.frag.glsl?raw';
import stageNapFrag from './cockpit/stageNap.frag.glsl?raw';
import contactAOFrag from './forest/contactAO.frag.glsl?raw';
import includeRallyGrain from './includes/rallyGrain.glsl?raw';
import foliageShading from './forest/foliageShading.glsl?raw';
import rallyTransfer from './common/rallyTransfer.glsl?raw';
import lensApertureFrag from './post/lensAperture.frag.glsl?raw';
import printFilm from './post/printFilm.glsl?raw';
import skyStratusFrag from './forest/skyStratus.frag.glsl?raw';
import forestSceneVert from './forest/scene.vert.glsl?raw';
import forestBranchDepthFrag from './forest/branchDepth.frag.glsl?raw';
import forestSurfaceCommonHead from './forest/surfaceCommonHead.glsl?raw';
import forestSurfaceCommonTail from './forest/surfaceCommonTail.glsl?raw';
import forestGroveHead from './forest/groveHead.glsl?raw';
import forestGroveTail from './forest/groveTail.glsl?raw';
import forestWaterFilmFrag from './forest/waterFilm.frag.glsl?raw';
import forestOvercastPrintFrag from './forest/overcastPrint.frag.glsl?raw';
import clothDeformVert from './cockpit/clothDeform.vert.glsl?raw';
import cageLightHead from './cockpit/cageLightHead.glsl?raw';
import cageLightBody from './cockpit/cageLightBody.glsl?raw';
import stageSurfaceReliefFrag from './cockpit/stageSurfaceRelief.frag.glsl?raw';
import hideLight from './cockpit/hideLight.glsl?raw';
import gripVisibility from './cockpit/gripVisibility.glsl?raw';
import cabinHead from './cockpit/cabinHead.glsl?raw';
import cabinDisplayAndBody from './cockpit/cabinDisplayAndBody.glsl?raw';
import cabinSeatSection from './cockpit/cabinSeatSection.glsl?raw';
import cabinSteeringRim from './cockpit/cabinSteeringRim.glsl?raw';
import cabinWheelUnwind from './cockpit/cabinWheelUnwind.glsl?raw';
import waterCapsVert from './rain/waterCaps.vert.glsl?raw';
import waterCapsFrag from './rain/waterCaps.frag.glsl?raw';
import laminateHead from './rain/laminateHead.glsl?raw';
import laminateBody from './rain/laminateBody.glsl?raw';

/** Indexed shader table matching the 39 entries of the original shader vault (0..38). */
export const SHADER_SOURCES = [
  fullscreenVert,          // 00: Fullscreen triangle VS
  includeMath,             // 01: #include <math>
  includeBrdf,             // 02: #include <brdf>
  includePrintCurve,       // 03: #include <printCurve>
  includeHideSpecular,     // 04: #include <hideSpecular>
  includeLensFocus,        // 05: #include <lensFocus>
  meshVert,                // 06: Base packed-vertex mesh VS
  gravelReliefFrag,        // 07: Forest gravel relief baker FS
  stageNapFrag,            // 08: Leather/hide nap relief baker FS
  contactAOFrag,           // 09: Screen-space contact AO FS
  includeRallyGrain,       // 10: #include <rallyGrain>
  foliageShading,          // 11: Forest foliage translucency snippet
  rallyTransfer,           // 12: Linear/display color transfer snippet
  lensApertureFrag,        // 13: Stage lens aperture CoC FS
  printFilm,               // 14: Film print grain & optical transfer block
  skyStratusFrag,          // 15: Sky stratus and folded ridges FS
  forestSceneVert,         // 16: Forest scene mesh VS
  forestBranchDepthFrag,   // 17: Forest branch shadow depth FS
  forestSurfaceCommonHead, // 18: Forest surface common head
  forestSurfaceCommonTail, // 19: Forest surface common tail
  forestGroveHead,         // 20: Forest grove and structures head
  forestGroveTail,         // 21: Forest grove and structures tail
  forestWaterFilmFrag,     // 22: Forest wet road water film FS
  forestOvercastPrintFrag, // 23: Forest overcast print composite FS
  clothDeformVert,         // 24: Driver sleeve cloth deformation VS patch
  cageLightHead,           // 25: Cage ambient light head
  cageLightBody,           // 26: Cage ambient light body
  stageSurfaceReliefFrag,  // 27: Stage surface relief baker FS
  hideLight,               // 28: Hide/leather lighting helper
  gripVisibility,          // 29: Steering wheel grip occlusion helper
  cabinHead,               // 30: Stage cabin FS head
  cabinDisplayAndBody,     // 31: Stage cabin display & body FS
  cabinSeatSection,        // 32: Stage cabin seat/sheen section
  cabinSteeringRim,        // 33: Stage cabin steering rim section
  cabinWheelUnwind,        // 34: Stage cabin wheel unwind & final FS
  waterCapsVert,           // 35: Instanced raindrop beads VS
  waterCapsFrag,           // 36: Instanced raindrop beads FS
  laminateHead,            // 37: Rain on laminated windshield head
  laminateBody,            // 38: Rain on laminated windshield & visor body
];

export function getShaderSource(index) {
  return SHADER_SOURCES[index] || '';
}

export const SHADER_INCLUDES = {
  math: includeMath,
  brdf: includeBrdf,
  printCurve: includePrintCurve,
  hideSpecular: includeHideSpecular,
  lensFocus: includeLensFocus,
  rallyGrain: includeRallyGrain,
};

export function preprocessShader(source, depth = 0) {
  if (depth > 8) {
    throw new Error('include depth');
  }
  return source.replace(/^[ \t]*#include <(\w+)>[ \t]*$/gm, (_match, name) => {
    if (!(name in SHADER_INCLUDES)) {
      throw new Error(`missing include ${name}`);
    }
    return preprocessShader(SHADER_INCLUDES[name], depth + 1);
  });
}

export const FULLSCREEN_VERTEX_SHADER = fullscreenVert;
export const BASE_MESH_VERTEX_SHADER = meshVert;
export const GRAVEL_RELIEF_FRAG = gravelReliefFrag;
export const STAGE_NAP_FRAG = stageNapFrag;
export const CONTACT_AO_FRAG = contactAOFrag;
export const FOLIAGE_SHADING_SNIPPET = foliageShading;
export const RALLY_TRANSFER_SNIPPET = rallyTransfer;
export const PRINT_FILM_SNIPPET = `\n${rallyTransfer}${printFilm}`;
