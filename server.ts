import dotenv from "dotenv";
dotenv.config();

import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isProduction = process.env.NODE_ENV === "production";
const port = Number(process.env.PORT || 3000);

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

const ALLOWED_IMAGE_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function parseDataUrl(dataUrl: string): { mimeType: string; data: string } | null {
  if (typeof dataUrl !== "string") return null;
  const match = dataUrl.match(/^data:([^;]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) return null;
  const mimeType = match[1].toLowerCase().trim();
  if (!ALLOWED_IMAGE_MIME.has(mimeType)) return null;
  const data = match[2].replace(/\s+/g, "");
  if (!data || data.length > 8_000_000) return null;
  return { mimeType, data };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "10mb" }));

  app.post("/api/direct-scene", async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        res.status(503).json({
          error:
            "La clé serveur pour le réalisateur IA n'est pas configurée. Vérifiez les secrets du projet.",
        });
        return;
      }

      const {
        locationName,
        locationDescription,
        accessories,
        lighting,
        camera,
        pose,
        aspectRatio,
        duration,
        characterImage,
        customIdea,
      } = req.body ?? {};

      if (typeof locationName !== "string" || !locationName.trim()) {
        res.status(400).json({ error: "Veuillez choisir un lieu sur la carte Bermuda." });
        return;
      }

      const accessoryList = Array.isArray(accessories)
        ? accessories.filter((item): item is string => typeof item === "string").slice(0, 20)
        : [];

      const safeLocation = locationName.trim().slice(0, 80);
      const safeDesc = typeof locationDescription === "string" ? locationDescription.trim().slice(0, 300) : "";
      const safeLighting = typeof lighting === "string" ? lighting.trim().slice(0, 60) : "sunset";
      const safeCamera = typeof camera === "string" ? camera.trim().slice(0, 60) : "orbit";
      const safePose = typeof pose === "string" ? pose.trim().slice(0, 60) : "heroic";
      const safeAspect = aspectRatio === "16:9" ? "16:9" : "9:16";
      const safeDuration = Number(duration) || 8;
      const safeIdea = typeof customIdea === "string" ? customIdea.trim().slice(0, 300) : "";

      const promptText = [
        "Tu es un réalisateur de cinématiques 3D Free Fire (style Unreal Engine 5 / bande-annonce officielle Garena).",
        `Lieu choisi sur la carte Bermuda : ${safeLocation}${safeDesc ? ` (${safeDesc})` : ""}.`,
        `Accessoires 3D actifs : ${accessoryList.length ? accessoryList.join(", ") : "équipement tactique de base"}.`,
        `Éclairage actuel : ${safeLighting}. Caméra : ${safeCamera}. Pose : ${safePose}. Format : ${safeAspect}, durée ${safeDuration}s.`,
        safeIdea ? `Idée du créateur : ${safeIdea}.` : "",
        characterImage
          ? "Une photo du personnage importé est fournie ci-joint : analyse son style visuel, ses couleurs dominantes, son attitude et adapte la mise en scène 3D à ce personnage."
          : "Aucune photo n'est fournie pour l'instant : propose une direction héroïque polyvalente.",
        "Réponds strictement selon le schéma JSON demandé. Les champs français doivent être percutants et concis. Le champ externalVideoPrompt doit être un prompt anglais ultra-détaillé prêt à copier dans Sora 2, Veo ou Runway.",
      ]
        .filter(Boolean)
        .join("\n");

      const parsedImage = characterImage ? parseDataUrl(characterImage) : null;
      const inputContent = parsedImage
        ? [
            {
              type: "image" as const,
              mime_type: parsedImage.mimeType,
              data: parsedImage.data,
            },
            {
              type: "text" as const,
              text: promptText,
            },
          ]
        : promptText;

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        input: inputContent,
        store: false,
        system_instruction:
          "Produis uniquement des directions artistiques 3D Free Fire réalistes, dynamiques et exploitables immédiatement.",
        generation_config: {
          thinking_level: "low",
        },
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: {
            type: "object",
            properties: {
              title: {
                type: "string",
                description: "Titre court et percutant de la vidéo en français (max 5 mots).",
              },
              tagline: {
                type: "string",
                description: "Sous-titre incrusté dans la vidéo (ex: ROI DE CLOCK TOWER, max 5 mots).",
              },
              characterVibe: {
                type: "string",
                description: "Brève description du style/palette détecté sur le personnage (1 phrase en français).",
              },
              recommendedLighting: {
                type: "string",
                enum: ["sunset", "blue-zone", "storm", "tropical"],
              },
              recommendedCamera: {
                type: "string",
                enum: ["orbit", "slow-zoom", "action-sweep", "drone", "booyah-front"],
              },
              recommendedPose: {
                type: "string",
                enum: ["heroic", "combat", "booyah"],
              },
              recommendedArmorColor: {
                type: "string",
                enum: ["obsidian", "imperial-gold", "crimson-cobra", "glacial-blue", "emerald-viper"],
              },
              directorNotes: {
                type: "string",
                description: "Plan de montage et rythme caméra en 2 phrases courtes en français.",
              },
              externalVideoPrompt: {
                type: "string",
                description: "Ultra-detailed English cinematic prompt ready for Sora 2, Veo, Kling or Runway matching the character, Bermuda location, accessories, lighting, camera movement and aspect ratio.",
              },
            },
            required: [
              "title",
              "tagline",
              "characterVibe",
              "recommendedLighting",
              "recommendedCamera",
              "recommendedPose",
              "recommendedArmorColor",
              "directorNotes",
              "externalVideoPrompt",
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        res.status(502).json({ error: "Le réalisateur IA n'a renvoyé aucune proposition." });
        return;
      }

      const direction = JSON.parse(raw);
      res.json({ direction });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Erreur interne lors de la direction de scène.";
      console.error("Error in /api/direct-scene:", message);
      const status =
        /429|RESOURCE_EXHAUSTED/i.test(message)
          ? 429
          : /403|PERMISSION_DENIED|API_KEY_INVALID/i.test(message)
            ? 403
            : 500;
      res.status(status).json({
        error:
          status === 429
            ? "Quota temporairement atteint pour le réalisateur IA. Réessayez dans quelques instants."
            : status === 403
              ? "Clé API invalide ou refusée. Vérifiez la configuration dans Settings > Secrets."
              : "Impossible de générer la direction de scène pour le moment.",
      });
    }
  });

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    const assetsPath = path.resolve(distPath, "src/assets");
    if (fs.existsSync(assetsPath)) {
      app.use("/src/assets", express.static(assetsPath));
    }
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.resolve(distPath, "index.html"));
    });
  }

  app.listen(port, "0.0.0.0", () => {
    console.log(`Bermuda Cut server listening on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
