import { Check, AlertTriangle, Sparkles, Truck, Utensils, Info, Lock } from 'lucide-react';
import { formatRupiah } from '../utils/voucherEngine';

export default function VoucherCard({
  voucher,
  isSelected,
  isBestInCategory,
  isConflictingWithCurrent,
  onSelect,
}) {
  const isFood = voucher.type === 'food';
  const eligible = voucher.eligible;

  const progressPercent =
    voucher.minSpend > 0
      ? Math.min(100, Math.round(((voucher.minSpend - voucher.shortfall) / voucher.minSpend) * 100))
      : 100;

  return (
    <button
      type="button"
      disabled={!eligible}
      onClick={() => eligible && onSelect(voucher)}
      className={`w-full text-left rounded-2xl border transition-all duration-150 relative overflow-hidden ${
        !eligible
          ? 'bg-slate-50/90 border-slate-200/80 opacity-80 cursor-not-allowed'
          : isSelected
            ? 'bg-orange-50/70 border-[#ee4d2d] ring-2 ring-[#ee4d2d]/15 shadow-sm'
            : 'bg-white border-slate-200 hover:border-orange-300 hover:shadow-sm active:scale-[0.99]'
      }`}
    >
      {/* Left accent bar */}
      <div
        className={`absolute left-0 top-0 bottom-0 w-1.5 ${
          !eligible
            ? 'bg-slate-300'
            : isSelected
              ? 'bg-[#ee4d2d]'
              : isFood
                ? 'bg-orange-400'
                : 'bg-emerald-500'
        }`}
      />

      <div className="pl-4 pr-3.5 py-3">
        {/* Top Row: Type + Savings Pill + Radio */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <span
                className={`inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-1.5 py-0.5 rounded-md ${
                  !eligible
                    ? 'bg-slate-200 text-slate-500'
                    : isFood
                      ? 'bg-orange-100 text-[#ee4d2d]'
                      : 'bg-emerald-100 text-emerald-700'
                }`}
              >
                {isFood ? <Utensils className="w-2.5 h-2.5" /> : <Truck className="w-2.5 h-2.5" />}
                {isFood ? 'Diskon Makanan' : 'Gratis Ongkir'}
              </span>

              {eligible && isBestInCategory && (
                <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800">
                  <Sparkles className="w-2.5 h-2.5" />
                  Terhemat
                </span>
              )}

              <span className="text-[10px] font-mono text-slate-400">{voucher.code}</span>
            </div>

            <h4
              className={`text-[13px] font-bold leading-snug ${
                eligible ? 'text-slate-900' : 'text-slate-500'
              }`}
            >
              {voucher.title}
            </h4>
          </div>

          {/* Right side: Real Rupiah Savings + Radio/Check */}
          <div className="flex items-center gap-2 shrink-0">
            {eligible ? (
              <div className="text-right">
                <div className="inline-flex items-center px-2 py-0.5 rounded-full bg-emerald-600 text-white text-[11px] font-extrabold shadow-xs">
                  Hemat {formatRupiah(voucher.realSavings)}
                </div>
              </div>
            ) : (
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-bold">
                <Lock className="w-2.5 h-2.5" />
                Belum Aktif
              </div>
            )}

            {eligible && (
              <div
                className={`w-5 h-5 rounded-full flex items-center justify-center border-2 transition-colors ${
                  isSelected
                    ? 'bg-[#ee4d2d] border-[#ee4d2d] text-white'
                    : 'border-slate-300 bg-white'
                }`}
              >
                {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
              </div>
            )}
          </div>
        </div>

        {/* Upfront Calculation / Capping Transparency */}
        <div
          className={`mt-2 flex items-start gap-1.5 text-[11px] leading-relaxed rounded-lg px-2.5 py-1.5 ${
            !eligible
              ? 'bg-slate-100 text-slate-600'
              : voucher.isCapped
                ? 'bg-amber-50 text-amber-900 border border-amber-200/70'
                : 'bg-emerald-50/70 text-emerald-900 border border-emerald-100'
          }`}
        >
          <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-80" />
          <span>{voucher.calculationExplanation}</span>
        </div>

        {/* Upfront Conditions + Stackability Badges */}
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[10.5px]">
          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
            Min. belanja {voucher.minSpend === 0 ? 'Rp0' : formatRupiah(voucher.minSpend)}
          </span>
          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-medium">
            Maks. {formatRupiah(voucher.maxDiscount)}
          </span>

          {voucher.stackableWithShipping ? (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-semibold border border-emerald-200/70">
              <Check className="w-2.5 h-2.5 stroke-[3]" />
              Bisa digabung ({isFood ? 'Ongkir & Koin' : 'Makanan & Koin'})
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 font-semibold border border-rose-200/80">
              <AlertTriangle className="w-2.5 h-2.5" />
              Eksklusif (Tidak bisa digabung Ongkir)
            </span>
          )}
        </div>

        {/* Conflict hint if selecting it would conflict with active selection */}
        {eligible && isConflictingWithCurrent && !isSelected && (
          <div className="mt-2 flex items-center gap-1.5 text-[10.5px] font-medium text-amber-700 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200/60">
            <AlertTriangle className="w-3 h-3 shrink-0" />
            <span>Memilih ini akan mengonfirmasi penggantian voucher yang bentrok.</span>
          </div>
        )}

        {/* Shortfall Progress Bar for Ineligible Vouchers */}
        {!eligible && voucher.minSpend > 0 && (
          <div className="mt-2">
            <div className="flex items-center justify-between text-[10.5px] mb-1">
              <span className="font-semibold text-orange-700">
                Kurang {formatRupiah(voucher.shortfall)} lagi
              </span>
              <span className="text-slate-400">{progressPercent}% tercapai</span>
            </div>
            <div className="h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-orange-400 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>
    </button>
  );
}
