const RMB_RATE = 1;
const MULTIPLIER = 1;

function convertToINR(price) {
  const cp = parseFloat(price);
  if (!isFinite(cp)) return 0;
  const finalRMB = cp * MULTIPLIER;
  return Math.round(finalRMB * RMB_RATE);
}

module.exports = { convertToINR };
