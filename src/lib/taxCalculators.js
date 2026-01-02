import { TAX_CONSTANTS } from './constants';

/**
 * Calculate VAT based on income and expenses
 * @param {Array} incomeEntries - List of income objects { amount }
 * @param {Array} expenseEntries - List of expense objects { vatPaid }
 */
export const calculateVAT = (incomeEntries, expenseEntries) => {
    // Output VAT: 7.5% on all revenue (assuming all vatable for MVP estimate)
    const outputVAT = incomeEntries.reduce((total, entry) => {
        return total + (entry.amount * TAX_CONSTANTS.VAT.RATE);
    }, 0);

    // Input VAT: Sum of VAT paid on expenses
    const inputVAT = expenseEntries.reduce((total, entry) => {
        return total + (entry.vatPaid || 0);
    }, 0);

    return {
        outputVAT,
        inputVAT,
        payable: Math.max(0, outputVAT - inputVAT)
    };
};

/**
 * Calculate Company Income Tax (CIT)
 * @param {number} turnover - Total Annual Revenue
 * @param {number} assets - Total Fixed Assets value
 * @param {number} profit - Taxable Profit (Revenue - Allowable Expenses)
 */
export const calculateCIT = (turnover, assets = 0, profit) => {
    // Check Small Company Exemption
    const isSmallCompany = turnover <= TAX_CONSTANTS.CIT.SMALL_COMPANY_TURNOVER_THRESHOLD &&
        assets <= TAX_CONSTANTS.CIT.SMALL_COMPANY_ASSETS_THRESHOLD;

    if (isSmallCompany) {
        return {
            cit: 0,
            devLevy: 0,
            isExempt: true,
            totalTax: 0,
            message: "Exempt (Small Company)"
        };
    }

    // Medium/Large Company Rules
    const cit = Math.max(0, profit * TAX_CONSTANTS.CIT.RATE_STANDARD);
    // Development Levy (4% on profit)
    const devLevy = Math.max(0, profit * TAX_CONSTANTS.CIT.DEV_LEVY);

    return {
        cit,
        devLevy,
        isExempt: false,
        totalTax: cit + devLevy,
        message: "Standard CIT Rate Applied"
    };
};

/**
 * Calculate Personal Income Tax (PIT) for Sole Traders/Employees
 * @param {number} annualIncome - Total Annual Income
 * @param {number} expenses - Allowable Business Expenses (0 for employees)
 * @param {Object} reliefs - { rentPaid: number }
 */
export const calculatePIT = (annualIncome, expenses = 0, reliefs = {}) => {
    const grossIncome = annualIncome;
    const taxableIncomeBeforeReliefs = Math.max(0, grossIncome - expenses);

    // 1. Exemption Check (Standard ₦800k threshold on Chargeable Income usually, but practically on Assessable for low earners)
    if (taxableIncomeBeforeReliefs <= 800000) {
        return {
            tax: 0,
            chargeableIncome: 0,
            totalRelief: 0,
            breakdown: [],
            message: "Exempt (Income ≤ ₦800k)"
        };
    }

    // 2. Calculate Reliefs
    let totalRelief = 0;

    // CRA: Higher of 200k or 1% Gross + 20% of Earned Income (Assessable)
    // Simplified for MVP: 200k + 20% of Gross/Assessable
    const cra = Math.max(200000, 0.01 * grossIncome) + (0.20 * taxableIncomeBeforeReliefs);
    totalRelief += cra;

    // Pension (8%) & NHF (2.5%)
    totalRelief += (grossIncome * (TAX_CONSTANTS.PIT.RELIEFS.PENSION_RATE || 0.08));
    totalRelief += (grossIncome * (TAX_CONSTANTS.PIT.RELIEFS.NHF_RATE || 0.025));

    // Rent Relief (20% of rent paid, capped at 500k)
    if (reliefs.rentPaid) {
        const rentRelief = Math.min(reliefs.rentPaid * 0.20, 500000);
        totalRelief += rentRelief;
    }

    // Life Assurance
    if (reliefs.lifeAssurance) {
        totalRelief += reliefs.lifeAssurance;
    }

    // 3. Chargeable Income
    const chargeableIncome = Math.max(0, taxableIncomeBeforeReliefs - totalRelief);

    // 4. Rate Bands (2026 Strict Progressive)
    // 1st ₦800k @ 0%
    // Next ₦2.2M @ 15% (Cumulative 3M)
    // Next ₦3.0M @ 18% (Cumulative 6M)
    // Next ₦5.0M @ 21% (Cumulative 11M)
    // Next ₦9.0M @ 23% (Cumulative 20M)
    // Above ₦20M @ 25%

    let tax = 0;
    let remaining = chargeableIncome;
    let breakdown = [];

    // Band 1: 0 - 800k @ 0%
    const band1 = Math.min(remaining, 800000);
    remaining -= band1;
    breakdown.push(`First ₦${band1.toLocaleString()} @ 0%: ₦0`);

    if (remaining > 0) {
        // Band 2: Next 2.2M @ 15%
        const band2 = Math.min(remaining, 2200000);
        const tax2 = band2 * 0.15;
        tax += tax2;
        remaining -= band2;
        breakdown.push(`Next ₦${band2.toLocaleString()} @ 15%: ₦${tax2.toLocaleString()}`);
    }

    if (remaining > 0) {
        // Band 3: Next 3M @ 18%
        const band3 = Math.min(remaining, 3000000);
        const tax3 = band3 * 0.18;
        tax += tax3;
        remaining -= band3;
        breakdown.push(`Next ₦${band3.toLocaleString()} @ 18%: ₦${tax3.toLocaleString()}`);
    }

    if (remaining > 0) {
        // Band 4: Next 5M @ 21%
        const band4 = Math.min(remaining, 5000000);
        const tax4 = band4 * 0.21;
        tax += tax4;
        remaining -= band4;
        breakdown.push(`Next ₦${band4.toLocaleString()} @ 21%: ₦${tax4.toLocaleString()}`);
    }

    if (remaining > 0) {
        // Band 5: Next 9M @ 23%
        const band5 = Math.min(remaining, 9000000);
        const tax5 = band5 * 0.23;
        tax += tax5;
        remaining -= band5;
        breakdown.push(`Next ₦${band5.toLocaleString()} @ 23%: ₦${tax5.toLocaleString()}`);
    }

    if (remaining > 0) {
        // Band 6: Above 20M @ 25%
        const tax6 = remaining * 0.25;
        tax += tax6;
        breakdown.push(`Balance ₦${remaining.toLocaleString()} @ 25%: ₦${tax6.toLocaleString()}`);
    }

    return {
        tax,
        chargeableIncome,
        totalRelief,
        breakdown,
        message: "2026 Progressive Rules Applied"
    };
};
