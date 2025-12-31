"use client";
import React, { useEffect, useState } from 'react';
import { getIncomeEntries, getExpenseEntries, getUserProfile } from '@/lib/storage';
import { calculateVAT, calculateCIT, calculatePIT } from '@/lib/taxCalculators';
import { formatCurrency } from '@/lib/utils';
import { BUSINESS_TYPES } from '@/lib/constants';

export default function ReportsPage() {
    const [data, setData] = useState(null);

    useEffect(() => {
        const income = getIncomeEntries();
        const expenses = getExpenseEntries();
        const profile = getUserProfile();

        if (!profile) return;

        const totalRevenue = income.reduce((a, c) => a + Number(c.amount), 0);
        const totalExpenses = expenses.reduce((a, c) => a + Number(c.amount), 0);
        const profit = totalRevenue - totalExpenses;

        const vat = calculateVAT(income, expenses);

        let taxRes;
        if (profile.businessType === BUSINESS_TYPES.COMPANY) {
            taxRes = calculateCIT(totalRevenue, 0, profit);
        } else {
            const rent = expenses.find(e => e.category === 'Rent')?.amount || 0;
            taxRes = calculatePIT(totalRevenue, totalExpenses, { rentPaid: rent });
        }

        setData({
            profile,
            revenue: totalRevenue,
            expenses: totalExpenses,
            profit,
            vat,
            taxRes
        });
    }, []);

    if (!data) return <div className="p-8">Loading Reports...</div>;

    const { profile, revenue, expenses, profit, vat, taxRes } = data;

    return (
        <div className="space-y-8 print:space-y-4">
            <div className="flex justify-between items-center print:hidden">
                <h1 className="text-2xl font-bold">Financial Reports</h1>
                <button onClick={() => window.print()} className="bg-gray-800 text-white px-4 py-2 rounded">
                    Print / Save PDF
                </button>
            </div>

            {/* Profit & Loss */}
            <div className="bg-white p-6 rounded shadow border print:shadow-none print:border-black">
                <h2 className="text-lg font-bold border-b pb-2 mb-4 text-blue-900">Profit & Loss Statement</h2>
                <div className="space-y-2">
                    <Row label="Total Revenue (A)" value={revenue} bold color="text-green-700" />
                    <Row label="Total Allowable Expenses (B)" value={expenses} bold color="text-red-700" />
                    <div className="border-t my-2"></div>
                    <Row label="Net Profit / Loss (A - B)" value={profit} bold size="text-xl" />
                </div>
            </div>

            {/* Tax Computation */}
            <div className="bg-white p-6 rounded shadow border print:shadow-none print:border-black">
                <div className="mb-4">
                    <h2 className="text-lg font-bold text-blue-900">Tax Computation ({profile.businessType})</h2>
                    <p className="text-xs text-gray-500">Nigeria Tax Act 2025 Rules</p>
                </div>

                {profile.businessType === BUSINESS_TYPES.COMPANY ? (
                    // CIT View
                    <div className="space-y-2">
                        <Row label="Turnover" value={revenue} />
                        <Row label="Taxable Profit" value={profit} />
                        <div className="border-t my-2"></div>
                        <Row label="Company Income Tax (CIT)" value={taxRes.cit} bold />
                        <Row label="Development Levy (4%)" value={taxRes.devLevy} />
                        <div className="bg-gray-50 p-2 mt-2">
                            <Row label="Total Tax Liability" value={taxRes.totalTax} bold size="text-lg" />
                        </div>
                        <p className="text-xs text-gray-500 mt-2">{taxRes.message}</p>
                    </div>
                ) : (
                    // PIT View
                    <div className="space-y-2">
                        <Row label="Gross Income" value={revenue} />
                        <Row label="Consolidated Expenses" value={expenses} />
                        <Row label="Gross Reliefs Claimed" value={taxRes.totalRelief} />
                        <Row label="Chargeable Income" value={taxRes.chargeableIncome} />
                        <div className="bg-gray-50 p-2 mt-2">
                            <Row label="Personal Income Tax Payable" value={taxRes.tax} bold size="text-lg" />
                        </div>
                        <p className="text-xs text-gray-500 mt-2">{taxRes.message}</p>
                    </div>
                )}
            </div>

            {/* VAT Report */}
            <div className="bg-white p-6 rounded shadow border print:shadow-none print:border-black">
                <h2 className="text-lg font-bold border-b pb-2 mb-4 text-blue-900">VAT Returns (Estimate)</h2>
                <div className="space-y-2">
                    <Row label="Output VAT (7.5% on Revenue)" value={vat.outputVAT} />
                    <Row label="Less: Input VAT Claimed" value={vat.inputVAT} color="text-red-600" />
                    <div className="border-t my-2"></div>
                    <Row label="Net VAT Payable / (Refundable)" value={vat.payable} bold size="text-lg" />
                </div>
            </div>

            <div className="text-center text-xs text-gray-400 print:text-black">
                Generated via Nigerian Tax Calc 2026. For estimation purposes only.
            </div>
        </div>
    );
}

function Row({ label, value, bold, color, size }) {
    return (
        <div className={`flex justify-between ${bold ? 'font-bold' : ''} ${color || 'text-gray-800'} ${size || ''}`}>
            <span>{label}</span>
            <span>{formatCurrency(value)}</span>
        </div>
    );
}
