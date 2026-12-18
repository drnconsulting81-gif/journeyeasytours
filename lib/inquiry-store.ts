import { promises as fs } from "fs";
import path from "path";
import type { HolidayInquiryPayload, HolidayInquiryRecord } from "./types";

const DATA_DIR = path.join(process.cwd(), ".data");
const INQUIRIES_FILE = path.join(DATA_DIR, "holiday-inquiries.json");

const memoryStore: HolidayInquiryRecord[] = [];

export async function saveHolidayInquiry(
  payload: HolidayInquiryPayload
): Promise<HolidayInquiryRecord> {
  const randomCode = Math.random().toString(36).substring(2, 7).toUpperCase();
  const record: HolidayInquiryRecord = {
    ...payload,
    id: `inq-${Date.now()}-${randomCode}`,
    referenceNumber: `JET-${new Date().getFullYear()}-${randomCode}`,
    createdAt: new Date().toISOString(),
    status: "Received",
  };

  memoryStore.unshift(record);

  try {
    await fs.mkdir(DATA_DIR, { recursive: true });
    let existing: HolidayInquiryRecord[] = [];
    try {
      const raw = await fs.readFile(INQUIRIES_FILE, "utf8");
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) existing = parsed;
    } catch {
      existing = [];
    }
    const updated = [record, ...existing].slice(0, 100);
    await fs.writeFile(INQUIRIES_FILE, JSON.stringify(updated, null, 2), "utf8");
  } catch {
    // Fallback to in-memory store if filesystem is read-only (e.g. serverless)
  }

  return record;
}

export async function listHolidayInquiries(): Promise<HolidayInquiryRecord[]> {
  try {
    const raw = await fs.readFile(INQUIRIES_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore if file doesn't exist yet
  }
  return memoryStore;
}
