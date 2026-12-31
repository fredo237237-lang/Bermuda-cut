import { useState } from "react";
import { ArrowRight, Check, RotateCcw } from "lucide-react";
import {
  ACCESSORIES,
  ACCESSORY_CATEGORIES,
  DEFAULT_ACCESSORIES,
  type AccessoryCategory,
} from "../data/bermuda";

interface AccessoriesViewProps {
  activeIds: string[];
  onToggle: (id: string) => void;
  onReset: () => void;
  onOpenStudio: () => void;
}

export function AccessoriesView({
  activeIds,
  onToggle,
  onReset,
  onOpenStudio,
}: AccessoriesViewProps) {
  const [category, setCategory] = useState<AccessoryCategory>("weapons");

  const visibleItems = ACCESSORIES.filter((item) => item.category === category);

  return (
    <section className="mx-auto w-full max-w-[1280px] px-5 py-6 lg:px-8 lg:py-8">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
            Accessoires 3D
          </h1>
          <p className="mt-1 text-sm text-[#8E9AAF]">
            Composez votre équipement : chaque choix s'affiche aussitôt en 3D autour de votre personnage.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-[#8E9AAF] tabular-nums">
            {activeIds.length} actif{activeIds.length > 1 ? "s" : ""}
          </span>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/12 px-3.5 py-2 text-xs font-medium text-[#CBD5E1] transition-colors hover:bg-white/5 hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Par défaut ({DEFAULT_ACCESSORIES.length})</span>
          </button>
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#FF6B1A] px-4 py-2 text-xs font-semibold text-[#090C12] transition-colors hover:bg-[#ff7f38] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Voir dans le Studio</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="mb-6 flex flex-wrap items-center gap-1.5 rounded-lg bg-[#111620] p-1 border border-white/10 w-fit">
        {ACCESSORY_CATEGORIES.map((cat) => {
          const active = cat.id === category;
          const count = ACCESSORIES.filter(
            (a) => a.category === cat.id && activeIds.includes(a.id)
          ).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`min-h-[38px] rounded-md px-4 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? "bg-[#FF6B1A] text-[#090C12]"
                  : "text-[#CBD5E1] hover:bg-white/5 hover:text-white"
              }`}
            >
              {cat.label}
              {count > 0 ? ` (${count})` : ""}
            </button>
          );
        })}
      </div>

      {/* Grid of Accessories */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visibleItems.map((item) => {
          const isActive = activeIds.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onToggle(item.id)}
              aria-pressed={isActive}
              className={`flex min-h-[108px] flex-col justify-between rounded-xl border p-5 text-left transition-colors cursor-pointer ${
                isActive
                  ? "border-[#FF6B1A] bg-[#FF6B1A]/10"
                  : "border-white/10 bg-[#111620] hover:border-white/25"
              }`}
            >
              <div className="flex w-full items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="h-3 w-3 shrink-0 rounded-sm"
                    style={{ backgroundColor: item.accentHex }}
                    aria-hidden="true"
                  />
                  <h2 className="truncate font-display text-lg font-semibold text-white">
                    {item.name}
                  </h2>
                </div>
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition-colors ${
                    isActive
                      ? "border-[#FF6B1A] bg-[#FF6B1A] text-[#090C12]"
                      : "border-white/20 text-transparent"
                  }`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2">
                <p className="text-sm text-[#8E9AAF]">{item.shortDesc}</p>
                {item.exclusiveGroup && (
                  <span className="shrink-0 text-[11px] font-medium text-[#8E9AAF]">
                    {item.exclusiveGroup === "primary-weapon" ? "1 arme" : "1 véhicule"}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Currently Equipped Summary Strip */}
      <div className="mt-8 border-t border-white/10 pt-5">
        <div className="text-xs font-medium text-[#8E9AAF] mb-2">
          Équipement actif dans la scène 3D
        </div>
        {activeIds.length === 0 ? (
          <p className="text-sm text-[#8E9AAF]">
            Aucun accessoire sélectionné. Choisissez au moins une arme ou un effet ci-dessus.
          </p>
        ) : (
          <p className="text-sm leading-relaxed text-[#E2E8F0]">
            {activeIds
              .map((id) => ACCESSORIES.find((a) => a.id === id)?.name)
              .filter(Boolean)
              .join("  ·  ")}
          </p>
        )}
      </div>
    </section>
  );
}
