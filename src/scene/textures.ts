import * as THREE from "three";

function configureColorTexture(
  tex: THREE.CanvasTexture,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1
): THREE.CanvasTexture {
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = Math.max(1, Math.min(8, anisotropy));
  if (repeatX > 1 || repeatY > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  } else {
    tex.wrapS = THREE.ClampToEdgeWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
  }
  tex.needsUpdate = true;
  return tex;
}

export function createGroundTexture(
  baseHex: string,
  biome: string,
  anisotropy: number
): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, size, size);

  const isUrban = biome === "urban" || biome === "industrial" || biome === "airfield" || biome === "dock";

  // Subtle noise speckles
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = Math.random() * (isUrban ? 2.2 : 3.4) + 0.5;
    const shade = Math.random() > 0.5 ? "rgba(255,255,255,0.045)" : "rgba(0,0,0,0.08)";
    ctx.fillStyle = shade;
    ctx.fillRect(x, y, r, r);
  }

  if (isUrban) {
    ctx.strokeStyle = "rgba(0,0,0,0.22)";
    ctx.lineWidth = 2;
    const step = 128;
    for (let i = 0; i <= size; i += step) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(size, i);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.lineWidth = 1;
    for (let i = 64; i < size; i += 128) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, size);
      ctx.stroke();
    }
  } else {
    // Organic patches for grass / sand / rock
    for (let i = 0; i < 90; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const rad = Math.random() * 44 + 14;
      const grad = ctx.createRadialGradient(x, y, 2, x, y, rad);
      const bright = Math.random() > 0.5;
      grad.addColorStop(0, bright ? "rgba(255,245,200,0.06)" : "rgba(10,14,10,0.12)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return configureColorTexture(new THREE.CanvasTexture(canvas), anisotropy, 10, 10);
}

export function createSkyGradientTexture(
  topHex: string,
  bottomHex: string
): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.48, topHex);
  grad.addColorStop(0.76, bottomHex);
  grad.addColorStop(1, bottomHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 512);

  // Subtle horizon glow band
  const glow = ctx.createLinearGradient(0, 290, 0, 410);
  glow.addColorStop(0, "rgba(255,255,255,0)");
  glow.addColorStop(0.5, "rgba(255,215,170,0.14)");
  glow.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 290, 64, 120);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    12,
    size / 2,
    size / 2,
    size / 2
  );
  grad.addColorStop(0, "rgba(0,0,0,0.72)");
  grad.addColorStop(0.45, "rgba(0,0,0,0.34)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

export function createClockFaceTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  ctx.fillStyle = "#1d222b";
  ctx.fillRect(0, 0, size, size);

  ctx.beginPath();
  ctx.arc(128, 128, 114, 0, Math.PI * 2);
  ctx.fillStyle = "#ebe4d2";
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = "#3a3228";
  ctx.stroke();

  // Hour ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.save();
    ctx.translate(128, 128);
    ctx.rotate(a);
    ctx.fillStyle = "#1f242b";
    ctx.fillRect(-4, -104, 8, i % 3 === 0 ? 22 : 12);
    ctx.restore();
  }

  // Hands
  ctx.strokeStyle = "#16191e";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(128, 66);
  ctx.stroke();

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(128, 128);
  ctx.lineTo(182, 146);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(128, 128, 9, 0, Math.PI * 2);
  ctx.fillStyle = "#b45309";
  ctx.fill();

  return configureColorTexture(new THREE.CanvasTexture(canvas), anisotropy);
}

export function createGlooTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, 0, size);
  grad.addColorStop(0, "#d8f3ff");
  grad.addColorStop(0.5, "#5cc2f2");
  grad.addColorStop(1, "#1e6fa3");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  // Geometric icy cracks & facets
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 28; i++) {
    ctx.beginPath();
    const x1 = Math.random() * size;
    const y1 = Math.random() * size;
    ctx.moveTo(x1, y1);
    ctx.lineTo(x1 + (Math.random() - 0.5) * 140, y1 + (Math.random() - 0.5) * 140);
    ctx.lineTo(x1 + (Math.random() - 0.5) * 180, y1 + (Math.random() - 0.5) * 180);
    ctx.stroke();
  }

  // Hex border markings
  ctx.strokeStyle = "rgba(12,74,110,0.4)";
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, size - 20, size - 20);

  return configureColorTexture(new THREE.CanvasTexture(canvas), anisotropy);
}

export function createBooyahBannerTexture(
  tagline: string,
  anisotropy: number
): THREE.CanvasTexture {
  const w = 512;
  const h = 192;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d")!;

  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#19110a");
  grad.addColorStop(0.5, "#2b160a");
  grad.addColorStop(1, "#121016");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  ctx.strokeStyle = "#ff6b1a";
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, w - 16, h - 16);

  ctx.fillStyle = "#ff8533";
  ctx.font = "700 76px 'Chakra Petch', sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("BOOYAH!", w / 2, 82);

  ctx.fillStyle = "#f8fafc";
  ctx.font = "600 26px 'Plus Jakarta Sans', sans-serif";
  const safeTag = (tagline || "BERMUDA CHAMPION").toUpperCase().slice(0, 26);
  ctx.fillText(safeTag, w / 2, 140);

  return configureColorTexture(new THREE.CanvasTexture(canvas), anisotropy);
}

export function createDefaultPortraitTexture(anisotropy: number): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;

  const bg = ctx.createLinearGradient(0, 0, size, size);
  bg.addColorStop(0, "#1e293b");
  bg.addColorStop(0.55, "#111827");
  bg.addColorStop(1, "#3b1c0e");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, size, size);

  // Subtle geometric tactical reticle behind silhouette
  ctx.strokeStyle = "rgba(255,107,26,0.28)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(256, 224, 150, 0, Math.PI * 2);
  ctx.stroke();

  // Head silhouette
  ctx.fillStyle = "#0f172a";
  ctx.beginPath();
  ctx.arc(256, 210, 74, 0, Math.PI * 2);
  ctx.fill();

  // Shoulders silhouette
  ctx.beginPath();
  ctx.moveTo(100, 512);
  ctx.quadraticCurveTo(130, 320, 256, 308);
  ctx.quadraticCurveTo(382, 320, 412, 512);
  ctx.closePath();
  ctx.fill();

  // Glowing visor band
  ctx.fillStyle = "#ff6b1a";
  ctx.fillRect(198, 198, 116, 16);

  ctx.fillStyle = "rgba(255,255,255,0.82)";
  ctx.font = "700 28px 'Chakra Petch', sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("VOTRE PHOTO", 256, 442);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.font = "500 18px 'Plus Jakarta Sans', sans-serif";
  ctx.fillText("Importez un portrait 3D", 256, 474);

  return configureColorTexture(new THREE.CanvasTexture(canvas), anisotropy);
}

export function createCharacterPhotoTexture(
  dataUrl: string,
  anisotropy: number,
  mode: "face" | "card" = "card"
): Promise<THREE.CanvasTexture> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const targetW = mode === "face" ? 512 : 512;
      const targetH = mode === "face" ? 512 : 768;
      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d")!;

      ctx.fillStyle = "#10151f";
      ctx.fillRect(0, 0, targetW, targetH);

      // Cover crop keeping upper-center subject visible
      const imgAspect = img.width / img.height;
      const targetAspect = targetW / targetH;
      let drawW = targetW;
      let drawH = targetH;
      let offsetX = 0;
      let offsetY = 0;

      if (imgAspect > targetAspect) {
        drawH = targetH;
        drawW = targetH * imgAspect;
        offsetX = (targetW - drawW) / 2;
      } else {
        drawW = targetW;
        drawH = targetW / imgAspect;
        offsetY = (targetH - drawH) * 0.22; // Bias slightly toward face/head
      }

      ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

      // Subtle cinematic vignette
      const vig = ctx.createRadialGradient(
        targetW / 2,
        targetH * 0.42,
        targetW * 0.26,
        targetW / 2,
        targetH / 2,
        targetH * 0.72
      );
      vig.addColorStop(0, "rgba(0,0,0,0)");
      vig.addColorStop(1, "rgba(8,10,16,0.48)");
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, targetW, targetH);

      if (mode === "card") {
        ctx.strokeStyle = "rgba(255,107,26,0.8)";
        ctx.lineWidth = 10;
        ctx.strokeRect(5, 5, targetW - 10, targetH - 10);
      }

      resolve(configureColorTexture(new THREE.CanvasTexture(canvas), anisotropy));
    };
    img.onerror = () => reject(new Error("Impossible de charger la photo importée."));
    img.src = dataUrl;
  });
}

export function createParticleTexture(colorHex: string): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, "#ffffff");
  grad.addColorStop(0.35, colorHex);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
