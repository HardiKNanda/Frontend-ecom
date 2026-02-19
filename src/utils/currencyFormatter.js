// Currency formatter utility for INR
export const formatPrice = (price) => {
  const numPrice = parseFloat(price) || 0;
  return `₹${numPrice.toFixed(2)}`;
};

export const formatPriceWithoutDecimals = (price) => {
  const numPrice = parseFloat(price) || 0;
  return `₹${Math.round(numPrice)}`;
};
