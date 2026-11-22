import {
  ArrowLeft,
  Star,
  Clock,
  Tag,
  Plus,
  Minus,
  ShoppingBag,
  ChevronRight,
  ShieldCheck,
} from 'lucide-react';
import { formatRupiah } from '../utils/voucherEngine';
import FoodImage from './FoodImage';

export default function RestaurantDetailView({
  restaurant,
  cart,
  cartRestaurant,
  cartItemCount,
  cartSubtotal,
  onBack,
  onAddItem,
  onDecrementItem,
  onGoToCheckout,
}) {
  const isSameRestaurant = !cartRestaurant || cartRestaurant.id === restaurant.id;

  const getItemQty = (itemId) => {
    if (!isSameRestaurant) return 0;
    const found = cart.find((c) => c.item.id === itemId);
    return found ? found.qty : 0;
  };

  return (
    <div className="flex flex-col min-h-full pb-6 bg-slate-50">
      {/* Hero Banner */}
      <div className="relative h-44 w-full shrink-0">
        <FoodImage
          src={restaurant.image}
          alt={restaurant.name}
          emoji={restaurant.fallbackEmoji}
          gradient={restaurant.fallbackGradient}
          className="w-full h-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-900/20 to-slate-900/30" />

        <button
          type="button"
          onClick={onBack}
          className="absolute top-3.5 left-3.5 w-9 h-9 rounded-full bg-white/95 text-slate-800 shadow-md flex items-center justify-center hover:bg-white cursor-pointer"
          aria-label="Kembali"
        >
          <ArrowLeft className="w-4.5 h-4.5" />
        </button>

        <div className="absolute bottom-3 left-4 right-4 text-white">
          <div className="flex flex-wrap gap-1.5 mb-1">
            {restaurant.tags.map((tag) => (
              <span
                key={tag}
                className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/20 backdrop-blur-xs"
              >
                {tag}
              </span>
            ))}
          </div>
          <h1 className="text-lg font-extrabold leading-tight">{restaurant.name}</h1>
        </div>
      </div>

      {/* Info & Transparent Promo Card */}
      <div className="px-4 -mt-3 relative z-10">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-sm">
          <div className="flex items-center justify-between text-xs pb-2.5 border-b border-slate-100">
            <div className="flex items-center gap-1 font-bold text-slate-800">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>{restaurant.rating}</span>
              <span className="text-slate-400 font-normal">({restaurant.reviewCount})</span>
            </div>
            <div className="flex items-center gap-1 text-slate-600 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {restaurant.deliveryTime} ({restaurant.distanceKm} km)
              </span>
            </div>
            <div className="font-bold text-slate-800">
              Ongkir {formatRupiah(restaurant.deliveryFee)}
            </div>
          </div>

          <div className="mt-2.5 bg-orange-50/90 border border-orange-200/80 rounded-xl p-2.5 flex items-start gap-2">
            <Tag className="w-4 h-4 text-[#ee4d2d] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-extrabold text-[#ee4d2d]">
                {restaurant.transparentPromo.headline}
              </p>
              <p className="text-[11px] text-orange-900/80 mt-0.5">
                {restaurant.transparentPromo.condition}
              </p>
            </div>
          </div>

          <div className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-700 font-medium">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>
              Biaya layanan transparan {formatRupiah(restaurant.serviceFee)} • Voucher termurah bisa
              dipasang otomatis di checkout.
            </span>
          </div>
        </div>
      </div>

      {/* Menu List */}
      <section className="px-4 pt-4">
        <h2 className="text-sm font-extrabold text-slate-900 mb-3">Daftar Menu</h2>

        <div className="space-y-2.5">
          {restaurant.menu.map((item) => {
            const qty = getItemQty(item.id);
            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-3 flex gap-3 shadow-2xs"
              >
                <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                  <FoodImage
                    src={item.image}
                    alt={item.name}
                    emoji={item.emoji}
                    gradient={restaurant.fallbackGradient}
                    className="w-full h-full"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-1.5">
                      <h3 className="text-[13px] font-bold text-slate-900 leading-snug">
                        {item.name}
                      </h3>
                    </div>
                    <p className="text-[11px] text-slate-500 line-clamp-2 mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[13.5px] font-extrabold text-slate-900">
                        {formatRupiah(item.price)}
                      </span>
                      {item.popular && (
                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded bg-orange-100 text-[#ee4d2d]">
                          Favorit
                        </span>
                      )}
                    </div>

                    {qty === 0 ? (
                      <button
                        type="button"
                        onClick={() => onAddItem(restaurant, item)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#ee4d2d] hover:bg-[#d73211] text-white text-xs font-bold transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        Tambah
                      </button>
                    ) : (
                      <div className="inline-flex items-center gap-2 bg-orange-50 border border-orange-200 rounded-xl px-1.5 py-1">
                        <button
                          type="button"
                          onClick={() => onDecrementItem(item.id)}
                          className="w-6 h-6 rounded-lg bg-white text-[#ee4d2d] border border-orange-200 flex items-center justify-center hover:bg-orange-100 cursor-pointer"
                          aria-label="Kurangi"
                        >
                          <Minus className="w-3.5 h-3.5 stroke-[2.5]" />
                        </button>
                        <span className="text-xs font-extrabold text-slate-900 w-4 text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onAddItem(restaurant, item)}
                          className="w-6 h-6 rounded-lg bg-[#ee4d2d] text-white flex items-center justify-center hover:bg-[#d73211] cursor-pointer"
                          aria-label="Tambah"
                        >
                          <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Sticky Bottom Checkout CTA */}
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
                <p className="text-[11px] text-orange-100 font-medium">
                  {cartItemCount} item • Subtotal makanan
                </p>
                <p className="text-sm font-extrabold">{formatRupiah(cartSubtotal)}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 text-xs font-extrabold bg-white text-[#ee4d2d] px-3 py-1.5 rounded-xl shrink-0 shadow-xs">
              <span>Lanjut Checkout</span>
              <ChevronRight className="w-4 h-4" />
            </div>
          </button>
        </div>
      )}
    </div>
  );
}
