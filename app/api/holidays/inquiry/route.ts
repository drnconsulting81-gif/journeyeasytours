import type { NextRequest } from "next/server";
import { listHolidayInquiries, saveHolidayInquiry } from "@/lib/inquiry-store";
import type { HolidayInquiryPayload } from "@/lib/types";

export async function GET() {
  const inquiries = await listHolidayInquiries();
  return Response.json({ inquiries });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as Partial<HolidayInquiryPayload>;

    if (!body.fullName?.trim() || !body.email?.trim() || !body.phone?.trim()) {
      return Response.json(
        { error: "Full name, email, and phone number are required." },
        { status: 400 }
      );
    }

    if (!body.packageTitle?.trim() || !body.travelDate?.trim()) {
      return Response.json(
        { error: "Package selection and preferred travel date are required." },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email.trim())) {
      return Response.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const saved = await saveHolidayInquiry({
      packageId: body.packageId || "custom",
      packageTitle: body.packageTitle.trim(),
      destination: body.destination?.trim() || "Custom Destination",
      fullName: body.fullName.trim(),
      email: body.email.trim(),
      phone: body.phone.trim(),
      departureCity: body.departureCity?.trim() || "New Delhi",
      travelDate: body.travelDate.trim(),
      adults: Math.max(1, Number(body.adults) || 2),
      children: Math.max(0, Number(body.children) || 0),
      hotelPreference: body.hotelPreference?.trim() || "4 Star",
      budgetPerPerson: body.budgetPerPerson?.trim() || "Flexible",
      specialRequests: body.specialRequests?.trim() || "",
    });

    return Response.json({ inquiry: saved }, { status: 201 });
  } catch {
    return Response.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
