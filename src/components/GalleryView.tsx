import { useState } from "react";
import { Check, Copy, Download, Play, Trash2, Video } from "lucide-react";
import { STUDIO_HERO_BANNER, type ExportedVideo } from "../data/bermuda";

interface GalleryViewProps {
  videos: ExportedVideo[];
  onDelete: (id: string) => void;
  onCreateNew: () => void;
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "—";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(1)} Mo` : `${Math.max(1, Math.round(bytes / 1024))} Ko`;
}

export function GalleryView({
  videos,
  onDelete,
  onCreateNew,
}: GalleryViewProps) {
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopyPrompt = (id: string, prompt: string) => {
    navigator.clipboard?.writeText(prompt).catch(() => {});
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
  };

  const activeVideo = videos.find((v) => v.id === playingId) ?? null;

  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 py-6 lg:px-8 lg:py-8">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
            Mes Vidéos
          </h1>
          <p className="mt-1 text-sm text-[#8E9AAF]">
            Retrouvez vos vidéos exportées pendant cette session et vos prompts Sora 2 prêts à copier.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg bg-[#FF6B1A] px-4 py-2 text-xs font-semibold text-[#090C12] transition-colors hover:bg-[#ff7f38] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Video className="h-4 w-4" aria-hidden="true" />
          <span>Nouvelle vidéo</span>
        </button>
      </div>

      {videos.length === 0 ? (
        <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#111620]">
          <div className="relative aspect-[16/7] min-h-[280px] w-full">
            <img
              src={STUDIO_HERO_BANNER}
              alt="Aperçu cinématique de Peak sur Bermuda"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#090C12] via-[#090C12]/72 to-[#090C12]/35" />
            <div className="absolute inset-0 flex flex-col items-start justify-end p-6 sm:p-10">
              <h2 className="font-display text-2xl font-bold text-white sm:text-3xl">
                Aucune vidéo exportée pour le moment
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#CBD5E1]">
                Importez la photo de votre personnage, choisissez votre lieu sur Bermuda et cliquez sur Exporter la vidéo pour générer votre premier clip HD.
              </p>
              <button
                type="button"
                onClick={onCreateNew}
                className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#FF6B1A] px-5 py-2.5 text-sm font-semibold text-[#090C12] transition-colors hover:bg-[#ff7f38] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Créer ma première vidéo</span>
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {videos.map((v) => {
            const canPlay = Boolean(v.blobUrl);
            const ext = v.mimeType.includes("mp4") ? "mp4" : "webm";
            return (
              <article
                key={v.id}
                className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#111620]"
              >
                <div className="relative aspect-video w-full bg-[#090C12]">
                  {v.thumbnailDataUrl ? (
                    <img
                      src={v.thumbnailDataUrl}
                      alt={v.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#8E9AAF]">
                      <Video className="h-8 w-8" aria-hidden="true" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  {canPlay && (
                    <button
                      type="button"
                      onClick={() => setPlayingId(v.id)}
                      aria-label={`Lire ${v.title}`}
                      className="absolute inset-0 flex items-center justify-center text-white transition-transform hover:scale-105 cursor-pointer"
                    >
                      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#FF6B1A] text-[#090C12] shadow-lg">
                        <Play className="h-5 w-5 fill-current ml-0.5" aria-hidden="true" />
                      </span>
                    </button>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <div className="text-xs text-[#8E9AAF] tabular-nums">
                    <span>{v.locationName}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{v.aspectRatio}</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{v.duration}s</span>
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    <span>{formatBytes(v.fileSizeBytes)}</span>
                  </div>
                  <h2 className="mt-1.5 font-display text-lg font-semibold text-white truncate">
                    {v.title}
                  </h2>
                  <p className="text-xs text-[#FFB380] truncate">{v.tagline}</p>

                  <div className="mt-4 flex flex-wrap items-center gap-2 pt-3 border-t border-white/8">
                    {canPlay ? (
                      <a
                        href={v.blobUrl}
                        download={`bermuda-cut-${v.locationName.toLowerCase().replace(/\s+/g, "-")}.${ext}`}
                        className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#FF6B1A] px-3 py-1.5 text-xs font-semibold text-[#090C12] transition-colors hover:bg-[#ff7f38] whitespace-nowrap"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Télécharger</span>
                      </a>
                    ) : (
                      <span className="flex-1 text-xs text-[#8E9AAF]">
                        Session précédente (re-exportez pour relire)
                      </span>
                    )}

                    {v.externalPrompt && (
                      <button
                        type="button"
                        onClick={() => handleCopyPrompt(v.id, v.externalPrompt!)}
                        title="Copier le prompt Sora 2"
                        className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border border-white/12 px-2.5 py-1.5 text-xs text-[#CBD5E1] transition-colors hover:bg-white/5 hover:text-white cursor-pointer"
                      >
                        {copiedId === v.id ? (
                          <Check className="h-3.5 w-3.5 text-[#34D399]" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDelete(v.id)}
                      aria-label={`Supprimer ${v.title}`}
                      className="inline-flex min-h-[38px] items-center justify-center rounded-lg border border-white/12 px-2.5 py-1.5 text-xs text-[#8E9AAF] transition-colors hover:border-[#EF4444]/60 hover:text-[#EF4444] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Playback Modal */}
      {activeVideo && activeVideo.blobUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4"
          onClick={() => setPlayingId(null)}
        >
          <div
            className="w-full max-w-3xl overflow-hidden rounded-xl border border-white/15 bg-[#111620]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
              <div>
                <h3 className="font-display text-lg font-bold text-white">
                  {activeVideo.title}
                </h3>
                <p className="text-xs text-[#8E9AAF]">
                  {activeVideo.locationName} · {activeVideo.aspectRatio} · {activeVideo.resolution}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPlayingId(null)}
                className="min-h-[38px] rounded-lg border border-white/12 px-3.5 text-xs font-medium text-white hover:bg-white/5 cursor-pointer"
              >
                Fermer
              </button>
            </div>
            <div className="bg-black flex items-center justify-center">
              <video
                src={activeVideo.blobUrl}
                controls
                autoPlay
                className="max-h-[68vh] w-full"
              />
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
