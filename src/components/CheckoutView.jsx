import { useState, useMemo } from 'react';
import {
  ArrowLeft,
  MapPin,
  Sparkles,
  CheckCircle2,
  Coins,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
  Plus,
  Minus,
  Wallet,
  ShieldCheck,
  RotateCcw,
  Receipt,
  Check,
  Tag,
} from 'lucide-react';
import { USER_PROFILE } from '../data/mockData';
import {
  evaluateVoucher,
  calculateCheckoutSummary,
  findBestCombination,
  detectVoucherConflict,
  formatRupiah,
  formatNumber,
} from '../utils/voucherEngine';
import VoucherCard from './VoucherCard';

export default function CheckoutView({
  restaurant,
  cart,
  vouchers,
  selectedFoodVoucherId,
  selectedShippingVoucherId,
  useCoins,
  selectedPaymentId,
  deliveryNote,
  onBack,
  onAddMoreItems,
  onIncrementItem,
  onDecrementItem,
  onSelectFoodVoucher,
  onSelectShippingVoucher,
  onToggleCoins,
  onApplyBestCombo,
  onResetVouchers,
  onSelectPayment,
  onChangeDeliveryNote,
  onPlaceOrder,
}) {
  const [voucherTab, setVoucherTab] = useState('all'); // 'all' | 'food' | 'shipping'
  const [showIneligible, setShowIneligible] = useState(false);
  const [pendingConflict, setPendingConflict] = useState(null);
  const [autoApplyBannerMsg, setAutoApplyBannerMsg] = useState(null);

  const foodSubtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.item.price * entry.qty, 0),
    [cart]
  );

  const evaluatedVouchers = useMemo(() => {
    return vouchers.map((v) =>
      evaluateVoucher(v, {
        foodSubtotal,
        deliveryFee: restaurant.deliveryFee,
      })
    );
  }, [vouchers, foodSubtotal, restaurant.deliveryFee]);

  const currentFoodVoucher = useMemo(
    () => evaluatedVouchers.find((v) => v.id === selectedFoodVoucherId) || null,
    [evaluatedVouchers, selectedFoodVoucherId]
  );

  const currentShippingVoucher = useMemo(
    () => evaluatedVouchers.find((v) => v.id === selectedShippingVoucherId) || null,
    [evaluatedVouchers, selectedShippingVoucherId]
  );

  const summary = useMemo(
    () =>
      calculateCheckoutSummary({
        foodSubtotal,
        deliveryFee: restaurant.deliveryFee,
        serviceFee: restaurant.serviceFee,
        foodVoucher: currentFoodVoucher,
        shippingVoucher: currentShippingVoucher,
        useCoins,
        coinBalance: USER_PROFILE.coinBalance,
      }),
    [
      foodSubtotal,
      restaurant.deliveryFee,
      restaurant.serviceFee,
      currentFoodVoucher,
      currentShippingVoucher,
      useCoins,
    ]
  );

  const { bestCombo, bestSummary } = useMemo(
    () =>
      findBestCombination({
        vouchers,
        foodSubtotal,
        deliveryFee: restaurant.deliveryFee,
        serviceFee: restaurant.serviceFee,
        coinBalance: USER_PROFILE.coinBalance,
      }),
    [vouchers, foodSubtotal, restaurant.deliveryFee, restaurant.serviceFee]
  );

  const extraSavingsAvailable = Math.max(0, summary.finalTotal - bestSummary.finalTotal);
  const isOptimalActive = extraSavingsAvailable === 0 && bestSummary.totalSavings > 0;

  // Separate eligible vs ineligible vouchers & sort eligible by highest real Rupiah savings
  const eligibleVouchers = useMemo(() => {
    return evaluatedVouchers
      .filter((v) => v.eligible)
      .filter((v) => voucherTab === 'all' || v.type === voucherTab)
      .sort((a, b) => b.realSavings - a.realSavings);
  }, [evaluatedVouchers, voucherTab]);

  const ineligibleVouchers = useMemo(() => {
    return evaluatedVouchers
      .filter((v) => !v.eligible)
      .filter((v) => voucherTab === 'all' || v.type === voucherTab)
      .sort((a, b) => a.shortfall - b.shortfall);
  }, [evaluatedVouchers, voucherTab]);

  // Identify highest-saving eligible voucher per category for "Terhemat" badge
  const bestFoodId = useMemo(() => {
    const foods = evaluatedVouchers
      .filter((v) => v.type === 'food' && v.eligible)
      .sort((a, b) => b.realSavings - a.realSavings);
    return foods[0]?.id || null;
  }, [evaluatedVouchers]);

  const bestShipId = useMemo(() => {
    const ships = evaluatedVouchers
      .filter((v) => v.type === 'shipping' && v.eligible)
      .sort((a, b) => b.realSavings - a.realSavings);
    return ships[0]?.id || null;
  }, [evaluatedVouchers]);

  const totalEligibleCount = evaluatedVouchers.filter((v) => v.eligible).length;
  const totalIneligibleCount = evaluatedVouchers.filter((v) => !v.eligible).length;

  // Handle selecting/deselecting a voucher with explicit conflict check (NO silent resets!)
  const handleVoucherClick = (voucher) => {
    setAutoApplyBannerMsg(null);

    if (voucher.type === 'food') {
      if (selectedFoodVoucherId === voucher.id) {
        onSelectFoodVoucher(null);
        return;
      }

      const conflict = detectVoucherConflict({
        candidateVoucher: voucher,
        currentFoodVoucher: summary.appliedFoodVoucher,
        currentShippingVoucher: summary.appliedShippingVoucher,
        useCoins,
        foodSubtotal,
        deliveryFee: restaurant.deliveryFee,
        serviceFee: restaurant.serviceFee,
        coinBalance: USER_PROFILE.coinBalance,
      });

      if (conflict.hasConflict) {
        setPendingConflict(conflict);
        return;
      }

      onSelectFoodVoucher(voucher.id);
    } else {
      if (selectedShippingVoucherId === voucher.id) {
        onSelectShippingVoucher(null);
        return;
      }

      const conflict = detectVoucherConflict({
        candidateVoucher: voucher,
        currentFoodVoucher: summary.appliedFoodVoucher,
        currentShippingVoucher: summary.appliedShippingVoucher,
        useCoins,
        foodSubtotal,
        deliveryFee: restaurant.deliveryFee,
        serviceFee: restaurant.serviceFee,
        coinBalance: USER_PROFILE.coinBalance,
      });

      if (conflict.hasConflict) {
        setPendingConflict(conflict);
        return;
      }

      onSelectShippingVoucher(voucher.id);
    }
  };

  const handleConfirmConflictSwitch = () => {
    if (!pendingConflict) return;
    if (pendingConflict.conflictType === 'food-drops-shipping') {
      onSelectShippingVoucher(null);
      onSelectFoodVoucher(pendingConflict.candidateVoucher.id);
    } else if (pendingConflict.conflictType === 'shipping-drops-food') {
      onSelectFoodVoucher(null);
      onSelectShippingVoucher(pendingConflict.candidateVoucher.id);
    }
    setPendingConflict(null);
  };

  const handleSmartAutoApply = () => {
    onApplyBestCombo(bestCombo);
    const parts = [];
    if (bestSummary.appliedFoodVoucher) {
      parts.push(`${bestSummary.appliedFoodVoucher.shortLabel} (-${formatRupiah(bestSummary.foodDiscount)})`);
    }
    if (bestSummary.appliedShippingVoucher) {
      parts.push(`Ongkir (-${formatRupiah(bestSummary.shippingDiscount)})`);
    }
    if (bestSummary.coinDiscount > 0) {
      parts.push(`Koin (-${formatRupiah(bestSummary.coinDiscount)})`);
    }
    setAutoApplyBannerMsg(
      parts.length > 0
        ? `Terpasang otomatis: ${parts.join(' + ')}`
        : 'Belum ada voucher yang memenuhi syarat untuk nominal saat ini.'
    );
  };

  // Detect if user previously selected a voucher that became ineligible after decreasing item qty
  const droppedDueToMinSpend =
    (currentFoodVoucher && !currentFoodVoucher.eligible) ||
    (currentShippingVoucher && !currentShippingVoucher.eligible);

  return (
    <div className="flex flex-col min-h-full bg-slate-50">
      {/* Sticky Top Navbar */}
      <header className="sticky top-0 z-20 bg-white border-b border-slate-200/80 px-4 py-3 flex items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200/80 flex items-center justify-center text-slate-700 cursor-pointer"
          aria-label="Kembali"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0 flex-1">
          <h1 className="text-sm font-extrabold text-slate-900 leading-tight">
            Checkout Pesanan
          </h1>
          <p className="text-[11px] text-slate-500 truncate">{restaurant.name}</p>
        </div>
        <span className="text-[10px] font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70">
          Harga Transparan
        </span>
      </header>

      <div className="flex-1 px-4 pt-3.5 space-y-3.5">
        {/* 1. Delivery Address Card */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-orange-50 text-[#ee4d2d] flex items-center justify-center shrink-0 mt-0.5">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-extrabold text-slate-900">
                  {USER_PROFILE.addressLabel}
                </span>
                <span className="text-[10.5px] font-semibold text-slate-500">
                  Est. {restaurant.deliveryTime}
                </span>
              </div>
              <p className="text-[11px] text-slate-600 mt-0.5 leading-snug">
                {USER_PROFILE.addressDetail}
              </p>
              <input
                type="text"
                value={deliveryNote}
                onChange={(e) => onChangeDeliveryNote(e.target.value)}
                placeholder="Tambah catatan untuk kurir (mis: taruh di pagar kos)..."
                className="mt-2 w-full text-[11px] bg-slate-50 border border-slate-200/80 rounded-xl px-2.5 py-1.5 text-slate-700 placeholder:text-slate-400 focus:outline-none focus:border-orange-300"
              />
            </div>
          </div>
        </section>

        {/* 2. Editable Order Items Summary */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs">
          <div className="flex items-center justify-between mb-2.5">
            <h2 className="text-xs font-extrabold text-slate-900">Pesanan Kamu</h2>
            <button
              type="button"
              onClick={onAddMoreItems}
              className="text-[11px] font-bold text-[#ee4d2d] hover:underline cursor-pointer"
            >
              + Tambah Menu
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {cart.map(({ item, qty }) => (
              <div key={item.id} className="py-2 first:pt-0 last:pb-0 flex items-center gap-2.5">
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold text-slate-800 leading-snug">{item.name}</p>
                  <p className="text-[11px] font-semibold text-slate-500 mt-0.5">
                    {formatRupiah(item.price)} × {qty} ={' '}
                    <span className="text-slate-800 font-bold">
                      {formatRupiah(item.price * qty)}
                    </span>
                  </p>
                </div>

                <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl p-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onDecrementItem(item.id)}
                    className="w-6 h-6 rounded-lg bg-white text-slate-700 border border-slate-200 flex items-center justify-center hover:bg-orange-50 hover:text-[#ee4d2d] cursor-pointer"
                    aria-label="Kurangi"
                  >
                    <Minus className="w-3 h-3 stroke-[2.5]" />
                  </button>
                  <span className="text-xs font-extrabold text-slate-900 w-4 text-center">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => onIncrementItem(restaurant, item)}
                    className="w-6 h-6 rounded-lg bg-[#ee4d2d] text-white flex items-center justify-center hover:bg-[#d73211] cursor-pointer"
                    aria-label="Tambah"
                  >
                    <Plus className="w-3 h-3 stroke-[2.5]" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Warning if quantity reduction made a previously chosen voucher ineligible */}
        {droppedDueToMinSpend && (
          <div className="rounded-2xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 flex items-start gap-2 text-[11px] text-amber-900 animate-pop-in">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Nominal belanja turun di bawah syarat minimal salah satu voucher yang sempat dipilih.
              Klik <strong>Gunakan Kombinasi Termurah</strong> untuk menyesuaikan otomatis.
            </span>
          </div>
        )}

        {/* 3. SMART AUTO-APPLY BEST VOUCHER CARD (Core PRD Feature #2) */}
        <section
          className={`rounded-2xl p-4 border shadow-sm transition-all ${
            isOptimalActive
              ? 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-emerald-500'
              : 'bg-gradient-to-br from-[#ee4d2d] via-[#f25835] to-orange-500 text-white border-orange-400'
          }`}
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="inline-flex items-center gap-1.5 text-[10.5px] font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full mb-1.5">
                <Sparkles className="w-3 h-3" />
                Smart Voucher Optimizer
              </div>
              <h2 className="text-sm font-extrabold leading-snug">
                {isOptimalActive
                  ? 'Kombinasi Termurah Sudah Aktif!'
                  : extraSavingsAvailable > 0
                    ? `Bisa Lebih Murah ${formatRupiah(extraSavingsAvailable)} Lagi!`
                    : 'Tambah menu untuk mulai hemat voucher'}
              </h2>
              <p className="text-[11.5px] text-white/90 mt-1 leading-relaxed">
                {isOptimalActive
                  ? `Kamu sudah mendapat harga akhir terendah (${formatRupiah(summary.finalTotal)}) dengan total hemat ${formatRupiah(summary.totalSavings)}.`
                  : extraSavingsAvailable > 0
                    ? `Sistem otomatis mencari kombinasi terbaik (Makanan + Ongkir + Koin) tanpa bentrok agar kamu bayar ${formatRupiah(bestSummary.finalTotal)}.`
                    : 'Tambahkan item hingga minimal Rp15.000 untuk membuka voucher makanan.'}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={handleSmartAutoApply}
              disabled={isOptimalActive || bestSummary.totalSavings === 0}
              className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm transition-all ${
                isOptimalActive
                  ? 'bg-white/20 text-white cursor-default'
                  : bestSummary.totalSavings === 0
                    ? 'bg-white/25 text-white/70 cursor-not-allowed'
                    : 'bg-white text-[#ee4d2d] hover:bg-orange-50 active:scale-[0.98] cursor-pointer'
              }`}
            >
              {isOptimalActive ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Kombinasi Termurah Aktif
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Gunakan Kombinasi Termurah
                </>
              )}
            </button>

            {(summary.appliedFoodVoucher || summary.appliedShippingVoucher || useCoins) && (
              <button
                type="button"
                onClick={() => {
                  setAutoApplyBannerMsg(null);
                  onResetVouchers();
                }}
                title="Lepas semua voucher"
                className="px-3 py-2.5 rounded-xl bg-black/15 hover:bg-black/25 text-white text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>

          {autoApplyBannerMsg && (
            <div className="mt-2.5 bg-black/15 rounded-xl px-3 py-2 text-[11px] font-medium text-white/95 animate-pop-in">
              ✓ {autoApplyBannerMsg}
            </div>
          )}
        </section>

        {/* 4. ACTIVE STACK SUMMARY STRIP */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-[#ee4d2d]" />
              Kombinasi Promo Aktif
            </h3>
            <span className="text-[11px] font-bold text-emerald-700">
              Total -{formatRupiah(summary.totalSavings)}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div
              className={`rounded-xl p-2 border text-center ${
                summary.appliedFoodVoucher
                  ? 'bg-orange-50 border-orange-200'
                  : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <span className="text-[10px] font-semibold text-slate-500 block">Makanan</span>
              <span
                className={`text-xs font-extrabold ${
                  summary.appliedFoodVoucher ? 'text-[#ee4d2d]' : 'text-slate-400'
                }`}
              >
                {summary.foodDiscount > 0 ? `-${formatRupiah(summary.foodDiscount)}` : 'Belum pilih'}
              </span>
            </div>

            <div
              className={`rounded-xl p-2 border text-center ${
                summary.appliedShippingVoucher
                  ? 'bg-emerald-50 border-emerald-200'
                  : summary.appliedFoodVoucher && !summary.appliedFoodVoucher.stackableWithShipping
                    ? 'bg-rose-50/70 border-rose-200'
                    : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <span className="text-[10px] font-semibold text-slate-500 block">Ongkir</span>
              <span
                className={`text-xs font-extrabold ${
                  summary.appliedShippingVoucher
                    ? 'text-emerald-700'
                    : summary.appliedFoodVoucher && !summary.appliedFoodVoucher.stackableWithShipping
                      ? 'text-rose-600 text-[10.5px]'
                      : 'text-slate-400'
                }`}
              >
                {summary.shippingDiscount > 0
                  ? `-${formatRupiah(summary.shippingDiscount)}`
                  : summary.appliedFoodVoucher && !summary.appliedFoodVoucher.stackableWithShipping
                    ? 'Eksklusif'
                    : 'Belum pilih'}
              </span>
            </div>

            <div
              className={`rounded-xl p-2 border text-center ${
                summary.coinDiscount > 0
                  ? 'bg-amber-50 border-amber-200'
                  : 'bg-slate-50 border-slate-200/70'
              }`}
            >
              <span className="text-[10px] font-semibold text-slate-500 block">Koin Shopee</span>
              <span
                className={`text-xs font-extrabold ${
                  summary.coinDiscount > 0 ? 'text-amber-700' : 'text-slate-400'
                }`}
              >
                {summary.coinDiscount > 0 ? `-${formatRupiah(summary.coinDiscount)}` : 'Nonaktif'}
              </span>
            </div>
          </div>
        </section>

        {/* 5. VOUCHER SELECTOR — ELIGIBLE vs COLLAPSIBLE INELIGIBLE (Core PRD #3) */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <h2 className="text-xs font-extrabold text-slate-900">
                Voucher Bisa Dipakai ({totalEligibleCount})
              </h2>
              <p className="text-[10.5px] text-slate-500 mt-0.5">
                Diurutkan dari potongan rupiah bersih terbesar
              </p>
            </div>

            {/* Category filter tabs */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-[10.5px] font-bold">
              {[
                { id: 'all', label: 'Semua' },
                { id: 'food', label: 'Makanan' },
                { id: 'shipping', label: 'Ongkir' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setVoucherTab(tab.id)}
                  className={`px-2 py-1 rounded-lg transition-colors cursor-pointer ${
                    voucherTab === tab.id
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Eligible Vouchers List */}
          {eligibleVouchers.length === 0 ? (
            <div className="rounded-xl bg-slate-50 border border-slate-200/70 p-4 text-center text-xs text-slate-500">
              Belum ada voucher di kategori ini yang memenuhi minimal belanja saat ini.
            </div>
          ) : (
            <div className="space-y-2.5">
              {eligibleVouchers.map((v) => {
                const isSelected =
                  (v.type === 'food' && summary.appliedFoodVoucher?.id === v.id) ||
                  (v.type === 'shipping' && summary.appliedShippingVoucher?.id === v.id);

                const isConflictingWithCurrent =
                  (v.type === 'food' && !v.stackableWithShipping && !!summary.appliedShippingVoucher) ||
                  (v.type === 'shipping' &&
                    !!summary.appliedFoodVoucher &&
                    !summary.appliedFoodVoucher.stackableWithShipping);

                return (
                  <VoucherCard
                    key={v.id}
                    voucher={v}
                    isSelected={isSelected}
                    isBestInCategory={v.id === bestFoodId || v.id === bestShipId}
                    isConflictingWithCurrent={isConflictingWithCurrent}
                    onSelect={handleVoucherClick}
                  />
                );
              })}
            </div>
          )}

          {/* Koin Shopee Stackable Toggle */}
          <div className="mt-3.5 pt-3.5 border-t border-slate-100">
            <div className="rounded-2xl bg-amber-50/70 border border-amber-200/80 p-3 flex items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-amber-400/20 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                  <Coins className="w-4.5 h-4.5" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-extrabold text-slate-900">
                      Tukarkan {formatNumber(summary.maxUsableCoins)} Koin Shopee
                    </span>
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700">
                      ✓ Bisa digabung
                    </span>
                  </div>
                  <p className="text-[11px] text-amber-900/80 mt-0.5 leading-snug">
                    Saldo: {formatNumber(USER_PROFILE.coinBalance)} Koin • Hemat{' '}
                    <strong>{formatRupiah(summary.maxUsableCoins)}</strong> (maks. 50% sisa
                    subtotal makanan).
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={useCoins}
                disabled={summary.maxUsableCoins === 0}
                onClick={() => {
                  setAutoApplyBannerMsg(null);
                  onToggleCoins(!useCoins);
                }}
                className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                  summary.maxUsableCoins === 0
                    ? 'bg-slate-200 cursor-not-allowed'
                    : useCoins
                      ? 'bg-[#ee4d2d]'
                      : 'bg-slate-300'
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-sm transform transition-transform ${
                    useCoins ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Collapsible Ineligible Vouchers Section (Anti Visual Clutter) */}
          {totalIneligibleCount > 0 && (
            <div className="mt-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowIneligible((prev) => !prev)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-600 transition-colors cursor-pointer"
              >
                <span className="text-[11.5px] font-bold">
                  Belum Memenuhi Syarat ({ineligibleVouchers.length}) — Disembunyikan agar rapi
                </span>
                {showIneligible ? (
                  <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                )}
              </button>

              {showIneligible && (
                <div className="mt-2.5 space-y-2 animate-pop-in">
                  {ineligibleVouchers.map((v) => (
                    <VoucherCard
                      key={v.id}
                      voucher={v}
                      isSelected={false}
                      isBestInCategory={false}
                      isConflictingWithCurrent={false}
                      onSelect={() => {}}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </section>

        {/* 6. Payment Method */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-2xs">
          <h2 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5 mb-2.5">
            <Wallet className="w-3.5 h-3.5 text-[#ee4d2d]" />
            Metode Pembayaran
          </h2>
          <div className="space-y-2">
            {USER_PROFILE.paymentMethods.map((pm) => {
              const active = selectedPaymentId === pm.id;
              return (
                <button
                  key={pm.id}
                  type="button"
                  onClick={() => onSelectPayment(pm.id)}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-orange-50/70 border-[#ee4d2d]'
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-900">{pm.name}</span>
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">
                        {pm.badge}
                      </span>
                    </div>
                    {pm.balance !== null && (
                      <p className="text-[10.5px] text-slate-500 mt-0.5">
                        Saldo: {formatRupiah(pm.balance)}
                      </p>
                    )}
                  </div>
                  <div
                    className={`w-4.5 h-4.5 rounded-full border-2 flex items-center justify-center ${
                      active ? 'border-[#ee4d2d] bg-[#ee4d2d] text-white' : 'border-slate-300'
                    }`}
                  >
                    {active && <Check className="w-3 h-3 stroke-[3]" />}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* 7. TRANSPARENT PRICE SUMMARY BEFORE–AFTER (Core PRD Feature #4) */}
        <section className="bg-white rounded-2xl border-2 border-slate-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
              <Receipt className="w-4 h-4 text-[#ee4d2d]" />
              Rincian Harga Before–After
            </h2>
            <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
              <ShieldCheck className="w-3 h-3" />
              Tanpa Biaya Tersembunyi
            </span>
          </div>

          {/* BEFORE Section */}
          <div className="space-y-1.5 text-xs pb-2.5 border-b border-dashed border-slate-200">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal Makanan ({cart.reduce((s, c) => s + c.qty, 0)} item)</span>
              <span className="font-semibold text-slate-800">
                {formatRupiah(summary.foodSubtotal)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Ongkos Kirim ({restaurant.distanceKm} km)</span>
              <span className="font-semibold text-slate-800">
                {formatRupiah(summary.deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Biaya Layanan & Kemasan</span>
              <span className="font-semibold text-slate-800">
                {formatRupiah(summary.serviceFee)}
              </span>
            </div>
            <div className="flex justify-between pt-1.5 text-xs font-bold text-slate-700">
              <span>Harga Awal (Sebelum Promo)</span>
              <span
                className={
                  summary.totalSavings > 0
                    ? 'line-through text-slate-400 font-semibold'
                    : 'text-slate-900'
                }
              >
                {formatRupiah(summary.originalTotal)}
              </span>
            </div>
          </div>

          {/* DISCOUNTS Section */}
          <div className="py-2.5 space-y-1.5 text-xs border-b border-dashed border-slate-200">
            <p className="text-[10.5px] font-bold uppercase tracking-wider text-slate-400">
              Rincian Potongan Bersih
            </p>
            <div className="flex justify-between items-center">
              <span className="text-slate-600 truncate pr-2">
                Voucher Makanan{' '}
                {summary.appliedFoodVoucher && (
                  <span className="text-[10px] font-mono text-slate-400">
                    ({summary.appliedFoodVoucher.code})
                  </span>
                )}
              </span>
              <span
                className={`font-bold shrink-0 ${
                  summary.foodDiscount > 0 ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                {summary.foodDiscount > 0 ? `-${formatRupiah(summary.foodDiscount)}` : 'Rp0'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-600 truncate pr-2">
                Voucher Ongkir{' '}
                {summary.appliedShippingVoucher && (
                  <span className="text-[10px] font-mono text-slate-400">
                    ({summary.appliedShippingVoucher.code})
                  </span>
                )}
              </span>
              <span
                className={`font-bold shrink-0 ${
                  summary.shippingDiscount > 0 ? 'text-emerald-600' : 'text-slate-400'
                }`}
              >
                {summary.shippingDiscount > 0
                  ? `-${formatRupiah(summary.shippingDiscount)}`
                  : 'Rp0'}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-slate-600">
                Koin Shopee{' '}
                {summary.coinDiscount > 0 && (
                  <span className="text-[10px] text-amber-600 font-semibold">
                    ({formatNumber(summary.coinDiscount)} Koin)
                  </span>
                )}
              </span>
              <span
                className={`font-bold shrink-0 ${
                  summary.coinDiscount > 0 ? 'text-amber-600' : 'text-slate-400'
                }`}
              >
                {summary.coinDiscount > 0 ? `-${formatRupiah(summary.coinDiscount)}` : 'Rp0'}
              </span>
            </div>
          </div>

          {/* Highlighted Total Savings Banner */}
          {summary.totalSavings > 0 && (
            <div className="my-3 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 flex items-center justify-between">
              <span className="text-xs font-extrabold text-emerald-800">
                🎉 Total Hemat Kamu
              </span>
              <span className="text-sm font-extrabold text-emerald-700">
                {formatRupiah(summary.totalSavings)} ({summary.savingsPercent}%)
              </span>
            </div>
          )}

          {/* FINAL PRICE */}
          <div className="flex items-end justify-between pt-1">
            <div>
              <span className="text-xs font-bold text-slate-500 block">Total Pembayaran Final</span>
              <span className="text-[10.5px] text-slate-400">Sudah termasuk semua potongan</span>
            </div>
            <div className="text-right">
              {summary.totalSavings > 0 && (
                <span className="text-xs text-slate-400 line-through block leading-none mb-0.5">
                  {formatRupiah(summary.originalTotal)}
                </span>
              )}
              <span className="text-xl font-extrabold text-[#ee4d2d] tracking-tight">
                {formatRupiah(summary.finalTotal)}
              </span>
            </div>
          </div>
        </section>
      </div>

      {/* Sticky Bottom Place Order Bar */}
      <div className="sticky bottom-0 mt-5 z-30 bg-white/95 backdrop-blur-md border-t border-slate-200 px-4 py-3 shadow-[0_-8px_24px_rgba(15,23,42,0.08)]">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500">Total Bayar</span>
              {summary.totalSavings > 0 && (
                <span className="text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-700">
                  Hemat {formatRupiah(summary.totalSavings)}
                </span>
              )}
            </div>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-lg font-extrabold text-[#ee4d2d] leading-none">
                {formatRupiah(summary.finalTotal)}
              </span>
              {summary.totalSavings > 0 && (
                <span className="text-xs text-slate-400 line-through">
                  {formatRupiah(summary.originalTotal)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => onPlaceOrder(summary)}
            className="px-5 py-3 rounded-2xl bg-[#ee4d2d] hover:bg-[#d73211] active:scale-[0.98] text-white text-sm font-extrabold shadow-lg shadow-orange-600/25 transition-all shrink-0 cursor-pointer"
          >
            Buat Pesanan
          </button>
        </div>
      </div>

      {/* CONFLICT RESOLUTION MODAL — NEVER SILENTLY RESET VOUCHERS */}
      {pendingConflict && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-[390px] bg-white rounded-3xl p-5 shadow-2xl animate-pop-in">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900">
                  Voucher Tidak Bisa Digabung
                </h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  <strong>{pendingConflict.candidateVoucher.title}</strong> bersifat{' '}
                  {pendingConflict.conflictType === 'food-drops-shipping'
                    ? 'Eksklusif dan akan melepas'
                    : 'tidak kompatibel sehingga akan melepas'}{' '}
                  <strong>{pendingConflict.droppedVoucher.title}</strong>.
                </p>
              </div>
            </div>

            {/* Honest Before vs After Rupiah Comparison */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-3">
                <span className="text-[10px] font-bold uppercase text-emerald-700 block">
                  Kombinasi Sekarang
                </span>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  {formatRupiah(pendingConflict.currentSummary.finalTotal)}
                </p>
                <span className="text-[10.5px] font-semibold text-emerald-700">
                  Hemat {formatRupiah(pendingConflict.currentSummary.totalSavings)}
                </span>
              </div>

              <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
                <span className="text-[10px] font-bold uppercase text-slate-500 block">
                  Jika Diganti
                </span>
                <p className="text-base font-extrabold text-slate-900 mt-0.5">
                  {formatRupiah(pendingConflict.nextSummary.finalTotal)}
                </p>
                <span className="text-[10.5px] font-semibold text-slate-600">
                  Hemat {formatRupiah(pendingConflict.nextSummary.totalSavings)}
                </span>
              </div>
            </div>

            <div
              className={`mt-3 rounded-xl px-3 py-2 text-xs font-bold text-center ${
                pendingConflict.priceDelta > 0
                  ? 'bg-rose-50 text-rose-700 border border-rose-200'
                  : pendingConflict.priceDelta < 0
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-slate-100 text-slate-700'
              }`}
            >
              {pendingConflict.priceDelta > 0
                ? `⚠️ Hati-hati: Harga akhir jadi lebih mahal ${formatRupiah(pendingConflict.priceDelta)}!`
                : pendingConflict.priceDelta < 0
                  ? `✓ Mengganti ini lebih murah ${formatRupiah(Math.abs(pendingConflict.priceDelta))}.`
                  : 'Total harga akhir tetap sama.'}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => setPendingConflict(null)}
                className="w-full py-2.5 rounded-xl bg-[#ee4d2d] hover:bg-[#d73211] text-white text-xs font-extrabold cursor-pointer"
              >
                Batal, Pertahankan Kombinasi Sekarang
              </button>
              <button
                type="button"
                onClick={handleConfirmConflictSwitch}
                className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
              >
                Tetap Ganti & Lepas {pendingConflict.droppedVoucher.shortLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
