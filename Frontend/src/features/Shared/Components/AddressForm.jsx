import React, { useEffect, useRef, useState } from "react";
import { lookupPincode } from "../../auth/service/auth.api";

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

const AddressForm = ({
  initialValues = null,
  submitLabel = "Save Address",
  onSubmit,
  onCancel,
  showDefaultCheckbox = true,
  defaultChecked = false,
  submitting = false,
}) => {
  const [fullName, setFullName] = useState(initialValues?.fullName || "");
  const [phone, setPhone] = useState(
    String(initialValues?.phone || "").replace(/\D/g, "").slice(0, 10),
  );
  const [pincode, setPincode] = useState(
    String(initialValues?.pincode || "").replace(/\D/g, "").slice(0, 6),
  );
  const [city, setCity] = useState(initialValues?.city || "");
  const [state, setState] = useState(initialValues?.state || "");
  const [street, setStreet] = useState(initialValues?.street || "");
  const [isDefault, setIsDefault] = useState(
    initialValues ? Boolean(initialValues.isDefault) : Boolean(defaultChecked),
  );

  const [checkingPincode, setCheckingPincode] = useState(false);
  const [pincodeVerified, setPincodeVerified] = useState(false);
  const [pincodeError, setPincodeError] = useState("");
  const [formError, setFormError] = useState("");
  const lookupSeqRef = useRef(0);

  const verifyPincodeValue = async (pin) => {
    const seq = ++lookupSeqRef.current;
    if (!/^[1-9]\d{5}$/.test(pin)) {
      setCheckingPincode(false);
      setPincodeVerified(false);
      setCity("");
      setState("");
      setPincodeError(
        "Invalid Indian pincode. Please enter a valid 6-digit pincode.",
      );
      return;
    }

    try {
      setCheckingPincode(true);
      setPincodeError("");
      const data = await lookupPincode(pin);
      if (seq !== lookupSeqRef.current) return;
      setCity(data.city || "");
      setState(data.state || "");
      setPincodeVerified(true);
      setPincodeError("");
    } catch {
      if (seq !== lookupSeqRef.current) return;
      setCity("");
      setState("");
      setPincodeVerified(false);
      setPincodeError(
        "Invalid Indian pincode. Please enter a valid 6-digit pincode.",
      );
    } finally {
      if (seq === lookupSeqRef.current) {
        setCheckingPincode(false);
      }
    }
  };

  useEffect(() => {
    const initialPin = String(initialValues?.pincode || "")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (initialPin.length === 6) {
      verifyPincodeValue(initialPin);
    }
  }, []);

  const handlePhoneChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
    setPhone(digits);
    if (formError) setFormError("");
  };

  const handlePincodeChange = (e) => {
    const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
    setPincode(digits);
    if (formError) setFormError("");

    if (digits.length < 6) {
      lookupSeqRef.current += 1;
      setCheckingPincode(false);
      setPincodeVerified(false);
      setCity("");
      setState("");
      setPincodeError("");
      return;
    }

    verifyPincodeValue(digits);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    const cleanName = fullName.trim();
    const cleanStreet = street.trim();

    if (
      cleanName.length < 2 ||
      cleanName.length > 80 ||
      !/[a-zA-Z]{2,}/.test(cleanName)
    ) {
      setFormError(
        "Recipient full name must be 2 to 80 characters and contain at least 2 letters.",
      );
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      setFormError("Phone number must be a valid 10-digit number.");
      return;
    }

    if (!pincodeVerified || !city || !state) {
      setFormError(
        "Please enter a valid 6-digit Indian pincode to verify city and state.",
      );
      return;
    }

    if (cleanStreet.length < 3 || cleanStreet.length > 200) {
      setFormError("Street address must be between 3 and 200 characters.");
      return;
    }

    const alnumCount = (cleanStreet.match(/[a-zA-Z0-9]/g) || []).length;
    if (alnumCount < 2) {
      setFormError("Street address must contain at least 2 letters or numbers.");
      return;
    }

    const uniqueChars = new Set(cleanStreet.toLowerCase().replace(/\s+/g, ""));
    if (uniqueChars.size <= 1) {
      setFormError(
        "Street address cannot consist of a single repeated character.",
      );
      return;
    }

    const normalizedStreet = cleanStreet.toLowerCase();
    const matchedStates = new Set();
    for (const stateName of INDIAN_STATES_AND_UTS) {
      const regex = new RegExp(`\\b${stateName}\\b`, "i");
      if (regex.test(normalizedStreet)) {
        if (stateName === "delhi" && matchedStates.has("new delhi")) continue;
        matchedStates.add(stateName);
      }
    }
    if (matchedStates.size >= 2) {
      setFormError(
        "Street address cannot contain multiple state names. Please enter a single valid address.",
      );
      return;
    }

    await onSubmit({
      ...(initialValues?._id ? { _id: initialValues._id } : {}),
      fullName: cleanName,
      phone,
      pincode,
      city,
      state,
      street: cleanStreet,
      isDefault: Boolean(isDefault),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
            Recipient Full Name *
          </label>
          <input
            type="text"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              if (formError) setFormError("");
            }}
            placeholder="Your Name"
            className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm text-[#1b1c1a] outline-none focus:border-[#C9A96E]"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
            10-Digit Phone Number *
          </label>
          <input
            type="tel"
            inputMode="numeric"
            value={phone}
            onChange={handlePhoneChange}
            placeholder="Your Phone Number"
            maxLength={10}
            className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm text-[#1b1c1a] outline-none focus:border-[#C9A96E]"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
          6-Digit Pincode *
        </label>
        <input
          type="text"
          inputMode="numeric"
          value={pincode}
          onChange={handlePincodeChange}
          placeholder="Your Pincode"
          maxLength={6}
          className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm text-[#1b1c1a] outline-none focus:border-[#C9A96E]"
        />
        {checkingPincode && (
          <p className="text-[11px] text-[#7A6E63]">Checking pincode...</p>
        )}
        {!checkingPincode && pincodeVerified && city && state && (
          <p className="text-[11px] text-[#2f5a2e] font-medium">
            Verified: {city}, {state}
          </p>
        )}
        {!checkingPincode && pincodeError && (
          <p className="text-[11px] text-[#ba1a1a]">{pincodeError}</p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
            City
          </label>
          <input
            type="text"
            value={city}
            readOnly
            placeholder="Auto-filled from pincode"
            className="w-full bg-[#f5f3f0] border border-[#e4e2df] px-3 py-2.5 text-xs text-[#4d463a] outline-none cursor-not-allowed"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
            State
          </label>
          <input
            type="text"
            value={state}
            readOnly
            placeholder="Auto-filled from pincode"
            className="w-full bg-[#f5f3f0] border border-[#e4e2df] px-3 py-2.5 text-xs text-[#4d463a] outline-none cursor-not-allowed"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] uppercase tracking-[0.18em] font-medium text-[#7A6E63]">
          House / Flat No., Building &amp; Street Address *
        </label>
        <input
          type="text"
          value={street}
          onChange={(e) => {
            setStreet(e.target.value);
            if (formError) setFormError("");
          }}
          placeholder="Your Street Address"
          className="w-full bg-transparent border-b border-[#d0c5b5] py-2.5 text-sm text-[#1b1c1a] outline-none focus:border-[#C9A96E]"
        />
      </div>

      {showDefaultCheckbox && (
        <label className="flex items-center gap-2.5 text-xs text-[#4d463a] cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => {
              setIsDefault(e.target.checked);
              if (formError) setFormError("");
            }}
          />
          <span>Set as default shipping address</span>
        </label>
      )}

      {formError && (
        <div
          className="px-4 py-3 text-xs border"
          style={{
            color: "#ba1a1a",
            backgroundColor: "rgba(186, 26, 26, 0.06)",
            borderColor: "rgba(186, 26, 26, 0.25)",
          }}
        >
          {formError}
        </div>
      )}

      <div className="flex flex-wrap justify-end gap-3 pt-2">
        {onCancel && (
          <button
            type="button"
            disabled={submitting}
            onClick={onCancel}
            className="px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] border border-[#e4e2df] text-[#7A6E63] hover:text-[#1b1c1a] cursor-pointer disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={submitting || checkingPincode || !pincodeVerified}
          className="px-7 py-3 text-[10px] uppercase tracking-[0.22em] font-medium bg-[#1b1c1a] text-[#fbf9f6] hover:bg-[#745a27] transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
};

export default AddressForm;
