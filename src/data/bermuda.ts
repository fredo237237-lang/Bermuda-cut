export type LightingPresetId = "sunset" | "blue-zone" | "storm" | "tropical";
export type CameraPresetId =
  | "orbit"
  | "slow-zoom"
  | "action-sweep"
  | "drone"
  | "booyah-front";
export type PoseId = "heroic" | "combat" | "booyah";
export type ArmorThemeId =
  | "obsidian"
  | "imperial-gold"
  | "crimson-cobra"
  | "glacial-blue"
  | "emerald-viper";
export type CharacterModeId = "armored-avatar" | "holo-card";
export type AspectRatioId = "9:16" | "16:9";
export type QualityId = "720p" | "1080p";
export type AccessoryCategory = "weapons" | "gear" | "vehicles" | "effects";

export type BermudaLocationId =
  | "peak"
  | "clock-tower"
  | "factory"
  | "mill"
  | "bimasakti"
  | "pochinok"
  | "observatory"
  | "mars-electric"
  | "rim-nam"
  | "cape-town"
  | "hangar"
  | "shipyard";

export interface BermudaLocation {
  id: BermudaLocationId;
  name: string;
  zoneLabel: string;
  description: string;
  biome: "ridge" | "urban" | "industrial" | "coastal" | "airfield" | "dock";
  /** Percentage coordinates on the generated overhead Bermuda map image */
  mapX: number;
  mapY: number;
  defaultLighting: LightingPresetId;
  groundColor: string;
  accentColor: string;
}

export interface AccessoryItem {
  id: string;
  name: string;
  category: AccessoryCategory;
  shortDesc: string;
  accentHex: string;
  exclusiveGroup?: "primary-weapon" | "vehicle";
}

export interface ArmorTheme {
  id: ArmorThemeId;
  name: string;
  primary: string;
  secondary: string;
  emissive: string;
  metalness: number;
  roughness: number;
}

export interface LightingPreset {
  id: LightingPresetId;
  name: string;
  skyTop: string;
  skyBottom: string;
  fogColor: string;
  fogDensity: number;
  keyColor: string;
  keyIntensity: number;
  hemiSky: string;
  hemiGround: string;
  hemiIntensity: number;
  rimColor: string;
  rimIntensity: number;
  exposure: number;
}

export interface CameraPreset {
  id: CameraPresetId;
  name: string;
  description: string;
}

export interface PosePreset {
  id: PoseId;
  name: string;
  description: string;
}

export interface SceneDirection {
  title: string;
  tagline: string;
  characterVibe: string;
  recommendedLighting: LightingPresetId;
  recommendedCamera: CameraPresetId;
  recommendedPose: PoseId;
  recommendedArmorColor: ArmorThemeId;
  directorNotes: string;
  externalVideoPrompt: string;
}

export interface ExportedVideo {
  id: string;
  title: string;
  tagline: string;
  locationName: string;
  aspectRatio: AspectRatioId;
  resolution: QualityId;
  duration: number;
  createdAt: number;
  mimeType: string;
  fileSizeBytes: number;
  thumbnailDataUrl: string;
  blobUrl?: string;
  externalPrompt?: string;
}

export const BERMUDA_MAP_IMAGE =
  "/src/assets/images/bermuda_map_overview_1798692857561.jpg";
export const STUDIO_HERO_BANNER =
  "/src/assets/images/studio_peak_banner_1798692858738.jpg";

export const BERMUDA_LOCATIONS: BermudaLocation[] = [
  {
    id: "peak",
    name: "Peak",
    zoneLabel: "Crête centrale",
    description: "Arches en béton, villa détruite et vue panoramique sur toute l'île.",
    biome: "ridge",
    mapX: 50,
    mapY: 49,
    defaultLighting: "sunset",
    groundColor: "#48513c",
    accentColor: "#f59e0b",
  },
  {
    id: "clock-tower",
    name: "Clock Tower",
    zoneLabel: "Place centrale",
    description: "Tour horloge emblématique, pavés sombres et zone de duel rapproché.",
    biome: "urban",
    mapX: 39,
    mapY: 47,
    defaultLighting: "blue-zone",
    groundColor: "#4b4f56",
    accentColor: "#38bdf8",
  },
  {
    id: "factory",
    name: "Factory",
    zoneLabel: "Toit industriel",
    description: "Hangar métallique géant, cheminées fumantes et duels au sommet.",
    biome: "industrial",
    mapX: 59,
    mapY: 63,
    defaultLighting: "storm",
    groundColor: "#43464b",
    accentColor: "#f97316",
  },
  {
    id: "mill",
    name: "Mill",
    zoneLabel: "Scierie Nord",
    description: "Entrepôts à étages, conteneurs de bois et relief escarpé.",
    biome: "industrial",
    mapX: 35,
    mapY: 27,
    defaultLighting: "sunset",
    groundColor: "#4e5240",
    accentColor: "#fb923c",
  },
  {
    id: "bimasakti",
    name: "Bimasakti Strip",
    zoneLabel: "Avenue Est",
    description: "Immeubles jumelés, bitume central et tour de guet métallique.",
    biome: "urban",
    mapX: 64,
    mapY: 38,
    defaultLighting: "storm",
    groundColor: "#3f434a",
    accentColor: "#ef4444",
  },
  {
    id: "pochinok",
    name: "Pochinok",
    zoneLabel: "Cuvette Sud",
    description: "Maisons rapprochées, murs d'enceinte et barils explosifs.",
    biome: "urban",
    mapX: 43,
    mapY: 67,
    defaultLighting: "sunset",
    groundColor: "#574e40",
    accentColor: "#f59e0b",
  },
  {
    id: "observatory",
    name: "Observatory",
    zoneLabel: "Sommet Ouest",
    description: "Grand dôme astronomique, antenne radar et horizon océanique.",
    biome: "ridge",
    mapX: 19,
    mapY: 43,
    defaultLighting: "blue-zone",
    groundColor: "#4a5146",
    accentColor: "#0ea5e9",
  },
  {
    id: "mars-electric",
    name: "Mars Electric",
    zoneLabel: "Centrale Sud-Ouest",
    description: "Pylônes haute tension, transformateurs et clôtures tactiques.",
    biome: "industrial",
    mapX: 28,
    mapY: 68,
    defaultLighting: "storm",
    groundColor: "#484942",
    accentColor: "#eab308",
  },
  {
    id: "rim-nam",
    name: "Rim Nam Village",
    zoneLabel: "Côte Est",
    description: "Cases sur pilotis, pontons en bois et eau turquoise tropicale.",
    biome: "coastal",
    mapX: 77,
    mapY: 43,
    defaultLighting: "tropical",
    groundColor: "#8b7958",
    accentColor: "#2dd4bf",
  },
  {
    id: "cape-town",
    name: "Cape Town",
    zoneLabel: "Crique Sud",
    description: "Villas côtières colorées, phare blanc et brise marine.",
    biome: "coastal",
    mapX: 50,
    mapY: 83,
    defaultLighting: "tropical",
    groundColor: "#676b4c",
    accentColor: "#38bdf8",
  },
  {
    id: "hangar",
    name: "Hangar",
    zoneLabel: "Piste Nord",
    description: "Grand hangar ouvert, piste d'atterrissage balisée et caisses militaires.",
    biome: "airfield",
    mapX: 58,
    mapY: 18,
    defaultLighting: "sunset",
    groundColor: "#454950",
    accentColor: "#fbbf24",
  },
  {
    id: "shipyard",
    name: "Shipyard",
    zoneLabel: "Port Sud-Est",
    description: "Grue portuaire, piles de conteneurs maritimes et quais en béton.",
    biome: "dock",
    mapX: 74,
    mapY: 79,
    defaultLighting: "blue-zone",
    groundColor: "#3d444d",
    accentColor: "#06b6d4",
  },
];

export const ACCESSORY_CATEGORIES: { id: AccessoryCategory; label: string }[] = [
  { id: "weapons", label: "Armes" },
  { id: "gear", label: "Équipement" },
  { id: "vehicles", label: "Véhicules & Décor" },
  { id: "effects", label: "Effets & Drone" },
];

export const ACCESSORIES: AccessoryItem[] = [
  // Weapons (only one primary weapon held in hand at a time)
  {
    id: "mp40-cobra",
    name: "MP40 Cobra",
    category: "weapons",
    shortDesc: "Mitraillette iconique rouge & or",
    accentHex: "#ef4444",
    exclusiveGroup: "primary-weapon",
  },
  {
    id: "ak47-dragon",
    name: "AK47 Blue Flame",
    category: "weapons",
    shortDesc: "Fusil d'assaut à aura bleue",
    accentHex: "#38bdf8",
    exclusiveGroup: "primary-weapon",
  },
  {
    id: "awm-sniper",
    name: "AWM Sniper",
    category: "weapons",
    shortDesc: "Précision longue portée lunette 8x",
    accentHex: "#22c55e",
    exclusiveGroup: "primary-weapon",
  },
  {
    id: "m1014-shotgun",
    name: "M1014 Draco",
    category: "weapons",
    shortDesc: "Fusil à pompe combat rapproché",
    accentHex: "#f97316",
    exclusiveGroup: "primary-weapon",
  },
  {
    id: "scar-titan",
    name: "SCAR Titan",
    category: "weapons",
    shortDesc: "Carabine tactique finition chrome",
    accentHex: "#eab308",
    exclusiveGroup: "primary-weapon",
  },
  {
    id: "katana-neon",
    name: "Katana Braise",
    category: "weapons",
    shortDesc: "Lame courbée incandescente",
    accentHex: "#ff6b1a",
    exclusiveGroup: "primary-weapon",
  },

  // Gear
  {
    id: "vest-lv3",
    name: "Gilet Niv. 3",
    category: "gear",
    shortDesc: "Plastron tactique renforcé",
    accentHex: "#64748b",
  },
  {
    id: "helmet-lv3",
    name: "Casque Niv. 3",
    category: "gear",
    shortDesc: "Visière blindée tactique",
    accentHex: "#94a3b8",
  },
  {
    id: "dragon-wings",
    name: "Ailes de Dragon",
    category: "gear",
    shortDesc: "Sac dorsal ailé lumineux",
    accentHex: "#ff6b1a",
  },
  {
    id: "gloo-wall",
    name: "Mur Gloo Wall",
    category: "gear",
    shortDesc: "Barricade de glace courbée",
    accentHex: "#38bdf8",
  },
  {
    id: "medkit",
    name: "Kit Médical",
    category: "gear",
    shortDesc: "Mallette de soin posée au sol",
    accentHex: "#ef4444",
  },

  // Vehicles & Props
  {
    id: "jeep",
    name: "Jeep Tactique",
    category: "vehicles",
    shortDesc: "4x4 blindé garé derrière le héros",
    accentHex: "#84cc16",
    exclusiveGroup: "vehicle",
  },
  {
    id: "moto",
    name: "Moto de Course",
    category: "vehicles",
    shortDesc: "Superbike néon inclinée",
    accentHex: "#f97316",
    exclusiveGroup: "vehicle",
  },
  {
    id: "airdrop",
    name: "Largage Airdrop",
    category: "vehicles",
    shortDesc: "Caisse parachute & fumée rouge",
    accentHex: "#ef4444",
  },
  {
    id: "booyah-banner",
    name: "Banderole Booyah!",
    category: "vehicles",
    shortDesc: "Panneau holographique victoire",
    accentHex: "#f59e0b",
  },

  // Effects & Companion
  {
    id: "falcon-drone",
    name: "Compagnon Faucon",
    category: "effects",
    shortDesc: "Faucon mécanique en vol stationnaire",
    accentHex: "#fbbf24",
  },
  {
    id: "blue-zone-ring",
    name: "Zone Bleue",
    category: "effects",
    shortDesc: "Mur d'énergie électrique circulaire",
    accentHex: "#0ea5e9",
  },
  {
    id: "fire-aura",
    name: "Aura de Braise",
    category: "effects",
    shortDesc: "Particules enflammées ascendantes",
    accentHex: "#ff6b1a",
  },
  {
    id: "sparks",
    name: "Étincelles de Combat",
    category: "effects",
    shortDesc: "Éclats dorés traversant le décor",
    accentHex: "#fde047",
  },
  {
    id: "red-smoke",
    name: "Fumée Rouge",
    category: "effects",
    shortDesc: "Panache de fumigène tactique",
    accentHex: "#dc2626",
  },
];

export const ARMOR_THEMES: ArmorTheme[] = [
  {
    id: "obsidian",
    name: "Noir Tactique",
    primary: "#1e2430",
    secondary: "#364152",
    emissive: "#ff6b1a",
    metalness: 0.72,
    roughness: 0.34,
  },
  {
    id: "imperial-gold",
    name: "Or Impérial",
    primary: "#2a2318",
    secondary: "#d99b26",
    emissive: "#f59e0b",
    metalness: 0.9,
    roughness: 0.22,
  },
  {
    id: "crimson-cobra",
    name: "Pourpre Cobra",
    primary: "#2c1418",
    secondary: "#b91c1c",
    emissive: "#ef4444",
    metalness: 0.78,
    roughness: 0.28,
  },
  {
    id: "glacial-blue",
    name: "Bleu Glace",
    primary: "#142233",
    secondary: "#0284c7",
    emissive: "#38bdf8",
    metalness: 0.8,
    roughness: 0.26,
  },
  {
    id: "emerald-viper",
    name: "Vert Émeraude",
    primary: "#132620",
    secondary: "#059669",
    emissive: "#34d399",
    metalness: 0.75,
    roughness: 0.3,
  },
];

export const LIGHTING_PRESETS: LightingPreset[] = [
  {
    id: "sunset",
    name: "Coucher de soleil",
    skyTop: "#151a2e",
    skyBottom: "#c96228",
    fogColor: "#5c3424",
    fogDensity: 0.019,
    keyColor: "#ffba75",
    keyIntensity: 2.6,
    hemiSky: "#7aa0d4",
    hemiGround: "#3b2416",
    hemiIntensity: 1.0,
    rimColor: "#ff7a2f",
    rimIntensity: 2.2,
    exposure: 1.08,
  },
  {
    id: "blue-zone",
    name: "Zone Bleue",
    skyTop: "#061326",
    skyBottom: "#145388",
    fogColor: "#0c2b4a",
    fogDensity: 0.021,
    keyColor: "#8ed8ff",
    keyIntensity: 2.2,
    hemiSky: "#4fa8f0",
    hemiGround: "#101b29",
    hemiIntensity: 0.95,
    rimColor: "#00c8ff",
    rimIntensity: 2.6,
    exposure: 1.05,
  },
  {
    id: "storm",
    name: "Orage Tactique",
    skyTop: "#0b0e15",
    skyBottom: "#2b303c",
    fogColor: "#1b1f27",
    fogDensity: 0.024,
    keyColor: "#dbeafe",
    keyIntensity: 2.0,
    hemiSky: "#64748b",
    hemiGround: "#181a1f",
    hemiIntensity: 0.85,
    rimColor: "#ff6b1a",
    rimIntensity: 2.4,
    exposure: 1.02,
  },
  {
    id: "tropical",
    name: "Midi Tropical",
    skyTop: "#1e5b9e",
    skyBottom: "#8ecae6",
    fogColor: "#79adc9",
    fogDensity: 0.013,
    keyColor: "#fff4d6",
    keyIntensity: 2.8,
    hemiSky: "#b8e2ff",
    hemiGround: "#4b5a36",
    hemiIntensity: 1.15,
    rimColor: "#fef08a",
    rimIntensity: 1.2,
    exposure: 0.98,
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  { id: "orbit", name: "Orbite Héroïque", description: "Rotation fluide 360° autour du personnage" },
  { id: "slow-zoom", name: "Zoom Slow-Mo", description: "Travelling avant dramatique en contre-plongée" },
  { id: "action-sweep", name: "Balayage Action", description: "Arc latéral dynamique sur le décor et le véhicule" },
  { id: "drone", name: "Vue Drone", description: "Plongée aérienne qui descend vers le héros" },
  { id: "booyah-front", name: "Face-à-face Booyah", description: "Plan fixe nerveux centré avec léger breathing" },
];

export const POSE_PRESETS: PosePreset[] = [
  { id: "heroic", name: "Héroïque", description: "Posture assurée arme au point" },
  { id: "combat", name: "Combat", description: "Garde basse prête à l'assaut" },
  { id: "booyah", name: "Booyah !", description: "Bras levé pour célébrer la victoire" },
];

export const DEFAULT_ACCESSORIES = [
  "mp40-cobra",
  "vest-lv3",
  "gloo-wall",
  "airdrop",
  "fire-aura",
  "falcon-drone",
];

export function buildFallbackExternalPrompt(
  location: BermudaLocation,
  accessoryIds: string[],
  lighting: LightingPresetId,
  camera: CameraPresetId,
  aspectRatio: AspectRatioId
): string {
  const names = accessoryIds
    .map((id) => ACCESSORIES.find((a) => a.id === id)?.name)
    .filter(Boolean)
    .join(", ");
  const lightLabel = LIGHTING_PRESETS.find((l) => l.id === lighting)?.name ?? lighting;
  const camLabel = CAMERA_PRESETS.find((c) => c.id === camera)?.name ?? camera;

  return `Unreal Engine 5 cinematic 3D battle royale trailer shot set at ${location.name} (${location.zoneLabel}) on a lush tropical volcanic island inspired by Bermuda. Featuring the imported reference character wearing customizable tactical armor, holding and surrounded by: ${names || "tactical loadout"}. Atmosphere: ${lightLabel} dramatic volumetric lighting, floating embers, crisp shadows, hyper-detailed PBR textures. Camera movement: ${camLabel}, smooth slow-motion depth of field. Aspect ratio ${aspectRatio}, 4K high frame rate gaming edit, zero watermarks.`;
}
