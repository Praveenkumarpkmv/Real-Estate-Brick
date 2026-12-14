"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export type CurrencyCode = "INR" | "USD" | "AED" | "GBP" | "EUR";

interface CurrencyRate {
  code: CurrencyCode;
  symbol: string;
  name: string;
  rateAgainstINR: number; // e.g. 1 USD = 86.85 INR -> rate = 1 / 86.85
  format: (inrAmount: number, purpose: "Buy" | "Rent") => string;
}

export const CURRENCY_RATES: Record<CurrencyCode, CurrencyRate> = {
  INR: {
    code: "INR",
    symbol: "₹",
    name: "Indian Rupee",
    rateAgainstINR: 1,
    format: (inr, purpose) => {
      if (purpose === "Rent") {
        if (inr >= 100000) {
          return `₹${(inr / 100000).toFixed(2)} Lakhs / mo`;
        }
        return `₹${inr.toLocaleString("en-IN")} / mo`;
      }
      if (inr >= 10000000) {
        return `₹${(inr / 10000000).toFixed(2)} Cr`;
      }
      if (inr >= 100000) {
        return `₹${(inr / 100000).toFixed(2)} Lakhs`;
      }
      return `₹${inr.toLocaleString("en-IN")}`;
    },
  },
  USD: {
    code: "USD",
    symbol: "$",
    name: "US Dollar",
    rateAgainstINR: 1 / 86.85,
    format: (inr, purpose) => {
      const usd = inr / 86.85;
      if (purpose === "Rent") {
        return `$${Math.round(usd).toLocaleString("en-US")} / mo`;
      }
      if (usd >= 1000000) {
        return `$${(usd / 1000000).toFixed(2)}M`;
      }
      return `$${Math.round(usd).toLocaleString("en-US")}`;
    },
  },
  AED: {
    code: "AED",
    symbol: "AED",
    name: "UAE Dirham",
    rateAgainstINR: 3.6725 / 86.85,
    format: (inr, purpose) => {
      const aed = (inr / 86.85) * 3.6725;
      if (purpose === "Rent") {
        return `AED ${Math.round(aed).toLocaleString("en-US")} / mo`;
      }
      if (aed >= 1000000) {
        return `AED ${(aed / 1000000).toFixed(2)}M`;
      }
      return `AED ${Math.round(aed).toLocaleString("en-US")}`;
    },
  },
  GBP: {
    code: "GBP",
    symbol: "£",
    name: "British Pound",
    rateAgainstINR: 1 / 109.5,
    format: (inr, purpose) => {
      const gbp = inr / 109.5;
      if (purpose === "Rent") {
        return `£${Math.round(gbp).toLocaleString("en-GB")} / mo`;
      }
      if (gbp >= 1000000) {
        return `£${(gbp / 1000000).toFixed(2)}M`;
      }
      return `£${Math.round(gbp).toLocaleString("en-GB")}`;
    },
  },
  EUR: {
    code: "EUR",
    symbol: "€",
    name: "Euro",
    rateAgainstINR: 1 / 91.2,
    format: (inr, purpose) => {
      const eur = inr / 91.2;
      if (purpose === "Rent") {
        return `€${Math.round(eur).toLocaleString("en-DE")} / mo`;
      }
      if (eur >= 1000000) {
        return `€${(eur / 1000000).toFixed(2)}M`;
      }
      return `€${Math.round(eur).toLocaleString("en-DE")}`;
    },
  },
};

interface CurrencyContextType {
  currency: CurrencyCode;
  setCurrency: (c: CurrencyCode) => void;
  formatPrice: (inrAmount: number, purpose?: "Buy" | "Rent") => string;
}

const CurrencyContext = createContext<CurrencyContextType>({
  currency: "INR",
  setCurrency: () => {},
  formatPrice: (inr, purpose = "Buy") => CURRENCY_RATES.INR.format(inr, purpose),
});

const STORAGE_KEY = "brick_currency_preference_v1";

export function CurrencyProvider({ children }: { children: React.ReactNode }) {
  const [currency, setCurrencyState] = useState<CurrencyCode>("INR");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as CurrencyCode;
      if (saved && CURRENCY_RATES[saved]) {
        setCurrencyState(saved);
      }
    } catch {
      // Ignore
    }
  }, []);

  const setCurrency = (c: CurrencyCode) => {
    setCurrencyState(c);
    try {
      localStorage.setItem(STORAGE_KEY, c);
    } catch {
      // Ignore
    }
  };

  const formatPrice = (inrAmount: number, purpose: "Buy" | "Rent" = "Buy") => {
    const rateObj = CURRENCY_RATES[currency] || CURRENCY_RATES.INR;
    return rateObj.format(inrAmount, purpose);
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatPrice }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
