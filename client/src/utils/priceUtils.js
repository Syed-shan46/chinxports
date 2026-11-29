export const MULTIPLIER = 1; // Exact admin price (no multiplier)
export const FIXED_RMB = 1; // Exact admin price (no RMB conversion)

export const convertToINR = (chinaPrice) => {
  const cp = parseFloat(chinaPrice);
  if (!isFinite(cp)) return 0;

  const finalRMB = cp * MULTIPLIER;
  const rawINR = finalRMB * FIXED_RMB;

  // extract decimal
  const decimal = rawINR - Math.floor(rawINR);

  // apply your rounding rule
  if (decimal >= 0.5) {
    return Math.ceil(rawINR);   // round up
  } else {
    return Math.floor(rawINR);  // round down
  }
};
