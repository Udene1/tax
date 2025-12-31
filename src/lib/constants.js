export const TAX_CONSTANTS = {
  VAT: {
    RATE: 0.075,
  },
  CIT: {
    SMALL_COMPANY_TURNOVER_THRESHOLD: 100000000,
    SMALL_COMPANY_ASSETS_THRESHOLD: 250000000,
    RATE_STANDARD: 0.30,
    RATE_SMALL: 0,
    DEV_LEVY: 0.04,
  },
  PIT: {
    EXEMPT_THRESHOLD: 800000,
    RELIEFS: {
      PENSION_RATE: 0.08,
      NHF_RATE: 0.025,
      RENT_RATE: 0.20,
      RENT_CAP: 500000,
    },
  }
};

export const EXPENSE_CATEGORIES = [
  "Rent",
  "Salaries/Wages",
  "Utilities",
  "Fuel/Transport",
  "Marketing/Advertising",
  "Stock Purchases",
  "Generator/Fuel",
  "POS/Bank Charges",
  "Repairs/Maintenance",
  "Interest on Loans",
  "Bad Debts",
  "Pre-commencement Expenses",
  "Other"
];

export const BUSINESS_TYPES = {
    SOLE_TRADER: "Sole Trader / Freelancer",
    COMPANY: "Registered Company (LTD)",
    EMPLOYEE: "Employee (PAYE)"
};
