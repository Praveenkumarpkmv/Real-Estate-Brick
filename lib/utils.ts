export function formatPrice(price: number, purpose: "Buy" | "Rent"): string {
  if (purpose === "Rent") {
    return `₹${price.toLocaleString("en-IN")}/mo`;
  }
  if (price >= 10000000) {
    const cr = price / 10000000;
    return `₹${cr % 1 === 0 ? cr.toFixed(0) : cr.toFixed(2)} Cr`;
  }
  const lk = price / 100000;
  return `₹${lk % 1 === 0 ? lk.toFixed(0) : lk.toFixed(1)} Lakhs`;
}

export function formatRatePerSqFt(price: number, areaSqFt: number, purpose: "Buy" | "Rent"): string {
  if (areaSqFt <= 0) return "N/A";
  if (purpose === "Rent") {
    return `₹${Math.round(price / areaSqFt)}/sq.ft. mo`;
  }
  return `₹${Math.round(price / areaSqFt).toLocaleString("en-IN")}/sq.ft.`;
}

export function formatDeposit(deposit?: number): string {
  if (!deposit) return "1-2 Months (Negotiable)";
  if (deposit >= 100000) {
    const lk = deposit / 100000;
    return `₹${lk.toFixed(1)} Lakhs`;
  }
  return `₹${deposit.toLocaleString("en-IN")}`;
}
