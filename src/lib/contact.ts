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

export const showrooms = [
  { city: "Hyderabad", state: "Telangana", type: "HQ" },
  { city: "Amaravati", state: "Andhra Pradesh" },
  { city: "Bengaluru", state: "Karnataka" },
  { city: "Chennai", state: "Tamil Nadu" },
  { city: "Mumbai", state: "Maharashtra" },
  { city: "Thiruvananthapuram", state: "Kerala" },
  { city: "Bhubaneswar", state: "Odisha" },
  { city: "Raipur", state: "Chhattisgarh" },
  { city: "Bhopal", state: "Madhya Pradesh" },
  { city: "Lucknow", state: "Uttar Pradesh" },
] as const;
