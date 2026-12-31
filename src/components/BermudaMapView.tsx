import { ArrowRight, MapPin } from "lucide-react";
import {
  BERMUDA_LOCATIONS,
  BERMUDA_MAP_IMAGE,
  LIGHTING_PRESETS,
  type BermudaLocationId,
} from "../data/bermuda";

interface BermudaMapViewProps {
  selectedId: BermudaLocationId;
  onSelect: (id: BermudaLocationId) => void;
  onOpenStudio: () => void;
}

export function BermudaMapView({
  selectedId,
  onSelect,
  onOpenStudio,
}: BermudaMapViewProps) {
  const selected =
    BERMUDA_LOCATIONS.find((loc) => loc.id === selectedId) ?? BERMUDA_LOCATIONS[0];
  const defaultLightLabel =
    LIGHTING_PRESETS.find((p) => p.id === selected.defaultLighting)?.name ??
    selected.defaultLighting;

  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 py-6 lg:px-8 lg:py-8">
      <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
            Carte Bermuda
          </h1>
          <p className="mt-1 text-sm text-[#8E9AAF]">
            Sélectionnez un point de largage pour charger instantanément son décor 3D dans le studio.
          </p>
        </div>
        <div className="text-xs text-[#8E9AAF] tabular-nums">
          <span>12 zones jouables</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>Actif : {selected.name}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* Interactive Overhead Map */}
        <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0F141D] lg:col-span-7">
          <div className="relative aspect-square w-full bg-gradient-to-br from-[#0c2235] via-[#102b3f] to-[#0a1824]">
            <img
              src={BERMUDA_MAP_IMAGE}
              alt="Carte tactique Bermuda vue du dessus"
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090C12]/40 via-transparent to-[#090C12]/25" />

            {BERMUDA_LOCATIONS.map((loc) => {
              const isActive = loc.id === selectedId;
              return (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => onSelect(loc.id)}
                  style={{ left: `${loc.mapX}%`, top: `${loc.mapY}%` }}
                  aria-label={`Choisir ${loc.name}`}
                  className={`group absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B1A] rounded-md transition-transform duration-150 ${
                    isActive ? "z-20 scale-110" : "z-10 hover:z-20 hover:scale-105"
                  }`}
                >
                  <span
                    className={`flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-1 text-[11px] font-semibold tracking-tight transition-colors ${
                      isActive
                        ? "bg-[#FF6B1A] text-[#090C12] shadow-lg shadow-black/50"
                        : "bg-[#090C12]/88 text-white border border-white/20 group-hover:border-[#FF6B1A]"
                    }`}
                  >
                    <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                    <span>{loc.name}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Location Inspector & List */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="rounded-xl border border-white/10 bg-[#111620] p-6">
            <div className="text-xs font-medium text-[#8E9AAF]">
              <span>Zone sélectionnée</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{selected.zoneLabel}</span>
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-white">
              {selected.name}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#CBD5E1]">
              {selected.description}
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#8E9AAF]">
              <span>Ambiance conseillée : {defaultLightLabel}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">
                {selected.mapX}%, {selected.mapY}%
              </span>
            </div>
            <button
              type="button"
              onClick={onOpenStudio}
              className="mt-5 inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[#FF6B1A] px-5 py-2.5 text-sm font-semibold text-[#090C12] transition-colors hover:bg-[#ff7f38] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B1A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#111620] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Filmer à {selected.name}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="flex-1 rounded-xl border border-white/10 bg-[#111620] p-4">
            <div className="mb-3 px-2 text-xs font-medium text-[#8E9AAF]">
              Toutes les zones de Bermuda
            </div>
            <div className="grid max-h-[360px] grid-cols-1 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-1">
              {BERMUDA_LOCATIONS.map((loc) => {
                const active = loc.id === selectedId;
                return (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => onSelect(loc.id)}
                    className={`flex min-h-[44px] w-full items-center justify-between rounded-lg px-3 py-2 text-left transition-colors cursor-pointer ${
                      active
                        ? "bg-[#FF6B1A]/15 text-white border border-[#FF6B1A]/60"
                        : "border border-transparent text-[#CBD5E1] hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold">{loc.name}</div>
                      <div className="truncate text-xs text-[#8E9AAF]">{loc.zoneLabel}</div>
                    </div>
                    <span
                      className="ml-3 h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: loc.accentColor }}
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
