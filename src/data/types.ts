export type Role = "doctor" | "receptionist";

export interface Patient {
  id: string;
  regNo: string;
  name: string;
  age: number;
  gender: "Male" | "Female" | "Other";
  phone: string;
  email: string;
  address: string;
  bloodGroup: string;
  allergies: string[];
  occupation: string;
  active: boolean;
  registeredOn: string;
}

export interface ChiefComplaint {
  id: string;
  patientId: string;
  visitId: string | null;
  complaint: string;
  better?: string[] | null | undefined;
  worse?: string[] | null | undefined;
  diet?: string | null | undefined;
  sleep?: string | null | undefined;
  thermal?: string | null | undefined;
  mentals?: string | null | undefined;
  physicalGenerals?: string | null | undefined;
  createdAt: string;
  updatedAt?: string | null | undefined;
}

export interface CaseHistory {
  diagnosis?: string;
  chiefComplaint?: string;
  presentIllness: string;
  pastHistory: string;
  familyHistory: string;
  diet: string;
  sleep: string;
  thermal: string;
  mentals: string;
  physicalGenerals: string;
  better: string[];
  worse: string[];
  updatedOn: string;
}

export interface Visit {
  id: string;
  patientId: string;
  date: string;
  type: "New" | "Follow-up";
  complaint: string;
  notes: string;
}

export const BOTTLE_POTENCIES = [
  "Q",
  "3X",
  "3CH",
  "6CH",
  "12CH",
  "30CH",
  "200CH",
  "1M",
  "10M",
  "50M",
  "CM",
  "Other",
] as const;
export type BottlePotency = (typeof BOTTLE_POTENCIES)[number];

export const TABLET_POTENCIES = [
  "None",
  "3X",
  "4X",
  "6X",
  "Other",
] as const;
export type TabletPotency = (typeof TABLET_POTENCIES)[number];

export const GLOBULES_POTENCIES = [
  "1 drum",
  "2 drum",
  "3 drum",
  "size 40",
  "Other",
] as const;
export type GlobulesPotency = (typeof GLOBULES_POTENCIES)[number];

export const ML_POTENCIES = [
  "30ml",
  "60ml",
  "100ml",
  "115ml",
  "120ml",
  "180ml",
  "200ml",
  "450ml",
  "500ml",
  "None",
  "Other",
] as const;
export type MlPotency = (typeof ML_POTENCIES)[number];

export const DROPS_POTENCIES = [
  "15ml",
  "20ml",
  "30ml",
  "50ml",
  "100ml",
  "None",
  "Other",
] as const;
export type DropsPotency = (typeof DROPS_POTENCIES)[number];

export const MEDICINE_POTENCIES = [
  "Q",
  "3X",
  "3CH",
  "6CH",
  "12CH",
  "30CH",
  "200CH",
  "1M",
  "10M",
  "50M",
  "CM",
] as const;
export type MedicinePotency = string;

/**
 * Normalizes homeopathic potencies from user and excel inputs:
 * - "\d+x" -> "\d+X" (e.g. "3x" -> "3X", "6x" -> "6X", "12x" -> "12X" decimal scale)
 * - "12c" / "12C" -> "12CH"
 * - "30c" / "30C" -> "30CH"
 * - "200 c" / "200c" / "200C" -> "200CH"
 * - "\d+c" -> "\d+CH"
 * - Standardizes casing (e.g. "30ch" -> "30CH", "1m" -> "1M", "q" -> "Q")
 * - Globules potencies (1 drum, 2 drum, 3 drum, size 40)
 * - ML volumes (e.g. "100ml", "100 ML", "450ml", "30 ml")
 */
export function normalizeMedicinePotency(p: string | null | undefined, _formType?: string): string {
  if (!p) return "";
  const clean = String(p).trim();
  if (!clean || clean === "-") return "";
  const compact = clean.replace(/\s+/g, "");

  // Globules potencies (1 drum, 2 drum, 3 drum, size 40)
  const drumMatch = clean.match(/^(\d+)\s*(?:drum|dram)s?$/i);
  if (drumMatch) {
    return `${drumMatch[1]} drum`;
  }
  if (/^size\s*40$/i.test(clean) || /^40\s*size$/i.test(clean)) {
    return "size 40";
  }

  // Volume in ML (e.g. 100ml, 100 ML, 100 ml, 450ml, 30 ml -> 100ml, 450ml, 30ml)
  const mlMatch = clean.match(/^(\d+(?:\.\d+)?)\s*ml$/i);
  if (mlMatch) {
    return `${mlMatch[1]}ml`;
  }

  // Decimal scale potencies (e.g. 1x, 2x, 3x, 4x, 6x, 12x -> 1X, 2X, 3X, 4X, 6X, 12X)
  // Especially for tablets, 6X is a standard decimal scale potency and must NOT be converted to 6CH
  if (/^\d+x$/i.test(compact)) {
    return compact.toUpperCase();
  }

  // Any number followed by C / c -> CH (e.g. 12c -> 12CH, 30c -> 30CH, 200c -> 200CH)
  const cMatch = compact.match(/^(\d+)[cC]$/);
  if (cMatch) {
    return `${cMatch[1]}CH`;
  }

  // Ensure uppercase for CH potencies (e.g. 30ch -> 30CH)
  const chMatch = compact.match(/^(\d+)[cC][hH]$/i);
  if (chMatch) {
    return `${chMatch[1]}CH`;
  }

  // Common potencies uppercase (Q, MT, CM, 1M, 10M, 50M)
  if (/^(q|mt|cm|\d+m)$/i.test(compact)) {
    return compact.toUpperCase();
  }

  return clean;
}

export function isMlForm(formType: string): boolean {
  if (!formType) return false;
  const norm = formType.trim().toLowerCase();
  return (
    norm === "syrup" ||
    norm === "tonic" ||
    norm === "drops" ||
    norm === "oil" ||
    norm === "shampoo" ||
    norm === "conditioner" ||
    norm === "spray"
  );
}

export function isPotencyApplicable(formType: string): boolean {
  if (!formType) return false;
  const norm = formType.trim().toLowerCase();
  return (
    norm === "bottle" ||
    norm === "bottol" ||
    norm === "tablet" ||
    norm === "tablets" ||
    norm === "globules" ||
    norm === "globule" ||
    isMlForm(norm)
  );
}

export function isBrandApplicable(_formType: string): boolean {
  // Brand name removed for bottle in add inventory as requested
  return false;
}

export function getPotencyOptions(formType: string): readonly string[] {
  if (!formType) return [];
  const norm = formType.trim().toLowerCase();
  if (norm === "bottle" || norm === "bottol") return BOTTLE_POTENCIES;
  if (norm === "tablet" || norm === "tablets") return TABLET_POTENCIES;
  if (norm === "globules" || norm === "globule") return GLOBULES_POTENCIES;
  if (norm === "drops") return DROPS_POTENCIES;
  if (isMlForm(norm)) return ML_POTENCIES;
  return [];
}

export const MEDICINE_FORM_TYPES = [
  "Bottle",
  "Drops",
  "Tablet",
  "Oil",
  "Shampoo",
  "Conditioner",
  "Syrup",
  "3X",
  "4X",
  "6X",
  "Spray",
  "Soap",
  "Ointment",
  "Cream",
  "Capsules",
  "Tonic",
  "Globules",
  "Powder",
] as const;
export type MedicineFormType = (typeof MEDICINE_FORM_TYPES)[number];

export interface Medicine {
  id: string;
  name: string;
  brand: string;
  potency: string;
  formType: string;
  potencies?: string[];
  stock: number;
  price: number;
  active?: boolean;
  createdAt?: string;
}

export type PrescriptionItemType = "stock" | "compound";

export interface PrescriptionItem {
  id: string;
  type?: PrescriptionItemType;
  medicineId: string;
  medicineName: string;
  brand?: string;
  formType?: string;
  potency: string;
  dosage: string;
  frequency: string;
  duration: string;
  quantity: number;
  instructions: string;
  composition?: string;
  showComposition?: boolean;
  price?: number | undefined;
}

export interface Prescription {
  id: string;
  patientId: string;
  visitId: string;
  date: string;
  items: PrescriptionItem[];
  followUpDate: string | null;
  isRefill: boolean;
  notes: string;
}

export interface BillItem {
  label: string;
  qty: number;
  rate: number;
}

export type BillStatus = "Paid" | "Pending" | "Partial";

export interface Bill {
  id: string;
  invoiceNo: string;
  patientId: string;
  prescriptionId: string | null;
  date: string;
  items: BillItem[];
  status: BillStatus;
  paymentMode: "Cash" | "UPI" | "Card" | null;
  amountReceived: number;
  readyForPayment: boolean;
}

export type FollowUpStatus = "Pending" | "Completed" | "Missed" | "Cancelled";

export interface FollowUp {
  id: string;
  patientId: string;
  dueDate: string;
  reason: string;
  status: FollowUpStatus;
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
}

export interface ClinicSettings {
  consultationFee: number;
  followUpFee: number;
  registrationFee: number;
  lowStockThreshold: number;
  clinicName: string;
  address: string;
  phone: string;
  doctorName: string;
  logoDataUrl: string | null;
}

export interface Template {
  id: string;
  name: string;
  items: Omit<PrescriptionItem, "id">[];
}
