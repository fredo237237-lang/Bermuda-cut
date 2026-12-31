import type { AspectRatioId, QualityId } from "../data/bermuda";

export interface RecordVideoOptions {
  sourceCanvas: HTMLCanvasElement;
  durationSec: number;
  aspectRatio: AspectRatioId;
  quality: QualityId;
  title: string;
  tagline: string;
  locationName: string;
  characterPhotoUrl?: string | null;
  includeAudio?: boolean;
  onProgress: (ratio: number) => void;
}

export interface RecordedVideoResult {
  blob: Blob;
  blobUrl: string;
  mimeType: string;
  fileSizeBytes: number;
  thumbnailDataUrl: string;
  duration: number;
  fileExtension: "webm" | "mp4";
}

function getOutputDimensions(aspectRatio: AspectRatioId, quality: QualityId) {
  if (aspectRatio === "9:16") {
    return quality === "1080p" ? { width: 1080, height: 1920 } : { width: 720, height: 1280 };
  }
  return quality === "1080p" ? { width: 1920, height: 1080 } : { width: 1280, height: 720 };
}

function pickSupportedMimeType(): { mimeType: string; ext: "webm" | "mp4" } {
  const candidates: { mimeType: string; ext: "webm" | "mp4" }[] = [
    { mimeType: "video/webm;codecs=vp9,opus", ext: "webm" },
    { mimeType: "video/webm;codecs=vp8,opus", ext: "webm" },
    { mimeType: "video/webm;codecs=vp9", ext: "webm" },
    { mimeType: "video/webm;codecs=vp8", ext: "webm" },
    { mimeType: "video/webm", ext: "webm" },
    { mimeType: "video/mp4", ext: "mp4" },
  ];
  for (const c of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: "video/webm", ext: "webm" };
}

function createCinematicAudioTrack(durationSec: number): {
  stream: MediaStream | null;
  cleanup: () => void;
} {
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return { stream: null, cleanup: () => {} };

    const ctx = new AudioCtx();
    const dest = ctx.createMediaStreamDestination();
    const master = ctx.createGain();
    master.gain.value = 0.28;
    master.connect(dest);

    const now = ctx.currentTime;

    // 1. Opening sub-bass impact drop
    const subOsc = ctx.createOscillator();
    const subGain = ctx.createGain();
    subOsc.type = "sine";
    subOsc.frequency.setValueAtTime(115, now);
    subOsc.frequency.exponentialRampToValueAtTime(36, now + 1.1);
    subGain.gain.setValueAtTime(0.001, now);
    subGain.gain.linearRampToValueAtTime(0.85, now + 0.06);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.6);
    subOsc.connect(subGain);
    subGain.connect(master);
    subOsc.start(now);
    subOsc.stop(now + 1.65);

    // 2. Rhythmic tactical pulse beats
    const beatInterval = 0.5;
    for (let t = 0.5; t < durationSec - 1.1; t += beatInterval) {
      const kick = ctx.createOscillator();
      const kGain = ctx.createGain();
      kick.type = "triangle";
      kick.frequency.setValueAtTime(125, now + t);
      kick.frequency.exponentialRampToValueAtTime(42, now + t + 0.14);
      kGain.gain.setValueAtTime(0.32, now + t);
      kGain.gain.exponentialRampToValueAtTime(0.001, now + t + 0.2);
      kick.connect(kGain);
      kGain.connect(master);
      kick.start(now + t);
      kick.stop(now + t + 0.22);
    }

    // 3. Atmospheric synth drone pad
    const pad1 = ctx.createOscillator();
    const pad2 = ctx.createOscillator();
    const padFilter = ctx.createBiquadFilter();
    const padGain = ctx.createGain();
    pad1.type = "sawtooth";
    pad2.type = "sawtooth";
    pad1.frequency.value = 110; // A2
    pad2.frequency.value = 164.81; // E3
    padFilter.type = "lowpass";
    padFilter.frequency.setValueAtTime(240, now);
    padFilter.frequency.linearRampToValueAtTime(520, now + durationSec * 0.72);
    padFilter.frequency.linearRampToValueAtTime(340, now + durationSec);
    padGain.gain.setValueAtTime(0.001, now);
    padGain.gain.linearRampToValueAtTime(0.11, now + 0.8);
    padGain.gain.setValueAtTime(0.11, now + Math.max(0.85, durationSec - 0.6));
    padGain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
    pad1.connect(padFilter);
    pad2.connect(padFilter);
    padFilter.connect(padGain);
    padGain.connect(master);
    pad1.start(now);
    pad2.start(now);
    pad1.stop(now + durationSec + 0.1);
    pad2.stop(now + durationSec + 0.1);

    // 4. Victory finale chord for Booyah moment
    const finaleStart = Math.max(1.2, durationSec - 1.5);
    for (const freq of [220, 277.18, 329.63, 440]) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.001, now + finaleStart);
      gain.gain.linearRampToValueAtTime(0.14, now + finaleStart + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);
      osc.connect(gain);
      gain.connect(master);
      osc.start(now + finaleStart);
      osc.stop(now + durationSec + 0.08);
    }

    return {
      stream: dest.stream,
      cleanup: () => {
        ctx.close().catch(() => {});
      },
    };
  } catch {
    return { stream: null, cleanup: () => {} };
  }
}

export async function recordCanvasVideo(
  opts: RecordVideoOptions
): Promise<RecordedVideoResult> {
  if (typeof MediaRecorder === "undefined") {
    throw new Error("Votre navigateur ne prend pas en charge l'enregistrement vidéo direct.");
  }

  const { width, height } = getOutputDimensions(opts.aspectRatio, opts.quality);
  const { mimeType, ext } = pickSupportedMimeType();

  const compCanvas = document.createElement("canvas");
  compCanvas.width = width;
  compCanvas.height = height;
  const ctx = compCanvas.getContext("2d");
  if (!ctx) throw new Error("Impossible d'initialiser le moteur de rendu vidéo.");

  // Preload optional character photo for subtle corner emblem
  let badgeImg: HTMLImageElement | null = null;
  if (opts.characterPhotoUrl) {
    badgeImg = await new Promise<HTMLImageElement | null>((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = opts.characterPhotoUrl!;
    });
  }

  const drawCompositeFrame = (elapsedSec: number) => {
    const progress = Math.min(1, elapsedSec / opts.durationSec);
    const sw = opts.sourceCanvas.width;
    const sh = opts.sourceCanvas.height;

    // Cover-crop WebGL canvas cleanly into target video dimensions
    const srcAspect = sw / Math.max(1, sh);
    const dstAspect = width / height;
    let drawW = width;
    let drawH = height;
    let offsetX = 0;
    let offsetY = 0;

    if (srcAspect > dstAspect) {
      drawH = height;
      drawW = height * srcAspect;
      offsetX = (width - drawW) / 2;
    } else {
      drawW = width;
      drawH = width / srcAspect;
      offsetY = (height - drawH) / 2;
    }

    ctx.fillStyle = "#090C12";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(opts.sourceCanvas, offsetX, offsetY, drawW, drawH);

    // Subtle cinematic top/bottom vignette for readable overlays
    const topGrad = ctx.createLinearGradient(0, 0, 0, height * 0.22);
    topGrad.addColorStop(0, "rgba(0,0,0,0.62)");
    topGrad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = topGrad;
    ctx.fillRect(0, 0, width, height * 0.22);

    const botGrad = ctx.createLinearGradient(0, height * 0.72, 0, height);
    botGrad.addColorStop(0, "rgba(0,0,0,0)");
    botGrad.addColorStop(1, "rgba(0,0,0,0.78)");
    ctx.fillStyle = botGrad;
    ctx.fillRect(0, height * 0.72, width, height * 0.28);

    // Smooth opening flash fade
    if (elapsedSec < 0.35) {
      const a = 1 - elapsedSec / 0.35;
      ctx.fillStyle = `rgba(0,0,0,${a * 0.75})`;
      ctx.fillRect(0, 0, width, height);
    }

    // Subtle scale unit matching output size
    const u = Math.min(width, height) / 720;

    // Top-left location label
    ctx.save();
    ctx.fillStyle = "#ff6b1a";
    ctx.fillRect(42 * u, 48 * u, 6 * u, 44 * u);
    ctx.fillStyle = "rgba(255,255,255,0.78)";
    ctx.font = `600 ${Math.round(18 * u)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.textAlign = "left";
    ctx.fillText("BERMUDA MAP", 60 * u, 66 * u);
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${Math.round(28 * u)}px 'Chakra Petch', sans-serif`;
    ctx.fillText(opts.locationName.toUpperCase(), 60 * u, 94 * u);
    ctx.restore();

    // Optional imported character portrait corner badge
    if (badgeImg) {
      ctx.save();
      const bSize = 68 * u;
      const bx = width - 42 * u - bSize;
      const by = 42 * u;
      ctx.beginPath();
      ctx.arc(bx + bSize / 2, by + bSize / 2, bSize / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(badgeImg, bx, by, bSize, bSize);
      ctx.restore();

      ctx.strokeStyle = "#ff6b1a";
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.arc(bx + bSize / 2, by + bSize / 2, bSize / 2, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Bottom title & tagline
    const titleAlpha =
      progress < 0.08 ? progress / 0.08 : progress > 0.9 ? 1 : 0.95;
    ctx.save();
    ctx.globalAlpha = titleAlpha;
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffffff";
    ctx.font = `700 ${Math.round(44 * u)}px 'Chakra Petch', sans-serif`;
    ctx.fillText((opts.title || opts.locationName).toUpperCase(), width / 2, height - 102 * u);

    ctx.fillStyle = "#ffb380";
    ctx.font = `600 ${Math.round(22 * u)}px 'Plus Jakarta Sans', sans-serif`;
    ctx.fillText(opts.tagline.toUpperCase(), width / 2, height - 66 * u);
    ctx.restore();

    // Finale BOOYAH! card during last 1.5s
    if (elapsedSec > opts.durationSec - 1.5) {
      const fRatio = Math.min(1, (elapsedSec - (opts.durationSec - 1.5)) / 0.35);
      ctx.save();
      ctx.globalAlpha = fRatio;
      ctx.textAlign = "center";
      ctx.fillStyle = "#ff6b1a";
      ctx.font = `700 ${Math.round(88 * u)}px 'Chakra Petch', sans-serif`;
      ctx.fillText("BOOYAH!", width / 2, height * 0.48);
      ctx.restore();
    }

    // Crisp slim progress bar along bottom edge
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.fillRect(0, height - 5 * u, width, 5 * u);
    ctx.fillStyle = "#ff6b1a";
    ctx.fillRect(0, height - 5 * u, width * progress, 5 * u);
  };

  // Draw frame 0 first so captureStream starts cleanly
  drawCompositeFrame(0);
  const thumbnailDataUrl = compCanvas.toDataURL("image/jpeg", 0.78);

  const canvasStream = compCanvas.captureStream(30);
  const audio = opts.includeAudio !== false ? createCinematicAudioTrack(opts.durationSec) : { stream: null, cleanup: () => {} };

  const tracks: MediaStreamTrack[] = [...canvasStream.getVideoTracks()];
  if (audio.stream) {
    tracks.push(...audio.stream.getAudioTracks());
  }
  const combinedStream = new MediaStream(tracks);

  const chunks: BlobPart[] = [];
  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond: opts.quality === "1080p" ? 6_500_000 : 3_800_000,
  });

  return new Promise<RecordedVideoResult>((resolve, reject) => {
    let rafId = 0;
    const startTime = performance.now();

    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onerror = () => {
      cancelAnimationFrame(rafId);
      audio.cleanup();
      reject(new Error("Échec de l'encodage vidéo dans le navigateur."));
    };

    recorder.onstop = () => {
      cancelAnimationFrame(rafId);
      audio.cleanup();
      canvasStream.getTracks().forEach((t) => t.stop());
      const blob = new Blob(chunks, { type: mimeType });
      const blobUrl = URL.createObjectURL(blob);
      opts.onProgress(1);
      resolve({
        blob,
        blobUrl,
        mimeType,
        fileSizeBytes: blob.size,
        thumbnailDataUrl,
        duration: opts.durationSec,
        fileExtension: ext,
      });
    };

    recorder.start(150);

    const step = () => {
      const elapsedSec = (performance.now() - startTime) / 1000;
      drawCompositeFrame(elapsedSec);
      opts.onProgress(Math.min(0.99, elapsedSec / opts.durationSec));
      if (elapsedSec >= opts.durationSec) {
        if (recorder.state !== "inactive") recorder.stop();
        return;
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  });
}
