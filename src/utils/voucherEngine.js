export function formatRupiah(amount) {
  const safe = Math.max(0, Math.round(amount || 0));
  return 'Rp' + safe.toLocaleString('id-ID');
}

export function formatNumber(amount) {
  return Math.max(0, Math.round(amount || 0)).toLocaleString('id-ID');
}

/**
 * Evaluates a single voucher against the current foodSubtotal and deliveryFee.
 * Always computes transparent real Rupiah savings, cap status, and exact shortfall.
 */
export function evaluateVoucher(voucher, { foodSubtotal, deliveryFee }) {
  const eligible = foodSubtotal >= voucher.minSpend;
  const shortfall = Math.max(0, voucher.minSpend - foodSubtotal);

  let rawSavings = 0;
  let realSavings = 0;
  let isCapped = false;
  let calculationExplanation = '';

  if (voucher.type === 'food') {
    if (voucher.discountType === 'percent') {
      rawSavings = Math.floor((foodSubtotal * voucher.discountValue) / 100);
      realSavings = eligible ? Math.min(rawSavings, voucher.maxDiscount, foodSubtotal) : 0;
      isCapped = eligible && rawSavings > voucher.maxDiscount;

      if (eligible) {
        if (isCapped) {
          calculationExplanation = `${voucher.discountValue}% dari ${formatRupiah(foodSubtotal)} = ${formatRupiah(rawSavings)}, dibatasi maks. ${formatRupiah(voucher.maxDiscount)}`;
        } else {
          calculationExplanation = `${voucher.discountValue}% dari ${formatRupiah(foodSubtotal)} = ${formatRupiah(realSavings)}`;
        }
      } else {
        const potentialRaw = Math.floor((voucher.minSpend * voucher.discountValue) / 100);
        const potential = Math.min(potentialRaw, voucher.maxDiscount);
        calculationExplanation = `Tambah ${formatRupiah(shortfall)} lagi untuk hemat hingga ${formatRupiah(potential)}`;
      }
    } else {
      rawSavings = voucher.discountValue;
      realSavings = eligible ? Math.min(voucher.discountValue, foodSubtotal) : 0;
      isCapped = false;
      calculationExplanation = eligible
        ? `Potongan langsung ${formatRupiah(realSavings)} dari subtotal makanan`
        : `Tambah ${formatRupiah(shortfall)} lagi untuk potongan ${formatRupiah(voucher.discountValue)}`;
    }
  } else if (voucher.type === 'shipping') {
    rawSavings = deliveryFee;
    realSavings = eligible ? Math.min(deliveryFee, voucher.maxDiscount) : 0;
    isCapped = eligible && deliveryFee > voucher.maxDiscount;

    if (eligible) {
      if (realSavings === deliveryFee) {
        calculationExplanation = `Ongkir ${formatRupiah(deliveryFee)} jadi Rp0 (Gratis!)`;
      } else {
        calculationExplanation = `Ongkir ${formatRupiah(deliveryFee)} dipotong maks. ${formatRupiah(voucher.maxDiscount)}`;
      }
    } else {
      calculationExplanation = `Tambah ${formatRupiah(shortfall)} lagi untuk potong ongkir s/d ${formatRupiah(Math.min(deliveryFee, voucher.maxDiscount))}`;
    }
  }

  return {
    ...voucher,
    eligible,
    shortfall,
    rawSavings,
    realSavings,
    isCapped,
    calculationExplanation,
  };
}

/**
 * Calculates max usable Shopee Coins transparently:
 * Up to 50% of food subtotal after food voucher discount, capped by user's coin balance.
 */
export function calculateUsableCoins({ foodSubtotal, foodDiscount, coinBalance, foodVoucher }) {
  if (foodVoucher && foodVoucher.stackableWithCoins === false) {
    return 0;
  }
  const remainingFood = Math.max(0, foodSubtotal - foodDiscount);
  const maxByRule = Math.floor(remainingFood * 0.5);
  return Math.min(coinBalance, maxByRule);
}

/**
 * Calculates full transparent before-after price summary for a given selection.
 */
export function calculateCheckoutSummary({
  foodSubtotal,
  deliveryFee,
  serviceFee,
  foodVoucher,
  shippingVoucher,
  useCoins,
  coinBalance,
}) {
  const originalTotal = foodSubtotal + deliveryFee + serviceFee;

  const foodEval = foodVoucher
    ? evaluateVoucher(foodVoucher, { foodSubtotal, deliveryFee })
    : null;
  const appliedFoodVoucher = foodEval && foodEval.eligible ? foodEval : null;
  const foodDiscount = appliedFoodVoucher ? appliedFoodVoucher.realSavings : 0;

  // Enforce stackability rule safely
  const shippingAllowed = !appliedFoodVoucher || appliedFoodVoucher.stackableWithShipping;
  const shipEval =
    shippingAllowed && shippingVoucher
      ? evaluateVoucher(shippingVoucher, { foodSubtotal, deliveryFee })
      : null;
  const appliedShippingVoucher = shipEval && shipEval.eligible ? shipEval : null;
  const shippingDiscount = appliedShippingVoucher ? appliedShippingVoucher.realSavings : 0;

  const maxUsableCoins = calculateUsableCoins({
    foodSubtotal,
    foodDiscount,
    coinBalance,
    foodVoucher: appliedFoodVoucher,
  });

  const coinDiscount = useCoins ? maxUsableCoins : 0;
  const totalSavings = foodDiscount + shippingDiscount + coinDiscount;
  const finalTotal = Math.max(0, originalTotal - totalSavings);
  const savingsPercent = originalTotal > 0 ? Math.round((totalSavings / originalTotal) * 100) : 0;

  return {
    foodSubtotal,
    deliveryFee,
    serviceFee,
    originalTotal,
    appliedFoodVoucher,
    appliedShippingVoucher,
    foodDiscount,
    shippingDiscount,
    maxUsableCoins,
    coinDiscount,
    totalSavings,
    finalTotal,
    savingsPercent,
  };
}

/**
 * Combinatorial optimizer for "Gunakan Kombinasi Termurah".
 * Checks all valid (foodVoucher x shippingVoucher x useCoins) combinations and picks
 * the strictly lowest finalTotal (with tie-breaker: preserve user's coins if tied).
 */
export function findBestCombination({
  vouchers,
  foodSubtotal,
  deliveryFee,
  serviceFee,
  coinBalance,
}) {
  const evaluated = vouchers.map((v) => evaluateVoucher(v, { foodSubtotal, deliveryFee }));
  const eligibleFood = [null, ...evaluated.filter((v) => v.type === 'food' && v.eligible)];
  const eligibleShip = [null, ...evaluated.filter((v) => v.type === 'shipping' && v.eligible)];

  let bestCombo = null;
  let bestSummary = null;

  for (const fv of eligibleFood) {
    for (const sv of eligibleShip) {
      if (fv && sv && !fv.stackableWithShipping) continue;

      for (const useCoins of [false, true]) {
        if (useCoins && fv && !fv.stackableWithCoins) continue;

        const summary = calculateCheckoutSummary({
          foodSubtotal,
          deliveryFee,
          serviceFee,
          foodVoucher: fv,
          shippingVoucher: sv,
          useCoins,
          coinBalance,
        });

        const isBetter =
          !bestSummary ||
          summary.finalTotal < bestSummary.finalTotal ||
          (summary.finalTotal === bestSummary.finalTotal &&
            summary.coinDiscount < bestSummary.coinDiscount);

        if (isBetter) {
          bestSummary = summary;
          bestCombo = {
            foodVoucherId: fv ? fv.id : null,
            shippingVoucherId: sv ? sv.id : null,
            useCoins: useCoins && summary.coinDiscount > 0,
          };
        }
      }
    }
  }

  return {
    bestCombo: bestCombo || { foodVoucherId: null, shippingVoucherId: null, useCoins: false },
    bestSummary,
  };
}

/**
 * Checks if selecting a candidate voucher conflicts with the currently active selection,
 * returning exact Rupiah before/after comparison so the UI never silently resets vouchers.
 */
export function detectVoucherConflict({
  candidateVoucher,
  currentFoodVoucher,
  currentShippingVoucher,
  useCoins,
  foodSubtotal,
  deliveryFee,
  serviceFee,
  coinBalance,
}) {
  // Case 1: User wants to select an EXCLUSIVE food voucher while a shipping voucher is active
  if (
    candidateVoucher.type === 'food' &&
    !candidateVoucher.stackableWithShipping &&
    currentShippingVoucher
  ) {
    const currentSummary = calculateCheckoutSummary({
      foodSubtotal,
      deliveryFee,
      serviceFee,
      foodVoucher: currentFoodVoucher,
      shippingVoucher: currentShippingVoucher,
      useCoins,
      coinBalance,
    });

    const nextSummary = calculateCheckoutSummary({
      foodSubtotal,
      deliveryFee,
      serviceFee,
      foodVoucher: candidateVoucher,
      shippingVoucher: null,
      useCoins,
      coinBalance,
    });

    return {
      hasConflict: true,
      conflictType: 'food-drops-shipping',
      candidateVoucher,
      droppedVoucher: currentShippingVoucher,
      currentSummary,
      nextSummary,
      priceDelta: nextSummary.finalTotal - currentSummary.finalTotal, // > 0 means more expensive
    };
  }

  // Case 2: User wants to select a SHIPPING voucher while an EXCLUSIVE food voucher is active
  if (
    candidateVoucher.type === 'shipping' &&
    currentFoodVoucher &&
    !currentFoodVoucher.stackableWithShipping
  ) {
    const currentSummary = calculateCheckoutSummary({
      foodSubtotal,
      deliveryFee,
      serviceFee,
      foodVoucher: currentFoodVoucher,
      shippingVoucher: currentShippingVoucher,
      useCoins,
      coinBalance,
    });

    const nextSummary = calculateCheckoutSummary({
      foodSubtotal,
      deliveryFee,
      serviceFee,
      foodVoucher: null,
      shippingVoucher: candidateVoucher,
      useCoins,
      coinBalance,
    });

    return {
      hasConflict: true,
      conflictType: 'shipping-drops-food',
      candidateVoucher,
      droppedVoucher: currentFoodVoucher,
      currentSummary,
      nextSummary,
      priceDelta: nextSummary.finalTotal - currentSummary.finalTotal,
    };
  }

  return { hasConflict: false };
}
