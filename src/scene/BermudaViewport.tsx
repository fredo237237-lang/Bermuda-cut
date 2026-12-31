import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  ARMOR_THEMES,
  BERMUDA_LOCATIONS,
  LIGHTING_PRESETS,
  type ArmorThemeId,
  type AspectRatioId,
  type BermudaLocationId,
  type CameraPresetId,
  type CharacterModeId,
  type LightingPresetId,
  type PoseId,
  type QualityId,
} from "../data/bermuda";
import { createAccessoryManager } from "./accessories";
import { createBermudaWorld } from "./bermudaWorld";
import { createCharacterRig } from "./characterRig";
import {
  createCharacterPhotoTexture,
  createContactShadowTexture,
  createDefaultPortraitTexture,
  createSkyGradientTexture,
} from "./textures";
import {
  recordCanvasVideo,
  type RecordedVideoResult,
} from "./videoRecorder";

export interface BermudaViewportHandle {
  recordVideo: (options: {
    durationSec: number;
    aspectRatio: AspectRatioId;
    quality: QualityId;
    title: string;
    tagline: string;
    includeAudio: boolean;
    onProgress: (ratio: number) => void;
  }) => Promise<RecordedVideoResult>;
  resetCamera: () => void;
}

interface BermudaViewportProps {
  locationId: BermudaLocationId;
  activeAccessories: string[];
  lightingId: LightingPresetId;
  cameraPreset: CameraPresetId;
  pose: PoseId;
  armorThemeId: ArmorThemeId;
  characterMode: CharacterModeId;
  characterPhotoUrl: string | null;
  tagline: string;
  aspectRatio: AspectRatioId;
  isRecording: boolean;
}

const _camTarget = new THREE.Vector3(0, 1.55, 0);
const _desiredPos = new THREE.Vector3();

export const BermudaViewport = forwardRef<BermudaViewportHandle, BermudaViewportProps>(
  function BermudaViewport(props, ref) {
    const mountRef = useRef<HTMLDivElement | null>(null);
    const propsRef = useRef(props);
    propsRef.current = props;

    const [webglLost, setWebglLost] = useState(false);

    const engineRef = useRef<{
      canvas: HTMLCanvasElement;
      renderer: THREE.WebGLRenderer;
      scene: THREE.Scene;
      camera: THREE.PerspectiveCamera;
      controls: OrbitControls;
      setCameraPlayback: (active: boolean, durationSec: number) => void;
      resetCamera: () => void;
      applyPhoto: (url: string | null) => void;
      applyLocation: (id: BermudaLocationId) => void;
      applyLighting: (id: LightingPresetId) => void;
      applyArmor: (id: ArmorThemeId) => void;
      applyMode: (mode: CharacterModeId) => void;
      applyAccessories: (ids: string[], tag: string) => void;
    } | null>(null);

    useImperativeHandle(ref, () => ({
      async recordVideo(opts) {
        const eng = engineRef.current;
        if (!eng) throw new Error("Le moteur 3D n'est pas encore prêt.");
        eng.setCameraPlayback(true, opts.durationSec);
        try {
          const location =
            BERMUDA_LOCATIONS.find((l) => l.id === propsRef.current.locationId) ??
            BERMUDA_LOCATIONS[0];
          const res = await recordCanvasVideo({
            sourceCanvas: eng.canvas,
            durationSec: opts.durationSec,
            aspectRatio: opts.aspectRatio,
            quality: opts.quality,
            title: opts.title,
            tagline: opts.tagline,
            locationName: location.name,
            characterPhotoUrl: propsRef.current.characterPhotoUrl,
            includeAudio: opts.includeAudio,
            onProgress: opts.onProgress,
          });
          return res;
        } finally {
          eng.setCameraPlayback(false, opts.durationSec);
        }
      },
      resetCamera() {
        engineRef.current?.resetCamera();
      },
    }));

    // Mount WebGL scene once
    useEffect(() => {
      const container = mountRef.current;
      if (!container) return;

      const isSoftwareGl = (() => {
        try {
          const probe = document.createElement("canvas").getContext("webgl2");
          if (!probe) return true;
          const ext = probe.getExtension("WEBGL_debug_renderer_info");
          const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
          const gpu = String(probe.getParameter(param));
          probe.getExtension("WEBGL_lose_context")?.loseContext();
          return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
        } catch {
          return true;
        }
      })();

      const width = Math.max(320, container.clientWidth);
      const height = Math.max(240, container.clientHeight);

      const renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: "high-performance",
        preserveDrawingBuffer: true,
      });
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.08;
      renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      renderer.shadowMap.enabled = !isSoftwareGl;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      renderer.domElement.style.display = "block";
      container.appendChild(renderer.domElement);

      const onContextLost = (e: Event) => {
        e.preventDefault();
        setWebglLost(true);
      };
      const onContextRestored = () => {
        setWebglLost(false);
      };
      renderer.domElement.addEventListener("webglcontextlost", onContextLost);
      renderer.domElement.addEventListener("webglcontextrestored", onContextRestored);

      const maxAniso = renderer.capabilities.getMaxAnisotropy();

      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2("#5c3424", 0.019);

      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;
      pmrem.dispose();

      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 180);
      camera.position.set(0.8, 2.55, 6.9);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(_camTarget);
      controls.enableDamping = !isSoftwareGl;
      controls.dampingFactor = 0.06;
      controls.minDistance = 2.9;
      controls.maxDistance = 16;
      controls.maxPolarAngle = Math.PI * 0.49;
      controls.update();

      // Track user camera drag so scripted playback yields during manual preview
      let userDragging = false;
      controls.addEventListener("start", () => {
        userDragging = true;
      });
      controls.addEventListener("end", () => {
        userDragging = false;
      });

      // Balanced 3-point lighting rig
      const hemi = new THREE.HemisphereLight("#7aa0d4", "#3b2416", 1.0);
      scene.add(hemi);

      const keyLight = new THREE.DirectionalLight("#ffba75", 2.6);
      keyLight.position.set(9, 14, 9);
      keyLight.castShadow = !isSoftwareGl;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 2;
      keyLight.shadow.camera.far = 42;
      const d = 14;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight("#ff7a2f", 2.2);
      rimLight.position.set(-7, 6, -10);
      scene.add(rimLight);

      // Soft contact shadow directly under character pedestal
      const contactShadow = new THREE.Mesh(
        new THREE.PlaneGeometry(4.4, 4.4),
        new THREE.MeshBasicMaterial({
          map: createContactShadowTexture(),
          transparent: true,
          opacity: 0.55,
          depthWrite: false,
        })
      );
      contactShadow.rotation.x = -Math.PI / 2;
      contactShadow.position.y = 0.015;
      scene.add(contactShadow);

      // World + Character + Accessories
      const defaultPortrait = createDefaultPortraitTexture(maxAniso);
      let currentFaceTex: THREE.Texture = defaultPortrait;
      let currentCardTex: THREE.Texture = defaultPortrait;
      let currentSkyTex: THREE.CanvasTexture | null = null;

      const world = createBermudaWorld(maxAniso);
      scene.add(world.root);

      const initialTheme =
        ARMOR_THEMES.find((t) => t.id === propsRef.current.armorThemeId) ?? ARMOR_THEMES[0];
      const rig = createCharacterRig(initialTheme, defaultPortrait, defaultPortrait);
      scene.add(rig.root);

      const accessories = createAccessoryManager(rig, maxAniso);
      scene.add(accessories.scenePropsGroup);

      // Apply initial state
      const applyLocation = (id: BermudaLocationId) => {
        const loc = BERMUDA_LOCATIONS.find((l) => l.id === id) ?? BERMUDA_LOCATIONS[0];
        world.applyLocation(loc);
      };

      const applyLighting = (id: LightingPresetId) => {
        const l = LIGHTING_PRESETS.find((p) => p.id === id) ?? LIGHTING_PRESETS[0];
        if (currentSkyTex) currentSkyTex.dispose();
        currentSkyTex = createSkyGradientTexture(l.skyTop, l.skyBottom);
        scene.background = currentSkyTex;
        scene.fog = new THREE.FogExp2(l.fogColor, l.fogDensity);
        keyLight.color.set(l.keyColor);
        keyLight.intensity = l.keyIntensity;
        hemi.color.set(l.hemiSky);
        hemi.groundColor.set(l.hemiGround);
        hemi.intensity = l.hemiIntensity;
        rimLight.color.set(l.rimColor);
        rimLight.intensity = l.rimIntensity;
        renderer.toneMappingExposure = l.exposure;
        world.applyLighting(l);
      };

      const applyArmor = (id: ArmorThemeId) => {
        const theme = ARMOR_THEMES.find((t) => t.id === id) ?? ARMOR_THEMES[0];
        rig.updateArmorTheme(theme);
      };

      const applyMode = (mode: CharacterModeId) => {
        rig.setMode(mode);
      };

      const applyAccessories = (ids: string[], tag: string) => {
        accessories.updateAccessories(ids, tag);
      };

      const applyPhoto = (url: string | null) => {
        if (!url) {
          rig.setPhotoTextures(defaultPortrait, defaultPortrait);
          return;
        }
        Promise.all([
          createCharacterPhotoTexture(url, maxAniso, "face"),
          createCharacterPhotoTexture(url, maxAniso, "card"),
        ])
          .then(([faceTex, cardTex]) => {
            if (currentFaceTex !== defaultPortrait) currentFaceTex.dispose();
            if (currentCardTex !== defaultPortrait) currentCardTex.dispose();
            currentFaceTex = faceTex;
            currentCardTex = cardTex;
            rig.setPhotoTextures(faceTex, cardTex);
          })
          .catch(() => {
            // Leave existing texture intact if an invalid image is passed
          });
      };

      applyLocation(propsRef.current.locationId);
      applyLighting(propsRef.current.lightingId);
      applyMode(propsRef.current.characterMode);
      applyAccessories(propsRef.current.activeAccessories, propsRef.current.tagline);
      if (propsRef.current.characterPhotoUrl) applyPhoto(propsRef.current.characterPhotoUrl);

      if (!isSoftwareGl) {
        renderer.compile(scene, camera);
      }

      let playbackActive = false;
      let playbackStartTime = 0;
      let playbackDuration = 8;

      const setCameraPlayback = (active: boolean, durationSec: number) => {
        playbackActive = active;
        playbackStartTime = performance.now();
        playbackDuration = durationSec;
      };

      const resetCamera = () => {
        playbackActive = false;
        camera.position.set(0.8, 2.55, 6.9);
        controls.target.copy(_camTarget);
        controls.update();
      };

      engineRef.current = {
        canvas: renderer.domElement,
        renderer,
        scene,
        camera,
        controls,
        setCameraPlayback,
        resetCamera,
        applyPhoto,
        applyLocation,
        applyLighting,
        applyArmor,
        applyMode,
        applyAccessories,
      };

      const handleResize = () => {
        if (!container) return;
        const w = Math.max(320, container.clientWidth);
        const h = Math.max(240, container.clientHeight);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      const ro = new ResizeObserver(handleResize);
      ro.observe(container);

      let frameId = 0;
      let disposed = false;
      const clock = new THREE.Clock();

      const afterDraw = (cb: () => void) => {
        const gl = renderer.getContext() as WebGL2RenderingContext;
        if (!gl || typeof gl.fenceSync !== "function") {
          frameId = window.setTimeout(cb, 80);
          return;
        }
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) {
            if (sync) gl.deleteSync(sync);
            return;
          }
          const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (status === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      };

      const computeCameraPreset = (preset: CameraPresetId, t: number) => {
        if (preset === "orbit") {
          const angle = t * Math.PI * 1.4 - 0.55;
          _desiredPos.set(Math.sin(angle) * 6.8, 2.55 + Math.sin(t * Math.PI) * 0.45, Math.cos(angle) * 6.8);
          _camTarget.set(0, 1.55, 0);
        } else if (preset === "slow-zoom") {
          const z = 8.4 - t * 3.8;
          _desiredPos.set(Math.sin(t * 1.8) * 1.2, 1.9 + t * 0.35, z);
          _camTarget.set(0, 1.65, 0);
        } else if (preset === "action-sweep") {
          const x = -4.8 + t * 9.6;
          _desiredPos.set(x, 2.15 + Math.sin(t * Math.PI) * 0.9, 5.4);
          _camTarget.set(0, 1.45, -0.5);
        } else if (preset === "drone") {
          const y = 9.5 - t * 6.6;
          const z = 11.2 - t * 4.8;
          _desiredPos.set(Math.sin(t * Math.PI * 1.2) * 3.5, y, z);
          _camTarget.set(0, 1.4, -0.6);
        } else {
          // booyah-front
          _desiredPos.set(Math.sin(t * Math.PI * 2) * 0.55, 2.1 + Math.cos(t * Math.PI * 2) * 0.14, 5.6 - t * 0.6);
          _camTarget.set(0, 1.72, 0);
        }
      };

      const tick = () => {
        if (disposed) return;
        const delta = Math.min(0.05, clock.getDelta());
        const elapsed = clock.elapsedTime;

        rig.updatePose(propsRef.current.pose, elapsed);
        accessories.updateEffects(elapsed, delta);

        if (playbackActive) {
          const t = Math.min(1, (performance.now() - playbackStartTime) / (playbackDuration * 1000));
          computeCameraPreset(propsRef.current.cameraPreset, t);
          camera.position.lerp(_desiredPos, 1 - Math.exp(-8 * delta));
          controls.target.lerp(_camTarget, 1 - Math.exp(-8 * delta));
          camera.lookAt(controls.target);
        } else if (!userDragging && propsRef.current.cameraPreset !== "booyah-front") {
          // Subtle live showcase drift so the hero feels alive in preview mode
          controls.update();
        } else {
          controls.update();
        }

        renderer.render(scene, camera);

        if (isSoftwareGl && !playbackActive) {
          afterDraw(tick);
        } else {
          frameId = requestAnimationFrame(tick);
        }
      };

      tick();

      return () => {
        disposed = true;
        cancelAnimationFrame(frameId);
        clearTimeout(frameId);
        ro.disconnect();
        renderer.domElement.removeEventListener("webglcontextlost", onContextLost);
        renderer.domElement.removeEventListener("webglcontextrestored", onContextRestored);
        controls.dispose();
        world.dispose();
        accessories.dispose();
        defaultPortrait.dispose();
        if (currentFaceTex !== defaultPortrait) currentFaceTex.dispose();
        if (currentCardTex !== defaultPortrait) currentCardTex.dispose();
        if (currentSkyTex) currentSkyTex.dispose();
        envTex.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        engineRef.current = null;
      };
    }, []);

    // Sync props into the mounted WebGL engine without recreating canvas
    useEffect(() => {
      engineRef.current?.applyLocation(props.locationId);
    }, [props.locationId]);

    useEffect(() => {
      engineRef.current?.applyLighting(props.lightingId);
    }, [props.lightingId]);

    useEffect(() => {
      engineRef.current?.applyArmor(props.armorThemeId);
    }, [props.armorThemeId]);

    useEffect(() => {
      engineRef.current?.applyMode(props.characterMode);
    }, [props.characterMode]);

    useEffect(() => {
      engineRef.current?.applyAccessories(props.activeAccessories, props.tagline);
    }, [props.activeAccessories, props.tagline]);

    useEffect(() => {
      engineRef.current?.applyPhoto(props.characterPhotoUrl);
    }, [props.characterPhotoUrl]);

    const currentLocation =
      BERMUDA_LOCATIONS.find((l) => l.id === props.locationId) ?? BERMUDA_LOCATIONS[0];

    return (
      <div className="relative h-full w-full overflow-hidden bg-[#090C12]">
        <div ref={mountRef} className="h-full w-full" />

        {/* Subtle aspect-ratio crop frame guides when user selects 9:16 */}
        {props.aspectRatio === "9:16" && !props.isRecording && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
            <div className="h-[88%] aspect-[9/16] max-w-[92%] border border-[#FF6B1A]/65 shadow-[0_0_0_9999px_rgba(9,12,18,0.42)]">
              <div className="flex items-center justify-between px-2.5 py-1.5 text-[11px] font-mono text-white/80">
                <span>9:16</span>
                <span>{currentLocation.name}</span>
              </div>
            </div>
          </div>
        )}

        {webglLost && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#090C12]/92 p-6 text-center">
            <div className="max-w-sm space-y-2">
              <h3 className="font-display text-lg font-semibold text-white">
                Contexte 3D interrompu
              </h3>
              <p className="text-sm text-[#8E9AAF]">
                Rechargez la page pour réinitialiser la scène Bermuda.
              </p>
            </div>
          </div>
        )}
      </div>
    );
  }
);
