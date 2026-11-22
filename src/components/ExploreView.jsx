import { useState, useMemo } from 'react';
import {
  MapPin,
  Search,
  Star,
  Clock,
  SlidersHorizontal,
  Coins,
  Tag,
  ShoppingBag,
  ChevronRight,
  Sparkles,
  X,
  Plus,
} from 'lucide-react';
import { CATEGORIES, USER_PROFILE } from '../data/mockData';
import { formatRupiah, formatNumber } from '../utils/voucherEngine';
import FoodImage from './FoodImage';

const BUDGET_PRESETS = [
  { id: 'all', label: 'Semua Harga', min: 0, max: 100000 },
  { id: 'under20', label: '< Rp20rb', min: 0, max: 20000 },
  { id: '20to30', label: 'Rp20rb – Rp30rb', min: 20000, max: 30000 },
  { id: 'custom', label: 'Atur Budget', min: 0, max: 25000 },
];

export default function ExploreView({
  restaurants,
  cart,
  cartRestaurant,
  cartItemCount,
  cartSubtotal,
  onOpenRestaurant,
  onQuickAddItem,
  onGoToCheckout,
  onQuickDemoScenario,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [budgetPreset, setBudgetPreset] = useState('all');
  const [customMaxBudget, setCustomMaxBudget] = useState(25000);
  const [customMinBudget, setCustomMinBudget] = useState(0);

  const activeRange = useMemo(() => {
    if (budgetPreset === 'custom') {
      return { min: customMinBudget, max: customMaxBudget };
    }
    const found = BUDGET_PRESETS.find((p) => p.id === budgetPreset) || BUDGET_PRESETS[0];
    return { min: found.min, max: found.max };
  }, [budgetPreset, customMinBudget, customMaxBudget]);

  const isBudgetFiltered = budgetPreset !== 'all';

  const filteredRestaurants = useMemo(() => {
    return restaurants
      .map((rest) => {
        const matchingMenu = rest.menu.filter(
          (item) => item.price >= activeRange.min && item.price <= activeRange.max
        );
        const matchesCategory =
          selectedCategory === 'all' || rest.category === selectedCategory;
        const q = searchQuery.trim().toLowerCase();
        const matchesQuery =
          !q ||
          rest.name.toLowerCase().includes(q) ||
          rest.menu.some((m) => m.name.toLowerCase().includes(q));

        return {
          ...rest,
          matchingMenu,
          matches: matchesCategory && matchesQuery && matchingMenu.length > 0,
        };
      })
      .filter((r) => r.matches);
  }, [restaurants, selectedCategory, searchQuery, activeRange]);

  return (
    <div className="flex flex-col min-h-full pb-6">
      {/* Top ShopeeFood Header */}
      <header className="sticky top-0 z-20 bg-gradient-to-br from-[#ee4d2d] to-[#ff6633] text-white px-4 pt-4 pb-3.5 shadow-sm">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-orange-100">
                  Antar ke
                </span>
                <span className="text-[10px] px-1.5 py-0.2 bg-white/20 rounded-full font-semibold">
                  {USER_PROFILE.name.split(' ')[0]}
                </span>
              </div>
              <p className="text-xs font-bold truncate">{USER_PROFILE.addressLabel} • Malang</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-white/15 backdrop-blur-xs border border-white/20 px-2.5 py-1 rounded-full shrink-0">
            <Coins className="w-3.5 h-3.5 text-amber-300" />
            <span className="text-[11px] font-bold">{formatNumber(USER_PROFILE.coinBalance)}</span>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari ayam geprek, mie pedas, kopi..."
            className="w-full bg-white text-slate-800 placeholder:text-slate-400 text-xs font-medium pl-9 pr-8 py-2.5 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-white/60"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </header>

      {/* Quick Demo Banner for Instant Checkout Simulation */}
      <div className="px-4 pt-3.5">
        <div className="rounded-2xl bg-gradient-to-r from-orange-50 via-amber-50/70 to-emerald-50 border border-orange-200/70 p-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 mb-0.5">
              <Sparkles className="w-3.5 h-3.5 text-[#ee4d2d]" />
              <span className="text-[11px] font-extrabold text-slate-800">
                Smart Voucher Checkout
              </span>
            </div>
            <p className="text-[11px] text-slate-600 leading-snug">
              Semua diskon tampil dengan batas maksimalnya. Langsung coba skenario checkout?
            </p>
          </div>
          <button
            type="button"
            onClick={onQuickDemoScenario}
            className="shrink-0 px-3 py-2 rounded-xl bg-[#ee4d2d] hover:bg-[#d73211] text-white text-[11px] font-bold shadow-xs transition-colors cursor-pointer"
          >
            Simulasi Cepat
          </button>
        </div>
      </div>

      {/* Custom Budget Filter Section */}
      <section className="px-4 pt-3.5">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3 shadow-2xs">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#ee4d2d]" />
              <h2 className="text-xs font-bold text-slate-800">Filter Rentang Harga Menu</h2>
            </div>
            {isBudgetFiltered && (
              <button
                type="button"
                onClick={() => {
                  setBudgetPreset('all');
                  setCustomMinBudget(0);
                  setCustomMaxBudget(25000);
                }}
                className="text-[11px] font-semibold text-[#ee4d2d] hover:underline cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>

          {/* Preset Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            {BUDGET_PRESETS.map((preset) => {
              const active = budgetPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setBudgetPreset(preset.id)}
                  className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-[#ee4d2d] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* Interactive Custom Budget Slider */}
          {budgetPreset === 'custom' && (
            <div className="mt-3 pt-2.5 border-t border-slate-100 animate-pop-in">
              <div className="flex items-center justify-between text-[11px] mb-1.5">
                <span className="text-slate-500 font-medium">Maksimal harga per menu</span>
                <span className="font-extrabold text-[#ee4d2d] bg-orange-50 px-2 py-0.5 rounded-md">
                  {formatRupiah(customMinBudget)} – {formatRupiah(customMaxBudget)}
                </span>
              </div>
              <input
                type="range"
                min={10000}
                max={45000}
                step={1000}
                value={customMaxBudget}
                onChange={(e) => setCustomMaxBudget(Number(e.target.value))}
                className="w-full budget-slider"
              />
              <div className="flex justify-between text-[10px] text-slate-400 mt-1">
                <span>Rp10.000</span>
                <span>Rp25.000</span>
                <span>Rp45.000</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Category Chips */}
      <div className="px-4 pt-3 flex items-center gap-2 overflow-x-auto no-scrollbar">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Restaurant List */}
      <section className="px-4 pt-3.5 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900">
            Restoran Terdekat ({filteredRestaurants.length})
          </h2>
          <span className="text-[11px] text-slate-500">Promo transparan sejak awal</span>
        </div>

        {filteredRestaurants.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center">
            <p className="text-sm font-bold text-slate-700 mb-1">
              Tidak ada menu di rentang harga ini
            </p>
            <p className="text-xs text-slate-500 mb-3">
              Coba naikkan batas budget atau reset filter kategori.
            </p>
            <button
              type="button"
              onClick={() => {
                setBudgetPreset('all');
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-xl bg-[#ee4d2d] text-white text-xs font-bold cursor-pointer"
            >
              Tampilkan Semua Restoran
            </button>
          </div>
        ) : (
          filteredRestaurants.map((rest) => {
            const cheapestMatching = [...rest.matchingMenu].sort((a, b) => a.price - b.price)[0];
            const isActiveCartRest = cartRestaurant?.id === rest.id && cartItemCount > 0;

            return (
              <div
                key={rest.id}
                className="bg-white rounded-2xl border border-slate-200/90 overflow-hidden shadow-2xs hover:shadow-md transition-shadow"
              >
                {/* Clickable Restaurant Top Area */}
                <div
                  onClick={() => onOpenRestaurant(rest.id)}
                  className="flex gap-3 p-3 cursor-pointer"
                >
                  <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0">
                    <FoodImage
                      src={rest.image}
                      alt={rest.name}
                      emoji={rest.fallbackEmoji}
                      gradient={rest.fallbackGradient}
                      className="w-full h-full"
                    />
                    <div className="absolute top-1.5 left-1.5 bg-slate-900/75 backdrop-blur-xs text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md flex items-center gap-0.5">
                      <Star className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />
                      {rest.rating}
                    </div>
                  </div>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-1">
                        <h3 className="text-[13.5px] font-extrabold text-slate-900 leading-snug line-clamp-1">
                          {rest.name}
                        </h3>
                        <ChevronRight className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                        <span className="inline-flex items-center gap-0.5">
                          <Clock className="w-3 h-3" />
                          {rest.deliveryTime}
                        </span>
                        <span>•</span>
                        <span>{rest.distanceKm} km</span>
                        <span>•</span>
                        <span className="font-semibold text-slate-700">
                          Ongkir {formatRupiah(rest.deliveryFee)}
                        </span>
                      </div>
                    </div>

                    {/* Transparent Promo Badge (Core PRD Requirement) */}
                    <div className="mt-2 bg-orange-50/90 border border-orange-200/80 rounded-xl px-2.5 py-1.5">
                      <div className="flex items-center gap-1 text-[11px] font-extrabold text-[#ee4d2d]">
                        <Tag className="w-3 h-3 shrink-0" />
                        <span className="truncate">{rest.transparentPromo.headline}</span>
                      </div>
                      <p className="text-[10px] text-orange-800/80 truncate mt-0.5">
                        {rest.transparentPromo.condition}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Add Highlighted Menu Strip */}
                {cheapestMatching && (
                  <div className="px-3 py-2 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <span className="text-[10px] font-semibold text-slate-400 block">
                        {isBudgetFiltered
                          ? `${rest.matchingMenu.length} menu cocok budget • Mulai dari`
                          : 'Menu populer mulai dari'}
                      </span>
                      <p className="text-[11.5px] font-bold text-slate-700 truncate">
                        {cheapestMatching.name}{' '}
                        <span className="text-[#ee4d2d]">{formatRupiah(cheapestMatching.price)}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {isActiveCartRest && (
                        <span className="text-[10px] font-bold px-2 py-1 rounded-lg bg-emerald-100 text-emerald-700">
                          Di Keranjang
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onQuickAddItem(rest, cheapestMatching);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-orange-300 text-[#ee4d2d] hover:bg-orange-50 text-[11px] font-bold transition-colors cursor-pointer"
                      >
                        <Plus className="w-3 h-3 stroke-[2.5]" />
                        Tambah
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* Floating Sticky Cart Bar */}
      {cartItemCount > 0 && cartRestaurant && (
        <div className="sticky bottom-4 px-4 pt-4 mt-auto z-30 animate-slide-up">
          <button
            type="button"
            onClick={onGoToCheckout}
            className="w-full bg-[#ee4d2d] hover:bg-[#d73211] text-white rounded-2xl px-4 py-3 shadow-xl shadow-orange-600/25 flex items-center justify-between transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                <ShoppingBag className="w-4.5 h-4.5" />
                <span className="absolute -top-1 -right-1 w-4.5 h-4.5 rounded-full bg-amber-300 text-slate-900 text-[10px] font-extrabold flex items-center justify-center">
                  {cartItemCount}
                </span>
              </div>
              <div className="text-left min-w-0">
                <p className="text-[11px] text-orange-100 truncate font-medium">
                  {cartRestaurant.name}
                </p>
                <p className="text-sm font-extrabold">{formatRupiah(cartSubtotal)}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-xs font-extrabold bg-white/15 px-3 py-1.5 rounded-xl shrink-0">
              <span>Checkout</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
