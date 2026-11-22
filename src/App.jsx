import { useState, useMemo, useRef } from 'react';
import { Sparkles, CheckCircle2, User, AlertTriangle } from 'lucide-react';
import { RESTAURANTS, VOUCHERS, USER_PROFILE } from './data/mockData';
import ExploreView from './components/ExploreView';
import RestaurantDetailView from './components/RestaurantDetailView';
import CheckoutView from './components/CheckoutView';
import OrderSuccessView from './components/OrderSuccessView';

export default function App() {
  const mainRef = useRef(null);
  const [view, setView] = useState('explore'); // 'explore' | 'restaurant' | 'checkout' | 'success'
  const [activeRestaurantId, setActiveRestaurantId] = useState(RESTAURANTS[0].id);

  // Cart state
  const [cartRestaurantId, setCartRestaurantId] = useState(null);
  const [cart, setCart] = useState([]); // Array<{ item, qty }>

  // Pending restaurant switch modal
  const [pendingSwitch, setPendingSwitch] = useState(null); // { restaurant, item }

  // Checkout voucher & payment state
  const [selectedFoodVoucherId, setSelectedFoodVoucherId] = useState(null);
  const [selectedShippingVoucherId, setSelectedShippingVoucherId] = useState(null);
  const [useCoins, setUseCoins] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState(USER_PROFILE.paymentMethods[0].id);
  const [deliveryNote, setDeliveryNote] = useState('');

  // Completed order state
  const [completedOrder, setCompletedOrder] = useState(null);

  const activeRestaurant = useMemo(
    () => RESTAURANTS.find((r) => r.id === activeRestaurantId) || RESTAURANTS[0],
    [activeRestaurantId]
  );

  const cartRestaurant = useMemo(
    () => RESTAURANTS.find((r) => r.id === cartRestaurantId) || null,
    [cartRestaurantId]
  );

  const cartItemCount = useMemo(() => cart.reduce((sum, entry) => sum + entry.qty, 0), [cart]);
  const cartSubtotal = useMemo(
    () => cart.reduce((sum, entry) => sum + entry.item.price * entry.qty, 0),
    [cart]
  );

  const addItemConfirmed = (restaurant, item) => {
    setCartRestaurantId(restaurant.id);
    setCart((prev) => {
      const existing = prev.find((c) => c.item.id === item.id);
      if (existing) {
        return prev.map((c) => (c.item.id === item.id ? { ...c, qty: c.qty + 1 } : c));
      }
      return [...prev, { item, qty: 1 }];
    });
  };

  const handleAddItem = (restaurant, item) => {
    if (cart.length > 0 && cartRestaurantId && cartRestaurantId !== restaurant.id) {
      setPendingSwitch({ restaurant, item });
      return;
    }
    addItemConfirmed(restaurant, item);
  };

  const handleConfirmRestaurantSwitch = () => {
    if (!pendingSwitch) return;
    setCart([{ item: pendingSwitch.item, qty: 1 }]);
    setCartRestaurantId(pendingSwitch.restaurant.id);
    setSelectedFoodVoucherId(null);
    setSelectedShippingVoucherId(null);
    setUseCoins(false);
    setPendingSwitch(null);
  };

  const handleDecrementItem = (itemId) => {
    setCart((prev) => {
      const next = prev
        .map((c) => (c.item.id === itemId ? { ...c, qty: c.qty - 1 } : c))
        .filter((c) => c.qty > 0);
      if (next.length === 0) {
        setCartRestaurantId(null);
        if (view === 'checkout') {
          setView('explore');
        }
      }
      return next;
    });
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRestaurant = (restaurantId) => {
    setActiveRestaurantId(restaurantId);
    setView('restaurant');
    scrollToTop();
  };

  const handleGoToCheckout = () => {
    if (cart.length === 0 || !cartRestaurant) return;
    setView('checkout');
    scrollToTop();
  };

  // Preloads a realistic scenario (Mie Pedas Gacoan Rp42.000 subtotal) where Exclusive 60% vs Stackable 40% + Ongkir + Koin shines!
  const handleQuickDemoScenario = () => {
    const gacoan = RESTAURANTS.find((r) => r.id === 'rest-gacoan') || RESTAURANTS[0];
    setCartRestaurantId(gacoan.id);
    setActiveRestaurantId(gacoan.id);
    setCart([
      { item: gacoan.menu[0], qty: 1 }, // Mie Hompimpa Rp14.000
      { item: gacoan.menu[1], qty: 1 }, // Mie Gacoan Rp14.500
      { item: gacoan.menu[2], qty: 1 }, // Udang Keju Rp13.500 => Subtotal Rp42.000!
    ]);
    // Pre-select the deceptive Exclusive 60% voucher alone so user immediately sees Smart Optimizer save Rp13.500+ more!
    setSelectedFoodVoucherId('v-food-60-exclusive');
    setSelectedShippingVoucherId(null);
    setUseCoins(false);
    setView('checkout');
    scrollToTop();
  };

  const handleApplyBestCombo = (bestCombo) => {
    setSelectedFoodVoucherId(bestCombo.foodVoucherId);
    setSelectedShippingVoucherId(bestCombo.shippingVoucherId);
    setUseCoins(bestCombo.useCoins);
  };

  const handleResetVouchers = () => {
    setSelectedFoodVoucherId(null);
    setSelectedShippingVoucherId(null);
    setUseCoins(false);
  };

  const handlePlaceOrder = (summary) => {
    const pm =
      USER_PROFILE.paymentMethods.find((m) => m.id === selectedPaymentId) ||
      USER_PROFILE.paymentMethods[0];
    const now = new Date();
    const timeStr = now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    const randomCode = Math.floor(1000 + Math.random() * 9000);

    setCompletedOrder({
      orderId: `#SF-${now.getFullYear()}-${randomCode}`,
      restaurant: cartRestaurant,
      items: cart,
      summary,
      paymentName: pm.name,
      deliveryNote,
      createdAt: `${timeStr} WIB`,
    });
    setView('success');
    scrollToTop();
  };

  const handleResetSimulation = () => {
    setCart([]);
    setCartRestaurantId(null);
    setSelectedFoodVoucherId(null);
    setSelectedShippingVoucherId(null);
    setUseCoins(false);
    setDeliveryNote('');
    setCompletedOrder(null);
    setView('explore');
    scrollToTop();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-200 via-slate-100 to-orange-50/60 flex justify-center items-start sm:py-6 sm:px-4">
      <div className="w-full max-w-5xl flex justify-center items-start gap-8">
        {/* Desktop Context Companion Panel (hidden on mobile/tablet so mobile stays 100% pure app) */}
        <aside className="hidden lg:flex flex-col gap-4 w-80 sticky top-6 pt-2">
          <div className="bg-white/90 backdrop-blur-xs rounded-3xl border border-slate-200/80 p-5 shadow-sm">
            <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#ee4d2d] bg-orange-50 px-2.5 py-1 rounded-full mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              Prototipe UX • Rekayasa Interaksi B
            </div>
            <h1 className="text-lg font-extrabold text-slate-900 leading-snug">
              ShopeeFood Checkout &amp; Smart Voucher Simulator
            </h1>
            <p className="text-xs text-slate-600 mt-2 leading-relaxed">
              Simulasi interaktif untuk mengurangi beban kognitif (<em>cognitive load</em>) dan
              mencegah <em>broken expectation</em> saat memilih kombinasi voucher checkout.
            </p>

            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2.5 text-xs">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-slate-700">
                  <strong>Smart Auto-Apply:</strong> 1 klik pasang kombinasi termurah (Makanan +
                  Ongkir + Koin).
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-slate-700">
                  <strong>Transparansi di Awal:</strong> Nominal hemat rupiah bersih &amp; batas
                  maksimal jelas di depan.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-slate-700">
                  <strong>Anti Silent Reset:</strong> Konfirmasi transparan jika voucher eksklusif
                  bentrok.
                </span>
              </div>
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="text-slate-700">
                  <strong>Before–After Summary:</strong> Harga awal dicoret, rincian potongan, dan
                  total final tegas.
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-xs rounded-3xl border border-slate-200/80 p-4 shadow-sm">
            <div className="flex items-center gap-2.5 mb-2">
              <div className="w-9 h-9 rounded-2xl bg-orange-100 text-[#ee4d2d] flex items-center justify-center">
                <User className="w-4.5 h-4.5" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-slate-900">
                  {USER_PROFILE.name} ({USER_PROFILE.age} th)
                </p>
                <p className="text-[11px] text-slate-500">Persona • {USER_PROFILE.role}</p>
              </div>
            </div>
            <p className="text-[11.5px] text-slate-600 leading-relaxed">
              Ingin pesan makan terdekat dengan cepat dan mendapat harga akhir termurah secara
              transparan tanpa coba-coba voucher manual.
            </p>
            <button
              type="button"
              onClick={handleQuickDemoScenario}
              className="mt-3 w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
            >
              ⚡ Uji Skenario Konflik Voucher
            </button>
          </div>
        </aside>

        {/* Centered Mobile Viewport Container (~412px–430px) */}
        <main
          ref={mainRef}
          className="w-full max-w-[430px] min-h-screen sm:min-h-0 sm:h-[min(860px,calc(100vh-3rem))] sm:overflow-y-auto no-scrollbar bg-slate-50 sm:rounded-[34px] sm:shadow-2xl sm:shadow-slate-900/15 sm:border-[6px] sm:border-slate-900/90 flex flex-col relative"
        >
          {view === 'explore' && (
            <ExploreView
              restaurants={RESTAURANTS}
              cart={cart}
              cartRestaurant={cartRestaurant}
              cartItemCount={cartItemCount}
              cartSubtotal={cartSubtotal}
              onOpenRestaurant={handleOpenRestaurant}
              onQuickAddItem={handleAddItem}
              onGoToCheckout={handleGoToCheckout}
              onQuickDemoScenario={handleQuickDemoScenario}
            />
          )}

          {view === 'restaurant' && (
            <RestaurantDetailView
              restaurant={activeRestaurant}
              cart={cart}
              cartRestaurant={cartRestaurant}
              cartItemCount={cartItemCount}
              cartSubtotal={cartSubtotal}
              onBack={() => setView('explore')}
              onAddItem={handleAddItem}
              onDecrementItem={handleDecrementItem}
              onGoToCheckout={handleGoToCheckout}
            />
          )}

          {view === 'checkout' && cartRestaurant && (
            <CheckoutView
              restaurant={cartRestaurant}
              cart={cart}
              vouchers={VOUCHERS}
              selectedFoodVoucherId={selectedFoodVoucherId}
              selectedShippingVoucherId={selectedShippingVoucherId}
              useCoins={useCoins}
              selectedPaymentId={selectedPaymentId}
              deliveryNote={deliveryNote}
              onBack={() => setView('restaurant')}
              onAddMoreItems={() => {
                setActiveRestaurantId(cartRestaurant.id);
                setView('restaurant');
              }}
              onIncrementItem={handleAddItem}
              onDecrementItem={handleDecrementItem}
              onSelectFoodVoucher={setSelectedFoodVoucherId}
              onSelectShippingVoucher={setSelectedShippingVoucherId}
              onToggleCoins={setUseCoins}
              onApplyBestCombo={handleApplyBestCombo}
              onResetVouchers={handleResetVouchers}
              onSelectPayment={setSelectedPaymentId}
              onChangeDeliveryNote={setDeliveryNote}
              onPlaceOrder={handlePlaceOrder}
            />
          )}

          {view === 'success' && completedOrder && (
            <OrderSuccessView
              order={completedOrder}
              onResetSimulation={handleResetSimulation}
            />
          )}

          {/* Switch Restaurant Confirmation Modal */}
          {pendingSwitch && (
            <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-4">
              <div className="w-full max-w-[380px] bg-white rounded-3xl p-5 shadow-2xl animate-pop-in">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-orange-100 text-[#ee4d2d] flex items-center justify-center shrink-0">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">Ganti Restoran?</h3>
                    <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                      Keranjang kamu saat ini berisi pesanan dari{' '}
                      <strong>{cartRestaurant?.name}</strong>. Mulai keranjang baru dari{' '}
                      <strong>{pendingSwitch.restaurant.name}</strong>?
                    </p>
                  </div>
                </div>
                <div className="mt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setPendingSwitch(null)}
                    className="flex-1 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmRestaurantSwitch}
                    className="flex-1 py-2.5 rounded-xl bg-[#ee4d2d] hover:bg-[#d73211] text-white text-xs font-extrabold cursor-pointer"
                  >
                    Ya, Ganti
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
