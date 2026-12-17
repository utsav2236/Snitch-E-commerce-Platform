import { createRequire } from "module";

const require = createRequire(import.meta.url);
const { findByPincode } = require("@twin.techies/india-pincode");

const INDIAN_STATES_AND_UTS = [
  "andhra pradesh",
  "arunachal pradesh",
  "assam",
  "bihar",
  "chhattisgarh",
  "goa",
  "gujarat",
  "haryana",
  "himachal pradesh",
  "jharkhand",
  "karnataka",
  "kerala",
  "madhya pradesh",
  "maharashtra",
  "manipur",
  "meghalaya",
  "mizoram",
  "nagaland",
  "odisha",
  "orissa",
  "punjab",
  "rajasthan",
  "sikkim",
  "tamil nadu",
  "telangana",
  "tripura",
  "uttar pradesh",
  "uttarakhand",
  "west bengal",
  "new delhi",
  "delhi",
  "chandigarh",
  "puducherry",
  "pondicherry",
  "jammu and kashmir",
  "ladakh",
  "lakshadweep",
  "andaman and nicobar",
  "dadra and nagar haveli",
  "daman and diu",
];

function toTitleCase(str) {
  return String(str || "")
    .trim()
    .toLowerCase()
    .replace(/\b([a-z])/g, (match) => match.toUpperCase());
}

export function lookupIndianPincode(rawPincode) {
  const pin = String(rawPincode || "").trim();
  if (!/^[1-9]\d{5}$/.test(pin)) {
    return null;
  }

  try {
    const result = findByPincode(pin);
    if (!result) return null;

    const city = toTitleCase(
      result.offices?.[0]?.city || result.district || "",
    );
    const state = toTitleCase(result.state || "");

    if (!city || !state) return null;

    return {
      pincode: pin,
      city,
      state,
    };
  } catch {
    return null;
  }
}

export function validateAndNormalizeAddress(addr) {
  const fullName = String(addr?.fullName || "").trim();
  const phone = String(addr?.phone || "")
    .replace(/[\s-]+/g, "")
    .trim();
  const street = String(addr?.street || "").trim();
  const pincode = String(addr?.pincode || "").trim();
  const isDefault = Boolean(addr?.isDefault);

  if (
    fullName.length < 2 ||
    fullName.length > 80 ||
    !/[a-zA-Z]{2,}/.test(fullName)
  ) {
    return {
      valid: false,
      message:
        "Recipient full name must be 2 to 80 characters and contain at least 2 letters.",
    };
  }

  if (!/^\d{10}$/.test(phone)) {
    return {
      valid: false,
      message: "Phone number must be a valid 10-digit number.",
    };
  }

  if (street.length < 3 || street.length > 200) {
    return {
      valid: false,
      message: "Street address must be between 3 and 200 characters.",
    };
  }

  const alnumCount = (street.match(/[a-zA-Z0-9]/g) || []).length;
  if (alnumCount < 2) {
    return {
      valid: false,
      message: "Street address must contain at least 2 letters or numbers.",
    };
  }

  const uniqueChars = new Set(street.toLowerCase().replace(/\s+/g, ""));
  if (uniqueChars.size <= 1) {
    return {
      valid: false,
      message: "Street address cannot consist of a single repeated character.",
    };
  }

  const normalizedStreet = street.toLowerCase();
  const matchedStates = new Set();
  for (const stateName of INDIAN_STATES_AND_UTS) {
    const regex = new RegExp(`\\b${stateName}\\b`, "i");
    if (regex.test(normalizedStreet)) {
      if (stateName === "delhi" && matchedStates.has("new delhi")) continue;
      matchedStates.add(stateName);
    }
  }

  if (matchedStates.size >= 2) {
    return {
      valid: false,
      message:
        "Street address cannot contain multiple state names. Please enter a single valid address.",
    };
  }

  const pinData = lookupIndianPincode(pincode);
  if (!pinData) {
    return {
      valid: false,
      message:
        "Invalid Indian pincode. Please enter a valid 6-digit pincode.",
    };
  }

  return {
    valid: true,
    address: {
      ...(addr?._id ? { _id: addr._id } : {}),
      fullName,
      phone,
      street,
      city: pinData.city,
      state: pinData.state,
      pincode: pinData.pincode,
      isDefault,
    },
  };
}

export function formatVerifiedAddress(addr) {
  return `${addr.fullName} (${addr.phone}) - ${addr.street}, ${addr.city}, ${addr.state} - ${addr.pincode}`;
}
