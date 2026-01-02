export const TAX_CONSTANTS = {
  PIT: {
    EXEMPT_THRESHOLD: 800000,
    RELIEFS: {
      PENSION_RATE: 0.08,  // 8% of Gross
      PENSION_EMPLOYER_RATE: 0.10, // 10% Employer contribution (Non-taxable)
      NHF_RATE: 0.025,    // 2.5% of Gross
      RENT_RATE: 0.20,    // 20% of Rent Paid
      RENT_CAP: 500000,
      LIFE_CAP: 100000,
      NHIS_RATE: 0.05,    // Up to 5% estimated
    },
    BRACKETS: [
      { limit: 800000, rate: 0.00 },
      { limit: 3000000, rate: 0.15 },  // Cumulative up to 3M
      { limit: 12000000, rate: 0.18 }, // Cumulative up to 12M
      { limit: 25000000, rate: 0.21 }, // Cumulative up to 25M
      { limit: 50000000, rate: 0.23 }, // Cumulative up to 50M
      { limit: Infinity, rate: 0.25 }
    ]
  },
  CIT: {
    SMALL_TURNOVER_LIMIT: 100000000,
    SMALL_ASSETS_LIMIT: 250000000,
    RATE_STANDARD: 0.30,
    DEV_LEVY_RATE: 0.04
  },
  VAT: {
    RATE: 0.075,
    REGISTRATION_THRESHOLD: 25000000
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
