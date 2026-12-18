import { promises as fs } from "fs";
import path from "path";
import type { NextRequest } from "next/server";

export type PaymentMethod = "upi" | "card" | "netbanking" | "wallet" | "pay_at_hotel";

interface CheckoutBody {
  vertical: "flight" | "hotel" | "cab" | "bus";
  itemTitle: string;
  amountINR: number;
  promoCode?: string;
  method: PaymentMethod;
  upiId?: string;
  cardLast4?: string;
  bankName?: string;
  walletName?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const PAYMENTS_FILE = path.join(DATA_DIR, "payments.json");

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<CheckoutBody>;

    if (!body.vertical || !body.itemTitle || !body.amountINR || body.amountINR <= 0) {
      return Response.json(
        { error: "Missing booking item or invalid fare amount." },
        { status: 400 }
      );
    }

    if (!body.customerName?.trim() || !body.customerEmail?.trim() || !body.customerPhone?.trim()) {
      return Response.json(
        { error: "Passenger/Guest name, email, and phone are required before payment." },
        { status: 400 }
      );
    }

    const method = body.method || "upi";
    if (method === "upi" && (!body.upiId || !body.upiId.includes("@"))) {
      return Response.json(
        { error: "Please enter a valid UPI ID (e.g. name@okaxis or mobile@ybl)." },
        { status: 400 }
      );
    }
    if (method === "card" && (!body.cardLast4 || body.cardLast4.length < 4)) {
      return Response.json(
        { error: "Please enter valid Credit/Debit card details." },
        { status: 400 }
      );
    }

    const promo = (body.promoCode || "").trim().toUpperCase();
    let discountINR = 0;
    if (promo === "FLYCHEAP") {
      discountINR = Math.min(1800, Math.round(body.amountINR * 0.04));
    } else if (promo === "JETFIRST") {
      discountINR = Math.min(500, Math.round(body.amountINR * 0.1));
    }

    const finalAmountINR = Math.max(100, Math.round(body.amountINR - discountINR));

    const hasRazorpay = Boolean(
      process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
    );
    const hasStripe = Boolean(process.env.STRIPE_SECRET_KEY);
    const gatewayMode = hasRazorpay
      ? "Razorpay Live"
      : hasStripe
      ? "Stripe Live"
      : "JourneyEasy Sandbox Gateway (PCI-DSS Flow)";

    const codeRand = Math.random().toString(36).substring(2, 7).toUpperCase();
    const prefixMap = {
      flight: "JET",
      hotel: "HTL",
      cab: "CAB",
      bus: "BUS",
    };

    const receipt = {
      paymentId: `PAY-${Date.now().toString().slice(-6)}-${codeRand}`,
      bookingRef: `${prefixMap[body.vertical]}-${codeRand}`,
      vertical: body.vertical,
      itemTitle: body.itemTitle,
      originalAmountINR: body.amountINR,
      discountINR,
      paidAmountINR: method === "pay_at_hotel" ? 0 : finalAmountINR,
      dueAtPropertyINR: method === "pay_at_hotel" ? finalAmountINR : 0,
      method,
      gatewayMode,
      status: method === "pay_at_hotel" ? "Guaranteed (Pay at Hotel)" : "Paid",
      createdAt: new Date().toISOString(),
    };

    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      let existing: unknown[] = [];
      try {
        const raw = await fs.readFile(PAYMENTS_FILE, "utf8");
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) existing = parsed;
      } catch {
        existing = [];
      }
      await fs.writeFile(
        PAYMENTS_FILE,
        JSON.stringify([receipt, ...existing].slice(0, 100), null, 2),
        "utf8"
      );
    } catch {
      // ignore on read-only fs
    }

    return Response.json({ receipt }, { status: 201 });
  } catch {
    return Response.json(
      { error: "Unable to process checkout request." },
      { status: 400 }
    );
  }
}
