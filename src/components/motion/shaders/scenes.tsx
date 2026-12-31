import { useEffect, useRef } from "react";
import { createGpuUniformsMap, rootPassthrough, shaderRendererGPU } from "shaders/core";
import FilmGrain from "shaders/core/FilmGrain";
import FlowingGradient from "shaders/core/FlowingGradient";
import Liquify from "shaders/core/Liquify";

/*
 * The GPU scenes, driven directly through `shaders/core` instead of `shaders/react`. Registering
 * every node before `initialize()` compiles each scene once (avoiding the React wrapper's reset
 * recompose and telemetry polling), lets us cap HiDPI resolution and idle icon frame rates, and
 * lets hover updates patch a single uniform without re-reconciling a component tree.
 */

export type Scene =
  | "hero"
  | "button"
  | "atelier"
  | "icon-play"
  | "icon-tools"
  | "icon-unity"
  | "icon-agents"
  | "icon-contact";

const tokens = {
  ground: "--color-ground",
  deep: "--color-deep",
  mid: "--color-shader-mid",
  bright: "--color-shader-bright",
  buttonDark: "--color-shader-button-dark",
  button: "--color-accent",
  buttonLight: "--color-shader-button-light",
  buttonFold: "--color-shader-button-fold",
  atelierRed: "--color-atelier-red",
  atelierViolet: "--color-atelier-violet",
  atelierDeep: "--color-atelier-deep",
};
type Inks = Record<keyof typeof tokens, string>;

let cachedInks: Inks | null = null;

function readInks(): Inks {
  if (cachedInks) return cachedInks;
  const style = getComputedStyle(document.documentElement);
  cachedInks = Object.fromEntries(
    Object.entries(tokens).map(([name, token]) => [name, style.getPropertyValue(token).trim()]),
  ) as Inks;
  return cachedInks;
}

type IconScene = Exclude<Scene, "hero" | "button" | "atelier">;
type Mix = [keyof Inks, keyof Inks, keyof Inks, keyof Inks, number];

/** Each icon drop mixes the palette in its own order, with its own seed. */
const iconMix: Record<IconScene, Mix> = {
  "icon-play": ["bright", "mid", "deep", "buttonLight", 11],
  "icon-tools": ["deep", "mid", "bright", "ground", 23],
  "icon-unity": ["mid", "bright", "deep", "buttonLight", 37],
  "icon-agents": ["bright", "deep", "mid", "ground", 44],
  "icon-contact": ["mid", "deep", "bright", "mid", 51],
};

interface SceneSpec {
  gradient: {
    colorA: string;
    colorB: string;
    colorC: string;
    colorD: string;
    distortion: number;
    seed: number;
    restSpeed: number;
    hoverSpeed: number;
  };
  liquify: {
    intensity: number;
    stiffness: number;
    damping: number;
    radius: number;
    edges: string;
  };
  grain?: {
    strength: number;
    animated: boolean;
  };
  /** Small, slow-drifting icon drops run at 30 fps at rest and lift to 60 fps on hover. */
  idleFps: number | null;
}

function sceneSpec(scene: Scene, ink: Inks): SceneSpec {
  switch (scene) {
    case "hero":
      // A slow flow of the palette that the pointer drags like a liquid: soft and slow to settle,
      // so the mass follows the pointer and keeps moving after it.
      return {
        gradient: {
          colorA: ink.ground,
          colorB: ink.deep,
          colorC: ink.bright,
          colorD: ink.mid,
          distortion: 0.8,
          seed: 7,
          restSpeed: 0.3,
          hoverSpeed: 0.6,
        },
        liquify: { intensity: 30, stiffness: 2, damping: 1.5, radius: 1.2, edges: "mirror" },
        grain: { strength: 0.12, animated: true },
        idleFps: null,
      };
    case "button":
      return {
        gradient: {
          colorA: ink.buttonDark,
          colorB: ink.button,
          colorC: ink.buttonLight,
          colorD: ink.buttonFold,
          distortion: 0.9,
          seed: 3,
          restSpeed: 0.35,
          hoverSpeed: 0.9,
        },
        liquify: { intensity: 14, stiffness: 2, damping: 1.5, radius: 1.4, edges: "mirror" },
        idleFps: null,
      };
    case "atelier":
      // Atelier's own signature, red melting into violet, under the grain its brand always
      // carries; violet leads, as in its gradient, and the pointer stirs it like the home hero.
      return {
        gradient: {
          colorA: ink.atelierDeep,
          colorB: ink.atelierViolet,
          colorC: ink.atelierRed,
          colorD: ink.atelierViolet,
          distortion: 0.6,
          seed: 19,
          restSpeed: 0.25,
          hoverSpeed: 0.55,
        },
        liquify: { intensity: 26, stiffness: 2, damping: 1.5, radius: 1.3, edges: "mirror" },
        grain: { strength: 0.2, animated: true },
        idleFps: null,
      };
    default: {
      const [a, b, c, d, seed] = iconMix[scene];
      return {
        gradient: {
          colorA: ink[a],
          colorB: ink[b],
          colorC: ink[c],
          colorD: ink[d],
          distortion: 1,
          seed,
          restSpeed: 0.3,
          hoverSpeed: 1.1,
        },
        liquify: { intensity: 10, stiffness: 2, damping: 1.5, radius: 1.5, edges: "mirror" },
        idleFps: 30,
      };
    }
  }
}

export interface SceneProps {
  scene: Scene;
  hover: boolean;
  /** Whether the layer is currently inside the viewport; off-screen pre-warmed canvases pause. */
  playing: boolean;
  className?: string;
  onReady: () => void;
  onSettled: () => void;
  onUnavailable: () => void;
}

const ROOT_ID = "root";
const GRADIENT_ID = "gradient";
const LIQUIFY_ID = "liquify";
const GRAIN_ID = "grain";

type BridgeDefinition = Parameters<typeof createGpuUniformsMap>[0];

// shaders/core types createGpuUniformsMap against PropConfig<unknown>, which rejects
// shader definitions whose prop transforms narrow the value type; remove once shaders widens it.
function buildUniforms(definition: unknown, props: Record<string, unknown>, instanceId: string) {
  return createGpuUniformsMap(definition as BridgeDefinition, props, instanceId);
}

export default function ShaderScene({
  scene,
  hover,
  playing,
  className,
  onReady,
  onSettled,
  onUnavailable,
}: SceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReturnType<typeof shaderRendererGPU> | null>(null);
  const specRef = useRef<SceneSpec | null>(null);
  const hoverRef = useRef(hover);
  const playingRef = useRef(playing);
  const onReadyRef = useRef(onReady);
  const onSettledRef = useRef(onSettled);
  const onUnavailableRef = useRef(onUnavailable);

  hoverRef.current = hover;
  playingRef.current = playing;
  onReadyRef.current = onReady;
  onSettledRef.current = onSettled;
  onUnavailableRef.current = onUnavailable;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      onSettledRef.current();
      return;
    }

    const spec = sceneSpec(scene, readInks());
    specRef.current = spec;
    const renderer = shaderRendererGPU();
    rendererRef.current = renderer;

    let disposed = false;
    let settled = false;
    const settle = () => {
      if (settled) return;
      settled = true;
      onSettledRef.current();
    };

    renderer.setOnReady(() => {
      if (!disposed) onReadyRef.current();
    });
    renderer.setOnUnavailable(() => {
      settle();
      if (!disposed) onUnavailableRef.current();
    });
    renderer.setFrameRateCap(hoverRef.current ? null : spec.idleFps);

    // Queue the full graph before initialize() so shaders/core composes and compiles it once.
    renderer.registerNode(ROOT_ID, rootPassthrough.fragment, null, null, {}, rootPassthrough);
    renderer.registerNode(
      GRADIENT_ID,
      FlowingGradient.fragment,
      ROOT_ID,
      { blendMode: "normal", opacity: 1, visible: true, renderOrder: 0 },
      buildUniforms(
        FlowingGradient,
        {
          colorA: spec.gradient.colorA,
          colorB: spec.gradient.colorB,
          colorC: spec.gradient.colorC,
          colorD: spec.gradient.colorD,
          colorSpace: "oklch",
          speed: hoverRef.current ? spec.gradient.hoverSpeed : spec.gradient.restSpeed,
          distortion: spec.gradient.distortion,
          seed: spec.gradient.seed,
        },
        GRADIENT_ID,
      ),
      FlowingGradient,
    );
    renderer.registerNode(
      LIQUIFY_ID,
      Liquify.fragment,
      ROOT_ID,
      { blendMode: "normal", opacity: 1, visible: true, renderOrder: 1 },
      buildUniforms(Liquify, spec.liquify, LIQUIFY_ID),
      Liquify,
    );
    if (spec.grain) {
      renderer.registerNode(
        GRAIN_ID,
        FilmGrain.fragment,
        ROOT_ID,
        { blendMode: "normal", opacity: 1, visible: true, renderOrder: 2 },
        buildUniforms(
          FilmGrain,
          { strength: spec.grain.strength, bias: 2, animated: spec.grain.animated },
          GRAIN_ID,
        ),
        FilmGrain,
      );
    }

    void (async () => {
      try {
        await renderer.initialize({
          canvas,
          colorSpace: "srgb",
          observeElement: true,
        });
        if (disposed || renderer.getFailureReason()) return;
        // Soft liquid gradients and film grain stay crisp at 1x CSS pixels; capping HiDPI backing
        // buffers cuts fragment fill work by up to 75% on high-density displays.
        if (canvas.clientWidth > 0) {
          const ratio = canvas.width / canvas.clientWidth;
          if (ratio > 1.05) renderer.setResolutionScale(1 / ratio);
        }
        if (!playingRef.current) renderer.stopAnimation();
      } catch {
        if (!disposed) onUnavailableRef.current();
      } finally {
        settle();
      }
    })();

    return () => {
      disposed = true;
      settle();
      renderer.setOnReady(null);
      renderer.setOnUnavailable(null);
      renderer.cleanup();
      if (rendererRef.current === renderer) rendererRef.current = null;
    };
  }, [scene]);

  useEffect(() => {
    const renderer = rendererRef.current;
    const spec = specRef.current;
    if (!renderer || !spec) return;
    renderer.updateUniformValue(
      GRADIENT_ID,
      "speed",
      hover ? spec.gradient.hoverSpeed : spec.gradient.restSpeed,
    );
    renderer.setFrameRateCap(hover ? null : spec.idleFps);
  }, [hover]);

  useEffect(() => {
    const renderer = rendererRef.current;
    if (!renderer || !renderer.isInitialized()) return;
    if (playing) renderer.startAnimation();
    else renderer.stopAnimation();
  }, [playing]);

  return <canvas ref={canvasRef} data-renderer="shaders" className={className} />;
}
