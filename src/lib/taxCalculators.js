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

    // 1. Exemption Check
    if (taxableIncomeBeforeReliefs <= TAX_CONSTANTS.PIT.EXEMPT_THRESHOLD) {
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

    // Pension (8%) & NHF (2.5%) assumed on Gross Income
    totalRelief += (grossIncome * TAX_CONSTANTS.PIT.RELIEFS.PENSION_RATE);
    totalRelief += (grossIncome * TAX_CONSTANTS.PIT.RELIEFS.NHF_RATE);

    // Rent Relief (20% of rent paid, capped at 500k)
    if (reliefs.rentPaid) {
        const rentRelief = Math.min(
            reliefs.rentPaid * TAX_CONSTANTS.PIT.RELIEFS.RENT_RATE,
            TAX_CONSTANTS.PIT.RELIEFS.RENT_CAP
        );
        totalRelief += rentRelief;
    }

    // 3. Chargeable Income
    const chargeableIncome = Math.max(0, taxableIncomeBeforeReliefs - totalRelief);

    // 4. Rate Bands (Simplified Estimate: 15% - 25%)
    let tax = 0;
    // Estimation: First ₦2M at 15%, Balance at 25%
    const bandLimit = 2000000;

    if (chargeableIncome <= bandLimit) {
        tax = chargeableIncome * 0.15;
    } else {
        tax = (bandLimit * 0.15) + ((chargeableIncome - bandLimit) * 0.25);
    }

    return {
        tax,
        chargeableIncome,
        totalRelief,
        breakdown: [
            { label: "Gross Income", value: grossIncome },
            { label: "Allowable Expenses", value: expenses * -1 },
            { label: "Reliefs Deducted", value: totalRelief * -1 },
            { label: "Chargeable Income", value: chargeableIncome }
        ],
        message: "Progressive Rate Applied"
    };
};
