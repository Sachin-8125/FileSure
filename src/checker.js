const states = {
  AN: "Andaman and Nicobar Islands",
  AP: "Andhra Pradesh",
  AR: "Arunachal Pradesh",
  AS: "Assam",
  BR: "Bihar",
  CH: "Chandigarh",
  CG: "Chhattisgarh",
  CT: "Chhattisgarh",
  DD: "Daman and Diu",
  DN: "Dadra and Nagar Haveli and Daman and Diu",
  DL: "Delhi",
  GA: "Goa",
  GJ: "Gujarat",
  HR: "Haryana",
  HP: "Himachal Pradesh",
  JK: "Jammu and Kashmir",
  JH: "Jharkhand",
  KA: "Karnataka",
  KL: "Kerala",
  LA: "Ladakh",
  LD: "Lakshadweep",
  MH: "Maharashtra",
  ML: "Meghalaya",
  MN: "Manipur",
  MP: "Madhya Pradesh",
  MZ: "Mizoram",
  NL: "Nagaland",
  OD: "Odisha",
  OR: "Odisha",
  PB: "Punjab",
  PY: "Puducherry",
  RJ: "Rajasthan",
  SK: "Sikkim",
  TG: "Telangana",
  TS: "Telangana",
  TN: "Tamil Nadu",
  TR: "Tripura",
  UP: "Uttar Pradesh",
  UK: "Uttarakhand",
  UA: "Uttarakhand",
  WB: "West Bengal",
};
const types = {
  PLC: "Public limited company",
  PTC: "Private limited company",
  OPC: "One-person company",
  NPL: "Not-for-profit company",
  GOI: "Central government company",
  SGC: "State government company",
  FLC: "Public limited company (FLC)",
  FTC: "Foreign private limited company",
  GAP: "General association (public)",
  GAT: "General association (private)",
  ULL: "Public company with unlimited liability",
};

export function checkIdentifier(raw, currentYear = new Date().getFullYear()) {
  const input = String(raw).trim();
  const value = input.replace(/[a-z]/g, (c) => c.toUpperCase());
  const kind = /^[A-Z]{3}-[0-9]{4}$/.test(value)
    ? "LLP"
    : value.length === 21 || (value.length > 8 && !value.includes("-"))
      ? "Company"
      : "Unknown";
  const errors = [];
  const add = (field, message) => errors.push({ field, message });
  const base = { input, value, kind, valid: false, errors, details: null };
  if (kind === "LLP")
    return {
      ...base,
      valid: true,
      details: {
        entity: "LLP",
        listing: null,
        state: null,
        year: null,
        companyType: "Limited liability partnership",
      },
    };
  if (kind === "Unknown") {
    if (/^[A-Z]{3}[0-9]{4}$/.test(value)) {
      add("LLPIN", "The hyphen after the first three letters is missing.");
    } else if (value.includes("-")) {
      if (value.length !== 8)
        add(
          "LLPIN length",
          "An LLPIN must contain eight characters including the hyphen.",
        );
      if (!/^[A-Z]{3}-/.test(value))
        add(
          "LLPIN prefix",
          "The first three characters must be letters, followed by a hyphen.",
        );
      if (!/-[0-9]{4}$/.test(value))
        add("LLPIN number", "The hyphen must be followed by four digits.");
    } else {
      add(
        "Format",
        "Expected a 21-character CIN or an LLPIN in AAA-1234 format.",
      );
    }
    return base;
  }
  if (value.length !== 21) {
    add(
      "Length",
      "CIN must contain exactly 21 characters; received " + value.length + ".",
    );
    return base;
  }
  const listing = value.slice(0, 1),
    industry = value.slice(1, 6);
  const state = value.slice(6, 8),
    yearText = value.slice(8, 12);
  const type = value.slice(12, 15),
    serial = value.slice(15, 21);
  if (!/^[LU]$/.test(listing))
    add("Listing", "First character must be L (listed) or U (unlisted).");
  if (!/^[0-9]{5}$/.test(industry))
    add("Industry code", "Characters 2–6 must be five digits.");
  if (!/^[A-Z]{2}$/.test(state))
    add("State", "Characters 7–8 must be two letters.");
  else if (!Object.hasOwn(states, state))
    add("State", "Unrecognised state code: " + state + ".");
  if (!/^[0-9]{4}$/.test(yearText))
    add("Year", "Characters 9–12 must be four digits.");
  else if (+yearText === 0 || +yearText > currentYear)
    add("Year", "Year must be nonzero and no later than " + currentYear + ".");
  if (!/^[A-Z]{3}$/.test(type))
    add("Company type", "Characters 13–15 must be three letters.");
  else if (!Object.hasOwn(types, type))
    add("Company type", "Unrecognised company type code: " + type + ".");
  if (!/^[0-9]{6}$/.test(serial))
    add("Registration number", "Characters 16–21 must be six digits.");
  if (errors.length) return base;
  return {
    ...base,
    valid: true,
    details: {
      entity: "Company",
      listing: listing === "L" ? "Listed" : "Unlisted",
      state: states[state],
      year: +yearText,
      companyType: types[type],
      industry,
      serial,
    },
  };
}

export function checkBatch(text, currentYear = new Date().getFullYear()) {
  return String(text)
    .split(/\r\n|\n|\r/)
    .filter((line) => line.trim())
    .map((line) => checkIdentifier(line, currentYear));
}
