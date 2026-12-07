import { useRef, useState } from 'react';
import { Check, Download, Lock, Sparkles, Upload, X } from 'lucide-react';
import {
  ACCESSORY_OPTIONS,
  BODY_SCALE_OPTIONS,
  EYE_STYLE_OPTIONS,
  HAIR_COLORS,
  OUTFIT_PRESETS,
  SHOE_STYLE_OPTIONS,
  SKIN_TONES,
} from '../data/maps';
import { SKIN_PRICES } from '../data/passes';
import { CharacterStyle, OutfitId } from '../types/game';

interface CustomizeSheetProps {
  open: boolean;
  style: CharacterStyle;
  unlockedSkins: OutfitId[];
  onChange: (next: CharacterStyle) => void;
  onExportSave: () => void;
  onImportSave: (rawJson: string) => boolean;
  onOpenShop: () => void;
  onClose: () => void;
}

export function CustomizeSheet({
  open,
  style,
  unlockedSkins,
  onChange,
  onExportSave,
  onImportSave,
  onOpenShop,
  onClose,
}: CustomizeSheetProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMsg, setBackupMsg] = useState<string | null>(null);

  if (!open) return null;

  const isFullSuit =
    style.outfit === 'street' ||
    style.outfit === 'ninja' ||
    style.outfit === 'cyber' ||
    style.outfit === 'crimson_flame' ||
    style.outfit === 'viper' ||
    style.outfit === 'galaxy' ||
    style.outfit === 'gold' ||
    style.outfit === 'arctic' ||
    style.outfit === 'void_walker' ||
    style.outfit === 'bunker_spec' ||
    style.outfit === 'aurora_spirit' ||
    style.outfit === 'mall_drip';

  const scaleMul =
    style.bodyScale === 'slim' ? 0.86 : style.bodyScale === 'pro' ? 1.18 : 1;

  const shoeBase =
    style.shoeStyle === 'gold'
      ? '#FBBF24'
      : style.shoeStyle === 'neon'
      ? '#0F172A'
      : style.shoeStyle === 'rocket'
      ? '#DC2626'
      : '#F8FAFC';
  const shoeAccent =
    style.shoeStyle === 'gold'
      ? '#FEF3C7'
      : style.shoeStyle === 'neon'
      ? '#22D3EE'
      : style.shoeStyle === 'rocket'
      ? '#FBBF24'
      : style.primaryColor;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg bg-slate-900 border-t sm:border border-slate-800 rounded-t-3xl sm:rounded-3xl p-5 pb-safe max-h-[90vh] overflow-y-auto text-slate-100 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 bg-slate-700 rounded-full mx-auto mb-4 sm:hidden" />

        <div className="flex items-center justify-between gap-4 mb-5">
          <h2 className="font-display text-xl font-bold text-white">Athlete & Gear</h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenShop();
              }}
              className="min-h-[40px] px-3 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/35 text-amber-300 text-xs font-bold flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Shop</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Live character SVG preview */}
        <div className="flex items-center justify-center bg-slate-950/70 border border-slate-800 rounded-2xl py-4 mb-5">
          <svg width="120" height="132" viewBox="0 0 110 132" aria-label="Athlete preview">
            {style.trail && (
              <path
                d="M 16 74 Q 36 78 52 72"
                fill="none"
                stroke={style.primaryColor}
                strokeWidth="4"
                strokeLinecap="round"
                opacity="0.4"
              />
            )}
            {style.scarf && (
              <path
                d="M 55 46 Q 40 53 26 57"
                fill="none"
                stroke={style.primaryColor}
                strokeWidth={5 * scaleMul}
                strokeLinecap="round"
              />
            )}
            <line x1="53" y1="74" x2="46" y2="98" stroke={style.secondaryColor} strokeWidth={9 * scaleMul} strokeLinecap="round" opacity="0.7" />
            <line x1="46" y1="98" x2="44" y2="116" stroke={isFullSuit ? style.secondaryColor : style.skinColor} strokeWidth={8 * scaleMul} strokeLinecap="round" opacity="0.7" />
            <line x1="57" y1="74" x2="62" y2="98" stroke={style.secondaryColor} strokeWidth={9 * scaleMul} strokeLinecap="round" />
            <line x1="62" y1="98" x2="64" y2="116" stroke={isFullSuit ? style.secondaryColor : style.skinColor} strokeWidth={8 * scaleMul} strokeLinecap="round" />
            <circle cx="44" cy="117" r={5 * scaleMul} fill={shoeBase} />
            <circle cx="64" cy="117" r={5 * scaleMul} fill={shoeBase} />
            <circle cx="66" cy="117" r={3 * scaleMul} fill={shoeAccent} />
            <line x1="55" y1="74" x2="55" y2="42" stroke={style.primaryColor} strokeWidth={15 * scaleMul} strokeLinecap="round" />
            <circle cx="55" cy="74" r={7.5 * scaleMul} fill={style.secondaryColor} />
            <line x1="55" y1="44" x2="36" y2="62" stroke={isFullSuit ? style.primaryColor : style.skinColor} strokeWidth={7.5 * scaleMul} strokeLinecap="round" />
            <line x1="55" y1="44" x2="75" y2="60" stroke={isFullSuit ? style.primaryColor : style.skinColor} strokeWidth={7.5 * scaleMul} strokeLinecap="round" />
            <circle cx="36" cy="62" r="4.5" fill={style.skinColor} />
            <circle cx="75" cy="60" r="4.5" fill={style.skinColor} />
            <circle cx="55" cy="24" r="11" fill={style.skinColor} />
            <path d="M 44 22 A 11 11 0 0 1 66 21 Z" fill={style.hairColor} />
            {(style.outfit === 'gold' || style.accessory === 'crown') && (
              <polygon points="48,14 51,7 55,13 59,7 62,14" fill="#FBBF24" />
            )}
            {style.accessory === 'halo' && (
              <ellipse cx="55" cy="9" rx="9" ry="2.8" fill="none" stroke="#5EEAD4" strokeWidth="2.4" />
            )}
            {style.accessory === 'headphones' && (
              <>
                <path d="M 43 23 A 12 12 0 0 1 67 23" fill="none" stroke="#334155" strokeWidth="3" />
                <circle cx="54" cy="24" r="4.2" fill={style.primaryColor} />
              </>
            )}
            {style.headband && (
              <>
                <rect x="44" y="18" width="22" height="4" rx="1.5" fill={style.primaryColor} />
                <line x1="44" y1="20" x2="35" y2="16" stroke={style.primaryColor} strokeWidth="3" strokeLinecap="round" />
                <line x1="44" y1="21" x2="36" y2="23" stroke={style.primaryColor} strokeWidth="2.5" strokeLinecap="round" />
              </>
            )}
            {style.accessory === 'visor' || style.outfit === 'cyber' ? (
              <rect
                x="56"
                y="21"
                width="9"
                height="3.8"
                rx="1"
                fill={style.outfit === 'void_walker' ? '#C084FC' : '#22D3EE'}
              />
            ) : style.accessory === 'glasses' ? (
              <rect x="56.5" y="21" width="7.5" height="3.6" rx="1" fill="#020617" stroke="#F8FAFC" strokeWidth="0.9" />
            ) : style.eyeStyle === 'glow' ? (
              <circle cx="60" cy="24" r="2.2" fill={style.outfit === 'void_walker' ? '#E879F9' : '#38BDF8'} />
            ) : style.eyeStyle === 'fierce' ? (
              <polygon points="57.5,21.5 63,23.2 59.5,25.2" fill="#0F172A" />
            ) : (
              <circle cx="60" cy="24" r="1.8" fill="#0F172A" />
            )}
          </svg>
        </div>

        {/* Outfits */}
        <div className="mb-5">
          <div className="text-xs font-medium text-slate-400 mb-2">Outfit & Skins</div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {OUTFIT_PRESETS.map((preset) => {
              const selected = style.outfit === preset.id;
              const unlocked = !preset.premium || unlockedSkins.includes(preset.id);
              const price = SKIN_PRICES[preset.id];
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    if (!unlocked) {
                      onClose();
                      onOpenShop();
                      return;
                    }
                    onChange({
                      ...style,
                      outfit: preset.id,
                      primaryColor: preset.primaryColor,
                      secondaryColor: preset.secondaryColor,
                      headband: preset.headband,
                    });
                  }}
                  className={`min-h-[44px] px-3 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
                    selected
                      ? 'bg-slate-800 border-orange-500 text-white'
                      : unlocked
                      ? 'bg-slate-950/60 border-slate-800 text-slate-300 hover:border-slate-700'
                      : 'bg-slate-950/40 border-slate-800/70 text-slate-500 hover:border-amber-500/40'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-4 h-4 rounded-full shrink-0 border border-white/20"
                      style={{ backgroundColor: preset.primaryColor }}
                    />
                    <span className="text-xs font-medium truncate">{preset.name}</span>
                  </div>
                  {!unlocked && (
                    <span className="flex items-center gap-0.5 text-[10px] font-mono-num text-amber-400 shrink-0">
                      <Lock className="w-3 h-3" />
                      {price}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Headgear & Accessories */}
        <div className="mb-5">
          <div className="text-xs font-medium text-slate-400 mb-2">Headgear & Accessories</div>
          <div className="grid grid-cols-3 gap-2">
            {ACCESSORY_OPTIONS.map((opt) => {
              const active = (style.accessory ?? 'none') === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onChange({ ...style, accessory: opt.id })}
                  className={`min-h-[42px] px-2.5 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-slate-800 border-orange-500 text-white'
                      : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Shoes & Build */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
          <div>
            <div className="text-xs font-medium text-slate-400 mb-2">Sneakers</div>
            <div className="grid grid-cols-2 gap-2">
              {SHOE_STYLE_OPTIONS.map((opt) => {
                const active = (style.shoeStyle ?? 'classic') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ ...style, shoeStyle: opt.id })}
                    className={`min-h-[40px] px-2.5 rounded-xl border text-xs font-medium transition-colors ${
                      active
                        ? 'bg-slate-800 border-orange-500 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-400 mb-2">Build & Eyes</div>
            <div className="grid grid-cols-3 gap-1.5 mb-2">
              {BODY_SCALE_OPTIONS.map((opt) => {
                const active = (style.bodyScale ?? 'athletic') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ ...style, bodyScale: opt.id })}
                    className={`min-h-[38px] px-2 rounded-xl border text-[11px] font-medium transition-colors ${
                      active
                        ? 'bg-slate-800 border-orange-500 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {EYE_STYLE_OPTIONS.map((opt) => {
                const active = (style.eyeStyle ?? 'dot') === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChange({ ...style, eyeStyle: opt.id })}
                    className={`min-h-[38px] px-2 rounded-xl border text-[11px] font-medium transition-colors ${
                      active
                        ? 'bg-slate-800 border-cyan-400 text-white'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Skin & Hair */}
        <div className="grid grid-cols-2 gap-4 mb-5">
          <div>
            <div className="text-xs font-medium text-slate-400 mb-2">Skin Tone</div>
            <div className="flex items-center gap-2 flex-wrap">
              {SKIN_TONES.map((tone) => (
                <button
                  key={tone}
                  type="button"
                  onClick={() => onChange({ ...style, skinColor: tone })}
                  aria-label="Select skin tone"
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-transform active:scale-95 ${
                    style.skinColor === tone ? 'border-orange-500 scale-105' : 'border-slate-700'
                  }`}
                  style={{ backgroundColor: tone }}
                >
                  {style.skinColor === tone && <Check className="w-4 h-4 text-slate-950" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="text-xs font-medium text-slate-400 mb-2">Hair Color</div>
            <div className="flex items-center gap-2 flex-wrap">
              {HAIR_COLORS.map((hair) => (
                <button
                  key={hair}
                  type="button"
                  onClick={() => onChange({ ...style, hairColor: hair })}
                  aria-label="Select hair color"
                  className={`w-9 h-9 rounded-full flex items-center justify-center border-2 transition-transform active:scale-95 ${
                    style.hairColor === hair ? 'border-orange-500 scale-105' : 'border-slate-700'
                  }`}
                  style={{ backgroundColor: hair }}
                >
                  {style.hairColor === hair && (
                    <Check
                      className={`w-4 h-4 ${
                        hair === '#E2E8F0' ? 'text-slate-950' : 'text-white'
                      }`}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Toggles */}
        <div className="grid grid-cols-3 gap-2 mb-5">
          <button
            type="button"
            onClick={() => onChange({ ...style, headband: !style.headband })}
            className={`min-h-[44px] px-2.5 rounded-xl border text-xs font-medium flex items-center justify-between ${
              style.headband
                ? 'bg-slate-800 border-orange-500/80 text-white'
                : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}
          >
            <span>Band</span>
            <span>{style.headband ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...style, scarf: !style.scarf })}
            className={`min-h-[44px] px-2.5 rounded-xl border text-xs font-medium flex items-center justify-between ${
              style.scarf
                ? 'bg-slate-800 border-orange-500/80 text-white'
                : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}
          >
            <span>Scarf</span>
            <span>{style.scarf ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            onClick={() => onChange({ ...style, trail: !style.trail })}
            className={`min-h-[44px] px-2.5 rounded-xl border text-xs font-medium flex items-center justify-between ${
              style.trail
                ? 'bg-slate-800 border-orange-500/80 text-white'
                : 'bg-slate-950/60 border-slate-800 text-slate-400'
            }`}
          >
            <span>Trail</span>
            <span>{style.trail ? 'On' : 'Off'}</span>
          </button>
        </div>

        {/* Package Save Backup */}
        <div className="mb-5 p-3.5 rounded-2xl bg-slate-950/65 border border-slate-800">
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-xs font-semibold text-slate-200">Save Data & Backup</span>
            {backupMsg && (
              <span className="text-[11px] font-medium text-emerald-400">{backupMsg}</span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">
            Progress auto-saves in Base64 to phone storage (Documents/Flipbar) so data stays safe outside the app. Export a Base64 backup anytime.
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onExportSave();
                setBackupMsg('Base64 backup exported');
              }}
              className="min-h-[42px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 flex items-center justify-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              <span>Export Save</span>
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="min-h-[42px] px-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-100 flex items-center justify-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-400" />
              <span>Restore Save</span>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".b64,.txt,.json,text/plain,application/json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = '';
                if (!file) return;
                const reader = new FileReader();
                reader.onload = () => {
                  const ok = onImportSave(String(reader.result ?? ''));
                  setBackupMsg(ok ? 'Save restored!' : 'Invalid backup file');
                };
                reader.readAsText(file);
              }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[48px] rounded-xl bg-orange-500 hover:bg-orange-400 text-slate-950 font-display font-bold text-sm active:scale-[0.98] transition-transform"
        >
          Done
        </button>
      </div>
    </div>
  );
}
