export const MAIN_PHONE = "9701524429"; // HQ (Telangana) sales line

export const regionalContacts = [
  { phone: "9701524429", states: "Telangana, Andhra Pradesh, Karnataka" },
  { phone: "7207284429", states: "Chhattisgarh, Odisha, Madhya Pradesh" },
  { phone: "7207154429", states: "Maharashtra, Kerala, Tamil Nadu, Uttar Pradesh" },
] as const;

export const WHATSAPP_NUMBER = "7207284429";

export const telHref = (phone: string) => `tel:+91${phone}`;

export const whatsappHref = (text?: string) =>
  `https://wa.me/91${WHATSAPP_NUMBER}${text ? `?text=${encodeURIComponent(text)}` : ""}`;

export type Showroom = { city: string; state: string; type: "HQ" | "Capital" };

export const showrooms: Showroom[] = [
  { city: "Hyderabad", state: "Telangana", type: "HQ" },
  { city: "Amaravati", state: "Andhra Pradesh", type: "Capital" },
  { city: "Bengaluru", state: "Karnataka", type: "Capital" },
  { city: "Chennai", state: "Tamil Nadu", type: "Capital" },
  { city: "Mumbai", state: "Maharashtra", type: "Capital" },
  { city: "Thiruvananthapuram", state: "Kerala", type: "Capital" },
  { city: "Bhubaneswar", state: "Odisha", type: "Capital" },
  { city: "Raipur", state: "Chhattisgarh", type: "Capital" },
  { city: "Bhopal", state: "Madhya Pradesh", type: "Capital" },
  { city: "Lucknow", state: "Uttar Pradesh", type: "Capital" },
];
