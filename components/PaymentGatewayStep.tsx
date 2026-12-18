"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  Building2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
  Tag,
  Wallet,
} from "lucide-react";
import { formatMoney } from "@/lib/currency";
import type { CurrencyCode } from "@/lib/types";
import type { PaymentMethod } from "@/app/api/payments/checkout/route";

export interface PaymentReceipt {
  paymentId: string;
  bookingRef: string;
  paidAmountINR: number;
  dueAtPropertyINR: number;
  discountINR: number;
  method: PaymentMethod;
  gatewayMode: string;
  status: string;
}

interface PaymentGatewayStepProps {
  vertical: "flight" | "hotel" | "cab" | "bus";
  itemTitle: string;
  itemSubtitle: string;
  baseAmountINR: number;
  currency: CurrencyCode;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  allowPayAtHotel?: boolean;
  onBack: () => void;
  onSuccess: (receipt: PaymentReceipt) => void;
}

export default function PaymentGatewayStep({
  vertical,
  itemTitle,
  itemSubtitle,
  baseAmountINR,
  currency,
  customerName,
  customerEmail,
  customerPhone,
  allowPayAtHotel = false,
  onBack,
  onSuccess,
}: PaymentGatewayStepProps) {
  const [method, setMethod] = useState<PaymentMethod>("upi");
  const [upiId, setUpiId] = useState("traveler@okicici");
  const [cardNumber, setCardNumber] = useState("4532 8910 2234 9012");
  const [cardExpiry, setCardExpiry] = useState("08/29");
  const [cardCvv, setCardCvv] = useState("412");
  const [cardHolder, setCardHolder] = useState(customerName || "Card Holder");
  const [bankName, setBankName] = useState("HDFC Bank");
  const [walletName, setWalletName] = useState("Amazon Pay");
  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const discountINR =
    appliedPromo === "FLYCHEAP"
      ? Math.min(1800, Math.round(baseAmountINR * 0.04))
      : appliedPromo === "JETFIRST"
      ? Math.min(500, Math.round(baseAmountINR * 0.1))
      : 0;

  const finalINR = Math.max(100, Math.round(baseAmountINR - discountINR));

  const applyPromoCode = () => {
    const clean = promoInput.trim().toUpperCase();
    if (clean === "FLYCHEAP" || clean === "JETFIRST") {
      setAppliedPromo(clean);
      setError(null);
    } else if (clean) {
      setError("Invalid promo code. Try FLYCHEAP or JETFIRST.");
    }
  };

  const handlePaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (method === "card") {
      const digits = cardNumber.replace(/\s+/g, "");
      if (digits.length < 12 || cardCvv.length < 3 || !cardExpiry.includes("/")) {
        setError("Please enter valid card number, MM/YY expiry, and CVV.");
        return;
      }
    }

    setProcessing(true);
    try {
      const res = await fetch("/api/payments/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vertical,
          itemTitle,
          amountINR: baseAmountINR,
          promoCode: appliedPromo,
          method,
          upiId,
          cardLast4: cardNumber.replace(/\s+/g, "").slice(-4),
          bankName,
          walletName,
          customerName,
          customerEmail,
          customerPhone,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Payment failed.");
      } else if (json.receipt) {
        onSuccess(json.receipt);
      }
    } catch {
      setError("Network error contacting payment gateway.");
    } finally {
      setProcessing(false);
    }
  };

  const methods: { id: PaymentMethod; label: string; icon: React.ReactNode }[] = [
    { id: "upi", label: "UPI", icon: <Smartphone className="w-4 h-4" /> },
    { id: "card", label: "Card", icon: <CreditCard className="w-4 h-4" /> },
    { id: "netbanking", label: "NetBanking", icon: <Building2 className="w-4 h-4" /> },
    { id: "wallet", label: "Wallets", icon: <Wallet className="w-4 h-4" /> },
  ];
  if (allowPayAtHotel) {
    methods.push({
      id: "pay_at_hotel",
      label: "Pay at Hotel",
      icon: <ShieldCheck className="w-4 h-4" />,
    });
  }

  return (
    <form onSubmit={handlePaySubmit} className="space-y-4">
      {/* Order Summary + Promo Code */}
      <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2.5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="text-sm font-extrabold text-[#05203C]">{itemTitle}</div>
            <div className="text-xs text-slate-500">{itemSubtitle}</div>
            <div className="text-[11px] text-slate-500 mt-1">
              Booking for: <strong>{customerName}</strong> ({customerPhone})
            </div>
          </div>
          <div className="text-right shrink-0">
            <div className="text-[11px] text-slate-500">Total Payable</div>
            <div className="font-mono text-xl font-extrabold text-[#05203C]">
              {formatMoney(finalINR, currency)}
            </div>
            <div className="text-[10px] font-bold text-[#0C8346]">
              ₹0 Convenience Fee
            </div>
          </div>
        </div>

        {/* Promo Bar */}
        <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center gap-2">
          <div className="flex-1 flex items-center gap-2 bg-white border border-slate-300 rounded-lg px-2.5 py-1.5">
            <Tag className="w-3.5 h-3.5 text-[#0062E3]" />
            <input
              type="text"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              placeholder="Promo code: FLYCHEAP or JETFIRST"
              className="w-full text-xs font-mono uppercase outline-none bg-transparent"
            />
          </div>
          <button
            type="button"
            onClick={applyPromoCode}
            className="px-3 py-1.5 rounded-lg bg-[#05203C] text-white text-xs font-bold cursor-pointer"
          >
            Apply
          </button>
          {discountINR > 0 && (
            <span className="text-xs font-bold text-[#0C8346]">
              Saved {formatMoney(discountINR, currency)} ({appliedPromo})
            </span>
          )}
        </div>
      </div>

      {/* Payment Method Selector */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
            Select Payment Method
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0C8346]">
            <Lock className="w-3 h-3" /> 256-Bit SSL Encrypted
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
          {methods.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMethod(m.id);
                setError(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                method === m.id
                  ? "bg-blue-50 border-[#0062E3] text-[#0062E3]"
                  : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {m.icon}
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        {/* Method Details Box */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
          {method === "upi" && (
            <div className="space-y-2.5">
              <div className="text-xs font-bold text-[#05203C]">
                Pay via Google Pay, PhonePe, Paytm or BHIM UPI
              </div>
              <input
                type="text"
                required
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="Enter UPI ID (e.g. yourname@okaxis)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono outline-none focus:border-[#0062E3]"
              />
              <div className="flex flex-wrap gap-2 text-[11px]">
                {["@okicici", "@okhdfcbank", "@ybl", "@paytm"].map((suffix) => (
                  <button
                    key={suffix}
                    type="button"
                    onClick={() =>
                      setUpiId((prev) => `${prev.split("@")[0] || "user"}${suffix}`)
                    }
                    className="px-2.5 py-1 rounded-md bg-slate-100 hover:bg-blue-50 text-slate-700 font-mono cursor-pointer"
                  >
                    {suffix}
                  </button>
                ))}
              </div>
            </div>
          )}

          {method === "card" && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Card Number
                </label>
                <input
                  type="text"
                  required
                  maxLength={19}
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono outline-none focus:border-[#0062E3]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Expiry (MM/YY)
                </label>
                <input
                  type="text"
                  required
                  maxLength={5}
                  value={cardExpiry}
                  onChange={(e) => setCardExpiry(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono outline-none focus:border-[#0062E3]"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  CVV
                </label>
                <input
                  type="password"
                  required
                  maxLength={4}
                  value={cardCvv}
                  onChange={(e) => setCardCvv(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-mono outline-none focus:border-[#0062E3]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-[11px] font-bold text-slate-600 block mb-1">
                  Name on Card
                </label>
                <input
                  type="text"
                  required
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm outline-none focus:border-[#0062E3]"
                />
              </div>
            </div>
          )}

          {method === "netbanking" && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#05203C] block">
                Select Your Bank
              </label>
              <select
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold outline-none focus:border-[#0062E3]"
              >
                <option>HDFC Bank</option>
                <option>ICICI Bank</option>
                <option>State Bank of India (SBI)</option>
                <option>Axis Bank</option>
                <option>Kotak Mahindra Bank</option>
              </select>
            </div>
          )}

          {method === "wallet" && (
            <div className="space-y-2">
              <label className="text-xs font-bold text-[#05203C] block">
                Choose Digital Wallet
              </label>
              <select
                value={walletName}
                onChange={(e) => setWalletName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold outline-none focus:border-[#0062E3]"
              >
                <option>Amazon Pay</option>
                <option>Paytm Wallet</option>
                <option>PhonePe Wallet</option>
                <option>Mobikwik</option>
              </select>
            </div>
          )}

          {method === "pay_at_hotel" && (
            <div className="text-xs text-slate-600 leading-relaxed">
              <strong>₹0 due today.</strong> Your room will be held with free cancellation, and you pay{" "}
              <strong>{formatMoney(finalINR, currency)}</strong> directly at hotel check-in.
            </div>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-semibold text-rose-700">
          {error}
        </div>
      )}

      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-[#05203C] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <button
          type="submit"
          disabled={processing}
          className="px-6 py-3 rounded-xl bg-[#0062E3] hover:bg-[#0052BF] disabled:bg-slate-400 text-white font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
        >
          <Lock className="w-4 h-4" />
          <span>
            {processing
              ? "Processing Payment..."
              : method === "pay_at_hotel"
              ? "Confirm Reservation (Pay at Hotel)"
              : `Pay ${formatMoney(finalINR, currency)} Securely`}
          </span>
        </button>
      </div>
    </form>
  );
}
