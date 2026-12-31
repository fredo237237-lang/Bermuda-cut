import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from "react";
import {
  Camera,
  Check,
  ChevronDown,
  ChevronUp,
  Clapperboard,
  Copy,
  Download,
  ImagePlus,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { AccessoriesView } from "./components/AccessoriesView";
import { BermudaMapView } from "./components/BermudaMapView";
import { GalleryView } from "./components/GalleryView";
import {
  ACCESSORIES,
  ARMOR_THEMES,
  BERMUDA_LOCATIONS,
  CAMERA_PRESETS,
  DEFAULT_ACCESSORIES,
  LIGHTING_PRESETS,
  POSE_PRESETS,
  buildFallbackExternalPrompt,
  type ArmorThemeId,
  type AspectRatioId,
  type BermudaLocationId,
  type CameraPresetId,
  type CharacterModeId,
  type ExportedVideo,
  type LightingPresetId,
  type PoseId,
  type QualityId,
  type SceneDirection,
} from "./data/bermuda";
import {
  BermudaViewport,
  type BermudaViewportHandle,
} from "./scene/BermudaViewport";

type ViewId = "studio" | "map" | "accessories" | "gallery";
type DockTabId = "character" | "camera" | "mood" | "export";

const STORAGE_KEY = "bermuda_cut_videos_v1";

function loadSavedVideos(): ExportedVideo[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, 20).map((item) => ({
      ...item,
      blobUrl: undefined,
    }));
  } catch {
    return [];
  }
}

export default function App() {
  const [view, setView] = useState<ViewId>("studio");
  const [dockTab, setDockTab] = useState<DockTabId>("character");
  const [dockCollapsed, setDockCollapsed] = useState(false);

  // Core 3D Scene state
  const [locationId, setLocationId] = useState<BermudaLocationId>("peak");
  const [activeAccessories, setActiveAccessories] = useState<string[]>(DEFAULT_ACCESSORIES);
  const [lightingId, setLightingId] = useState<LightingPresetId>("sunset");
  const [cameraPreset, setCameraPreset] = useState<CameraPresetId>("orbit");
  const [pose, setPose] = useState<PoseId>("heroic");
  const [armorThemeId, setArmorThemeId] = useState<ArmorThemeId>("obsidian");
  const [characterMode, setCharacterMode] = useState<CharacterModeId>("armored-avatar");
  const [characterPhotoUrl, setCharacterPhotoUrl] = useState<string | null>(null);
  const [characterPhotoName, setCharacterPhotoName] = useState<string>("");

  // Titles & Export Settings
  const [clipTitle, setClipTitle] = useState("Légende de Peak");
  const [clipTagline, setClipTagline] = useState("Roi de Bermuda");
  const [aspectRatio, setAspectRatio] = useState<AspectRatioId>("9:16");
  const [durationSec, setDurationSec] = useState<number>(8);
  const [quality, setQuality] = useState<QualityId>("720p");
  const [includeAudio, setIncludeAudio] = useState<boolean>(true);

  // AI Director & Sora 2 Prompt drawer
  const [directorOpen, setDirectorOpen] = useState(false);
  const [customIdea, setCustomIdea] = useState("");
  const [directorLoading, setDirectorLoading] = useState(false);
  const [directorError, setDirectorError] = useState<string | null>(null);
  const [direction, setDirection] = useState<SceneDirection | null>(null);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  // Real Video Export state
  const [isRecording, setIsRecording] = useState(false);
  const [recordProgress, setRecordProgress] = useState(0);
  const [exportError, setExportError] = useState<string | null>(null);
  const [latestVideo, setLatestVideo] = useState<ExportedVideo | null>(null);
  const [videos, setVideos] = useState<ExportedVideo[]>(() => loadSavedVideos());

  const viewportRef = useRef<BermudaViewportHandle | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const currentLocation = useMemo(
    () => BERMUDA_LOCATIONS.find((l) => l.id === locationId) ?? BERMUDA_LOCATIONS[0],
    [locationId]
  );

  const activeExternalPrompt = useMemo(
    () =>
      direction?.externalVideoPrompt ||
      buildFallbackExternalPrompt(
        currentLocation,
        activeAccessories,
        lightingId,
        cameraPreset,
        aspectRatio
      ),
    [direction, currentLocation, activeAccessories, lightingId, cameraPreset, aspectRatio]
  );

  // Persist video metadata (excluding ephemeral blob URLs)
  useEffect(() => {
    try {
      const serializable = videos.slice(0, 12).map(({ blobUrl: _omit, ...rest }) => rest);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
    } catch {
      // Ignore storage quota issues
    }
  }, [videos]);

  // Keyboard shortcut H to toggle bottom control dock in Studio view
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (
        view !== "studio" ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === "h") {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  const handleSelectLocation = (id: BermudaLocationId) => {
    const loc = BERMUDA_LOCATIONS.find((l) => l.id === id);
    setLocationId(id);
    if (loc) {
      setLightingId(loc.defaultLighting);
      setClipTitle(`Action à ${loc.name}`);
      setClipTagline(loc.zoneLabel);
    }
  };

  const handleToggleAccessory = (id: string) => {
    const item = ACCESSORIES.find((a) => a.id === id);
    if (!item) return;
    setActiveAccessories((prev) => {
      if (prev.includes(id)) {
        return prev.filter((x) => x !== id);
      }
      if (item.exclusiveGroup) {
        const cleaned = prev.filter((existingId) => {
          const other = ACCESSORIES.find((a) => a.id === existingId);
          return other?.exclusiveGroup !== item.exclusiveGroup;
        });
        return [...cleaned, id];
      }
      return [...prev, id];
    });
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setExportError("Format non supporté. Utilisez une image JPG, PNG ou WebP.");
      return;
    }
    if (file.size > 6 * 1024 * 1024) {
      setExportError("Image trop lourde (maximum 6 Mo).");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : null;
      if (result) {
        setCharacterPhotoUrl(result);
        setCharacterPhotoName(file.name);
        setExportError(null);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleRunDirector = async () => {
    setDirectorLoading(true);
    setDirectorError(null);
    try {
      const accessoryNames = activeAccessories
        .map((id) => ACCESSORIES.find((a) => a.id === id)?.name)
        .filter((x): x is string => Boolean(x));

      const response = await fetch("/api/direct-scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locationName: currentLocation.name,
          locationDescription: currentLocation.description,
          accessories: accessoryNames,
          lighting: lightingId,
          camera: cameraPreset,
          pose,
          aspectRatio,
          duration: durationSec,
          characterImage: characterPhotoUrl,
          customIdea,
        }),
      });
      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload?.error || "Échec de la génération du plan.");
      }
      const dir = payload.direction as SceneDirection;
      setDirection(dir);
      // Apply AI director recommendations immediately to the 3D scene!
      setClipTitle(dir.title);
      setClipTagline(dir.tagline);
      setLightingId(dir.recommendedLighting);
      setCameraPreset(dir.recommendedCamera);
      setPose(dir.recommendedPose);
      setArmorThemeId(dir.recommendedArmorColor);
    } catch (err: unknown) {
      setDirectorError(
        err instanceof Error ? err.message : "Erreur lors de l'analyse de scène."
      );
    } finally {
      setDirectorLoading(false);
    }
  };

  const handleCopyExternalPrompt = () => {
    navigator.clipboard?.writeText(activeExternalPrompt).catch(() => {});
    setCopiedPrompt(true);
    window.setTimeout(() => setCopiedPrompt(false), 1800);
  };

  const handleExportVideo = async () => {
    if (isRecording) return;
    if (view !== "studio") {
      setView("studio");
      // Give the mounted studio viewport a frame to be ready
      await new Promise((r) => window.setTimeout(r, 120));
    }
    if (!viewportRef.current) {
      setExportError("Ouvrez d'abord le Studio 3D pour lancer l'export.");
      return;
    }

    setExportError(null);
    setLatestVideo(null);
    setIsRecording(true);
    setRecordProgress(0);
    setDirectorOpen(false);

    try {
      const result = await viewportRef.current.recordVideo({
        durationSec,
        aspectRatio,
        quality,
        title: clipTitle,
        tagline: clipTagline,
        includeAudio,
        onProgress: (r) => setRecordProgress(r),
      });

      const saved: ExportedVideo = {
        id: `vid_${Date.now()}`,
        title: clipTitle || currentLocation.name,
        tagline: clipTagline || currentLocation.zoneLabel,
        locationName: currentLocation.name,
        aspectRatio,
        resolution: quality,
        duration: result.duration,
        createdAt: Date.now(),
        mimeType: result.mimeType,
        fileSizeBytes: result.fileSizeBytes,
        thumbnailDataUrl: result.thumbnailDataUrl,
        blobUrl: result.blobUrl,
        externalPrompt: activeExternalPrompt,
      };
      setLatestVideo(saved);
      setVideos((prev) => [saved, ...prev]);
    } catch (err: unknown) {
      setExportError(
        err instanceof Error
          ? err.message
          : "Impossible d'enregistrer la vidéo dans ce navigateur."
      );
    } finally {
      setIsRecording(false);
    }
  };

  const handleDeleteVideo = (id: string) => {
    setVideos((prev) => {
      const target = prev.find((v) => v.id === id);
      if (target?.blobUrl) URL.revokeObjectURL(target.blobUrl);
      return prev.filter((v) => v.id !== id);
    });
    if (latestVideo?.id === id) setLatestVideo(null);
  };

  const navItems: { id: ViewId; label: string }[] = [
    { id: "studio", label: "Studio 3D" },
    { id: "map", label: "Carte Bermuda" },
    { id: "accessories", label: "Accessoires" },
    { id: "gallery", label: "Mes Vidéos" },
  ];

  const dockTabs: { id: DockTabId; label: string }[] = [
    { id: "character", label: "Personnage" },
    { id: "camera", label: "Caméra & Pose" },
    { id: "mood", label: "Ambiance" },
    { id: "export", label: "Format" },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#090C12] text-[#F4F6F9]">
      {/* Hidden photo upload input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handlePhotoUpload}
        className="hidden"
      />

      {/* Top Bar Contract: Brand — 4 nav links — 1 primary action */}
      <header className="sticky top-0 z-40 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-white/10 bg-[#090C12]/95 px-4 lg:gap-8 lg:px-7">
        <button
          type="button"
          onClick={() => setView("studio")}
          className="font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer hover:text-[#FF8533] transition-colors"
        >
          Bermuda Cut
        </button>

        <nav className="hidden items-center gap-6 md:flex">
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? "text-white" : "text-[#8E9AAF] hover:text-white"
                }`}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[20px] h-[2px] bg-[#FF6B1A]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            disabled={isRecording}
            onClick={handleExportVideo}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#FF6B1A] px-4 py-2 text-xs font-semibold text-[#090C12] transition-colors hover:bg-[#ff7f38] disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Clapperboard className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isRecording ? `Rendu ${Math.round(recordProgress * 100)}%` : "Exporter la vidéo"}</span>
          </button>
        </div>
      </header>

      {/* Mobile Nav Strip */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-white/10 bg-[#0B0F17] px-3 py-1.5 md:hidden">
        {navItems.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`min-h-[38px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                active ? "bg-[#FF6B1A] text-[#090C12]" : "text-[#8E9AAF]"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Main Content */}
      <main className="relative flex-1">
        {/* Keep 3D viewport mounted seamlessly while in Studio mode */}
        {view === "studio" && (
          <div className="relative h-[calc(100vh-64px)] min-h-[560px] w-full overflow-hidden">
            <BermudaViewport
              ref={viewportRef}
              locationId={locationId}
              activeAccessories={activeAccessories}
              lightingId={lightingId}
              cameraPreset={cameraPreset}
              pose={pose}
              armorThemeId={armorThemeId}
              characterMode={characterMode}
              characterPhotoUrl={characterPhotoUrl}
              tagline={clipTagline}
              aspectRatio={aspectRatio}
              isRecording={isRecording}
            />

            {/* Minimal Top-Left Scene Spec */}
            <div className="pointer-events-none absolute left-4 top-4 z-10 sm:left-6 sm:top-5">
              <div className="text-[11px] font-medium text-white/75">
                <span>Bermuda</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span>{currentLocation.zoneLabel}</span>
                <span className="mx-1.5" aria-hidden="true">·</span>
                <span className="tabular-nums">{activeAccessories.length} accessoires</span>
              </div>
              <div className="font-display text-xl font-bold text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] sm:text-2xl">
                {currentLocation.name}
              </div>
            </div>

            {/* Minimal Top-Right Utility Controls */}
            <div className="absolute right-4 top-4 z-20 flex items-center gap-2 sm:right-6 sm:top-5">
              <button
                type="button"
                onClick={() => setDirectorOpen((prev) => !prev)}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  directorOpen
                    ? "border-[#FF6B1A] bg-[#FF6B1A] text-[#090C12]"
                    : "border-white/15 bg-[#0C1018]/90 text-white hover:border-[#FF6B1A]"
                }`}
              >
                <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Assistant IA & Sora 2</span>
              </button>
              <button
                type="button"
                onClick={() => viewportRef.current?.resetCamera()}
                title="Réinitialiser la caméra"
                aria-label="Réinitialiser la caméra"
                className="inline-flex h-[38px] w-[38px] items-center justify-center rounded-lg border border-white/15 bg-[#0C1018]/90 text-[#CBD5E1] transition-colors hover:border-white/35 hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {/* Optional AI Director & Sora 2 Prompt Drawer */}
            {directorOpen && (
              <div className="absolute right-4 top-16 z-30 w-[min(360px,calc(100vw-32px))] rounded-xl border border-white/15 bg-[#0C1018]/95 p-4 shadow-2xl sm:right-6">
                <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                  <h2 className="font-display text-base font-bold text-white">
                    Assistant IA & Prompt Sora 2
                  </h2>
                  <button
                    type="button"
                    onClick={() => setDirectorOpen(false)}
                    aria-label="Fermer"
                    className="rounded p-1 text-[#8E9AAF] hover:text-white cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>

                <div className="mt-3 space-y-3">
                  <div>
                    <label
                      htmlFor="custom-idea"
                      className="mb-1 block text-xs font-medium text-[#CBD5E1]"
                    >
                      Idée de scène (optionnel)
                    </label>
                    <input
                      id="custom-idea"
                      type="text"
                      value={customIdea}
                      onChange={(e) => setCustomIdea(e.target.value)}
                      placeholder="Ex: Arrivée héroïque sous l'orage..."
                      className="w-full rounded-lg border border-white/12 bg-[#141A26] px-3 py-2 text-xs text-white placeholder:text-[#64748B] focus:border-[#FF6B1A] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    disabled={directorLoading}
                    onClick={handleRunDirector}
                    className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg bg-[#FF6B1A] px-4 py-2 text-xs font-semibold text-[#090C12] transition-colors hover:bg-[#ff7f38] disabled:opacity-60 cursor-pointer"
                  >
                    <span>
                      {directorLoading
                        ? "Analyse de la photo et mise en scène..."
                        : "Optimiser la scène 3D avec l'IA"}
                    </span>
                  </button>

                  {directorError && (
                    <p className="rounded-lg border border-[#EF4444]/40 bg-[#EF4444]/10 p-2.5 text-xs text-[#FCA5A5]">
                      {directorError}
                    </p>
                  )}

                  {direction && (
                    <div className="rounded-lg border border-white/10 bg-[#141A26] p-3 space-y-1.5 text-xs">
                      <div className="font-semibold text-white">{direction.title}</div>
                      <p className="text-[#CBD5E1]">{direction.characterVibe}</p>
                      <p className="text-[#8E9AAF]">{direction.directorNotes}</p>
                    </div>
                  )}

                  <div className="border-t border-white/10 pt-3">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="text-xs font-medium text-[#CBD5E1]">
                        Prompt prêt pour Sora 2 / Veo
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyExternalPrompt}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF8533] hover:text-white cursor-pointer"
                      >
                        {copiedPrompt ? (
                          <>
                            <Check className="h-3 w-3" aria-hidden="true" />
                            <span>Copié</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3 w-3" aria-hidden="true" />
                            <span>Copier</span>
                          </>
                        )}
                      </button>
                    </div>
                    <p className="max-h-24 overflow-y-auto rounded-lg border border-white/10 bg-[#090C12] p-2.5 text-[11px] leading-relaxed text-[#94A3B8]">
                      {activeExternalPrompt}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Collapsible Unified Bottom Control Dock */}
            <div className="pointer-events-none fixed bottom-4 left-1/2 z-20 flex w-[min(940px,95vw)] -translate-x-1/2 flex-col items-center">
              <button
                type="button"
                onClick={() => setDockCollapsed((prev) => !prev)}
                className="pointer-events-auto mb-1.5 inline-flex min-h-[30px] items-center gap-1 rounded-md border border-white/12 bg-[#0C1018]/92 px-3 py-1 text-[11px] font-medium text-[#CBD5E1] transition-colors hover:text-white cursor-pointer"
              >
                {dockCollapsed ? (
                  <>
                    <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Afficher les contrôles</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Masquer</span>
                  </>
                )}
              </button>

              {!dockCollapsed && (
                <div className="pointer-events-auto w-full rounded-xl border border-white/12 bg-[#0C1018]/92 p-3 shadow-2xl">
                  {/* Dock Tabs + Quick Import */}
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                    <div className="flex items-center gap-1 overflow-x-auto">
                      {dockTabs.map((tab) => {
                        const active = dockTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setDockTab(tab.id)}
                            className={`min-h-[36px] rounded-md px-3 py-1 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? "bg-[#FF6B1A] text-[#090C12]"
                                : "text-[#CBD5E1] hover:bg-white/5 hover:text-white"
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-white/20 bg-white/5 px-3 py-1 text-xs font-semibold text-white transition-colors hover:border-[#FF6B1A] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <ImagePlus className="h-3.5 w-3.5 text-[#FF8533]" aria-hidden="true" />
                        <span>
                          {characterPhotoUrl ? "Changer photo" : "Importer photo"}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setView("map")}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-white/12 px-3 py-1 text-xs font-medium text-[#CBD5E1] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Carte</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setView("accessories")}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-md border border-white/12 px-3 py-1 text-xs font-medium text-[#CBD5E1] hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>Accessoires</span>
                      </button>
                    </div>
                  </div>

                  {/* Tab Panels */}
                  {dockTab === "character" && (
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#161C28]">
                          {characterPhotoUrl ? (
                            <img
                              src={characterPhotoUrl}
                              alt="Photo du personnage"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[#8E9AAF]">
                              <Camera className="h-4 w-4" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-white max-w-[160px]">
                            {characterPhotoName || "Avatar par défaut"}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <button
                              type="button"
                              onClick={() => setCharacterMode("armored-avatar")}
                              className={`text-[11px] font-medium cursor-pointer ${
                                characterMode === "armored-avatar"
                                  ? "text-[#FF8533] underline underline-offset-4"
                                  : "text-[#8E9AAF] hover:text-white"
                              }`}
                            >
                              Armure 3D + Visage
                            </button>
                            <span className="text-white/25" aria-hidden="true">·</span>
                            <button
                              type="button"
                              onClick={() => setCharacterMode("holo-card")}
                              className={`text-[11px] font-medium cursor-pointer ${
                                characterMode === "holo-card"
                                  ? "text-[#FF8533] underline underline-offset-4"
                                  : "text-[#8E9AAF] hover:text-white"
                              }`}
                            >
                              Carte Holo 3D
                            </button>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-xs text-[#8E9AAF] mr-1">Armure :</span>
                        {ARMOR_THEMES.map((theme) => {
                          const active = armorThemeId === theme.id;
                          return (
                            <button
                              key={theme.id}
                              type="button"
                              onClick={() => setArmorThemeId(theme.id)}
                              title={theme.name}
                              aria-label={theme.name}
                              className={`h-8 w-8 rounded-md border-2 transition-transform cursor-pointer ${
                                active
                                  ? "scale-110 border-[#FF6B1A]"
                                  : "border-white/20 hover:border-white/50"
                              }`}
                              style={{
                                background: `linear-gradient(135deg, ${theme.primary} 45%, ${theme.secondary} 100%)`,
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {dockTab === "camera" && (
                    <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {CAMERA_PRESETS.map((cam) => (
                          <button
                            key={cam.id}
                            type="button"
                            onClick={() => setCameraPreset(cam.id)}
                            className={`min-h-[36px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              cameraPreset === cam.id
                                ? "border-[#FF6B1A] bg-[#FF6B1A]/15 text-white"
                                : "border-white/10 text-[#94A3B8] hover:text-white"
                            }`}
                          >
                            {cam.name}
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-1.5 border-t border-white/10 pt-2 sm:border-l sm:border-t-0 sm:pl-3 sm:pt-0">
                        {POSE_PRESETS.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setPose(p.id)}
                            className={`min-h-[36px] rounded-md border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              pose === p.id
                                ? "border-[#FF6B1A] bg-[#FF6B1A]/15 text-white"
                                : "border-white/10 text-[#94A3B8] hover:text-white"
                            }`}
                          >
                            {p.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {dockTab === "mood" && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        {LIGHTING_PRESETS.map((l) => (
                          <button
                            key={l.id}
                            type="button"
                            onClick={() => setLightingId(l.id)}
                            className={`inline-flex min-h-[36px] items-center gap-2 rounded-md border px-3 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              lightingId === l.id
                                ? "border-[#FF6B1A] bg-[#FF6B1A]/15 text-white"
                                : "border-white/10 text-[#94A3B8] hover:text-white"
                            }`}
                          >
                            <span
                              className="h-2.5 w-2.5 rounded-sm"
                              style={{ backgroundColor: l.rimColor }}
                              aria-hidden="true"
                            />
                            <span>{l.name}</span>
                          </button>
                        ))}
                      </div>
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={clipTitle}
                          onChange={(e) => setClipTitle(e.target.value)}
                          placeholder="Titre vidéo"
                          aria-label="Titre de la vidéo"
                          className="w-36 rounded-md border border-white/12 bg-[#141A26] px-2.5 py-1.5 text-xs text-white focus:border-[#FF6B1A] focus:outline-none"
                        />
                        <input
                          type="text"
                          value={clipTagline}
                          onChange={(e) => setClipTagline(e.target.value)}
                          placeholder="Sous-titre"
                          aria-label="Sous-titre de la vidéo"
                          className="w-32 rounded-md border border-white/12 bg-[#141A26] px-2.5 py-1.5 text-xs text-white focus:border-[#FF6B1A] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {dockTab === "export" && (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {(["9:16", "16:9"] as AspectRatioId[]).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setAspectRatio(r)}
                            className={`min-h-[36px] rounded-md border px-3 py-1 text-xs font-mono font-medium cursor-pointer ${
                              aspectRatio === r
                                ? "border-[#FF6B1A] bg-[#FF6B1A]/15 text-white"
                                : "border-white/10 text-[#94A3B8] hover:text-white"
                            }`}
                          >
                            {r === "9:16" ? "9:16 Reels" : "16:9 YouTube"}
                          </button>
                        ))}
                        {[5, 8, 12].map((d) => (
                          <button
                            key={d}
                            type="button"
                            onClick={() => setDurationSec(d)}
                            className={`min-h-[36px] rounded-md border px-3 py-1 text-xs font-mono font-medium cursor-pointer ${
                              durationSec === d
                                ? "border-[#FF6B1A] bg-[#FF6B1A]/15 text-white"
                                : "border-white/10 text-[#94A3B8] hover:text-white"
                            }`}
                          >
                            {d}s
                          </button>
                        ))}
                        {(["720p", "1080p"] as QualityId[]).map((q) => (
                          <button
                            key={q}
                            type="button"
                            onClick={() => setQuality(q)}
                            className={`min-h-[36px] rounded-md border px-3 py-1 text-xs font-mono font-medium cursor-pointer ${
                              quality === q
                                ? "border-[#FF6B1A] bg-[#FF6B1A]/15 text-white"
                                : "border-white/10 text-[#94A3B8] hover:text-white"
                            }`}
                          >
                            {q}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={() => setIncludeAudio((prev) => !prev)}
                        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium cursor-pointer ${
                          includeAudio
                            ? "border-[#FF6B1A]/60 text-white"
                            : "border-white/12 text-[#8E9AAF]"
                        }`}
                      >
                        {includeAudio ? (
                          <Volume2 className="h-3.5 w-3.5 text-[#FF8533]" aria-hidden="true" />
                        ) : (
                          <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{includeAudio ? "Son actif" : "Muet"}</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        {view === "map" && (
          <BermudaMapView
            selectedId={locationId}
            onSelect={handleSelectLocation}
            onOpenStudio={() => setView("studio")}
          />
        )}

        {view === "accessories" && (
          <AccessoriesView
            activeIds={activeAccessories}
            onToggle={handleToggleAccessory}
            onReset={() => setActiveAccessories(DEFAULT_ACCESSORIES)}
            onOpenStudio={() => setView("studio")}
          />
        )}

        {view === "gallery" && (
          <GalleryView
            videos={videos}
            onDelete={handleDeleteVideo}
            onCreateNew={() => setView("studio")}
          />
        )}
      </main>

      {/* Error Toast */}
      {exportError && (
        <div className="fixed left-1/2 top-20 z-50 flex -translate-x-1/2 items-center gap-3 rounded-lg border border-[#EF4444]/50 bg-[#1A1013] px-4 py-2.5 text-xs text-[#FCA5A5] shadow-xl">
          <span>{exportError}</span>
          <button
            type="button"
            onClick={() => setExportError(null)}
            aria-label="Fermer l'alerte"
            className="text-white/70 hover:text-white cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Live Video Export Progress Overlay */}
      {isRecording && (
        <div className="fixed inset-x-0 top-16 z-40 border-b border-[#FF6B1A]/40 bg-[#0C1018]/95 px-4 py-3">
          <div className="mx-auto flex max-w-2xl items-center justify-between gap-4">
            <div className="text-xs font-medium text-white">
              Enregistrement vidéo 3D en cours ({aspectRatio} · {quality} · {durationSec}s)...
            </div>
            <span className="font-mono text-xs font-semibold text-[#FF8533] tabular-nums">
              {Math.round(recordProgress * 100)}%
            </span>
          </div>
          <div className="mx-auto mt-2 h-1.5 max-w-2xl overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full bg-[#FF6B1A] transition-[width] duration-150"
              style={{ width: `${Math.round(recordProgress * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Export Complete Modal with REAL playable video */}
      {latestVideo && latestVideo.blobUrl && !isRecording && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setLatestVideo(null)}
        >
          <div
            className="w-full max-w-2xl overflow-hidden rounded-xl border border-white/15 bg-[#111620]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Votre vidéo 3D est prête
                </h2>
                <p className="text-xs text-[#8E9AAF] tabular-nums">
                  {latestVideo.locationName} · {latestVideo.aspectRatio} · {latestVideo.resolution} · {latestVideo.duration}s
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLatestVideo(null)}
                aria-label="Fermer"
                className="rounded-md p-1.5 text-[#8E9AAF] hover:bg-white/5 hover:text-white cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="bg-black flex items-center justify-center">
              <video
                src={latestVideo.blobUrl}
                controls
                autoPlay
                className="max-h-[58vh] w-full"
              />
            </div>

            <div className="flex flex-wrap items-center justify-end gap-3 p-4">
              <button
                type="button"
                onClick={() => {
                  setLatestVideo(null);
                  setView("gallery");
                }}
                className="min-h-[40px] rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-white hover:bg-white/5 cursor-pointer"
              >
                Voir dans Mes Vidéos
              </button>
              <a
                href={latestVideo.blobUrl}
                download={`bermuda-cut-${latestVideo.locationName.toLowerCase().replace(/\s+/g, "-")}.${
                  latestVideo.mimeType.includes("mp4") ? "mp4" : "webm"
                }`}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#FF6B1A] px-5 py-2 text-xs font-semibold text-[#090C12] hover:bg-[#ff7f38]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Télécharger la vidéo</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
