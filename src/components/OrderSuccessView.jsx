import {
  CheckCircle2,
  MapPin,
  Receipt,
  RotateCcw,
  Bike,
  ChefHat,
  Sparkles,
  Clock,
} from 'lucide-react';
import { USER_PROFILE } from '../data/mockData';
import { formatRupiah, formatNumber } from '../utils/voucherEngine';

export default function OrderSuccessView({ order, onResetSimulation }) {
  const { orderId, restaurant, items, summary, paymentName, deliveryNote, createdAt } = order;

  return (
    <div className="flex flex-col min-h-full bg-slate-50 pb-8">
      {/* Celebratory Header */}
      <div className="shrink-0 bg-gradient-to-br from-emerald-600 via-emerald-600 to-teal-700 text-white px-5 pt-8 pb-10 text-center relative overflow-hidden">
        <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-xs mx-auto flex items-center justify-center mb-3 animate-pop-in">
          <CheckCircle2 className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-lg font-extrabold">Pesanan Berhasil Dibuat!</h1>
        <p className="text-xs text-emerald-100 mt-1">
          Order ID <span className="font-mono font-bold text-white">{orderId}</span> • {createdAt}
        </p>

        {summary.totalSavings > 0 && (
          <div className="mt-3.5 inline-flex items-center gap-1.5 bg-white text-emerald-800 px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Kamu Hemat {formatRupiah(summary.totalSavings)} ({summary.savingsPercent}%)!
          </div>
        )}
      </div>

      <div className="px-4 -mt-5 space-y-3.5 relative z-10">
        {/* Simulated Delivery Tracker */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-extrabold text-slate-900">Status Pesanan</span>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#ee4d2d] bg-orange-50 px-2 py-0.5 rounded-full">
              <Clock className="w-3 h-3" />
              Est. {restaurant.deliveryTime}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mb-1">
                <CheckCircle2 className="w-4 h-4" />
              </div>
              <span className="text-[10.5px] font-bold text-emerald-700">Diterima</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-orange-100 text-[#ee4d2d] flex items-center justify-center mb-1 ring-4 ring-orange-50">
                <ChefHat className="w-4 h-4" />
              </div>
              <span className="text-[10.5px] font-bold text-[#ee4d2d]">Disiapkan</span>
            </div>
            <div className="flex flex-col items-center">
              <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-1">
                <Bike className="w-4 h-4" />
              </div>
              <span className="text-[10.5px] font-semibold text-slate-400">Diantar</span>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-start gap-2 text-[11px] text-slate-600">
            <MapPin className="w-3.5 h-3.5 text-[#ee4d2d] shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800">{USER_PROFILE.addressLabel}</span> —{' '}
              {USER_PROFILE.addressDetail}
              {deliveryNote && (
                <p className="text-[10.5px] text-slate-500 italic mt-0.5">
                  Catatan: "{deliveryNote}"
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Transparent Receipt Summary */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
              <Receipt className="w-4 h-4 text-[#ee4d2d]" />
              Ringkasan Transaksi
            </h2>
            <span className="text-[11px] font-semibold text-slate-500">{paymentName}</span>
          </div>

          <p className="text-xs font-bold text-slate-800 mb-2">{restaurant.name}</p>

          <div className="space-y-1.5 pb-3 border-b border-dashed border-slate-200 text-xs">
            {items.map(({ item, qty }) => (
              <div key={item.id} className="flex justify-between gap-2">
                <span className="text-slate-600">
                  {qty}× {item.name}
                </span>
                <span className="font-semibold text-slate-800 shrink-0">
                  {formatRupiah(item.price * qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="py-3 space-y-1.5 text-xs border-b border-dashed border-slate-200">
            <div className="flex justify-between text-slate-500">
              <span>Harga Awal (Makanan + Ongkir + Layanan)</span>
              <span className={summary.totalSavings > 0 ? 'line-through' : 'font-semibold'}>
                {formatRupiah(summary.originalTotal)}
              </span>
            </div>

            {summary.foodDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Voucher Makanan ({summary.appliedFoodVoucher?.code})</span>
                <span>-{formatRupiah(summary.foodDiscount)}</span>
              </div>
            )}

            {summary.shippingDiscount > 0 && (
              <div className="flex justify-between text-emerald-700 font-semibold">
                <span>Voucher Ongkir ({summary.appliedShippingVoucher?.code})</span>
                <span>-{formatRupiah(summary.shippingDiscount)}</span>
              </div>
            )}

            {summary.coinDiscount > 0 && (
              <div className="flex justify-between text-amber-700 font-semibold">
                <span>Koin Shopee ({formatNumber(summary.coinDiscount)} Koin)</span>
                <span>-{formatRupiah(summary.coinDiscount)}</span>
              </div>
            )}
          </div>

          <div className="pt-3 flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-900">Total Dibayar</span>
            <span className="text-lg font-extrabold text-[#ee4d2d]">
              {formatRupiah(summary.finalTotal)}
            </span>
          </div>
        </section>

        {/* Action Button */}
        <button
          type="button"
          onClick={onResetSimulation}
          className="w-full py-3.5 rounded-2xl bg-[#ee4d2d] hover:bg-[#d73211] text-white text-sm font-extrabold shadow-lg shadow-orange-600/20 flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Pesan Lagi / Reset Simulasi
        </button>
      </div>
    </div>
  );
}
