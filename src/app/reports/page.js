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

            {/* Summary Cards (For Simplicity) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 print:hidden">
                <SummaryCard label="Total Revenue" value={revenue} color="border-green-500" />
                <SummaryCard label="Total Expenses" value={expenses} color="border-red-500" />
                <SummaryCard label="Net Profit" value={profit} color="border-blue-500" />
                <SummaryCard label="Est. Tax" value={taxRes.totalTax || taxRes.tax || 0} color="border-purple-500" />
            </div>

            {/* Detailed Profit & Loss Statement */}
            <div className="bg-white p-6 rounded shadow border print:shadow-none print:border-black">
                <h2 className="text-lg font-bold border-b pb-2 mb-4 text-blue-900">Profit & Loss Statement for the Year 2026 (Pro-Forma)</h2>

                <div className="space-y-3">
                    {/* Revenue */}
                    <div className="space-y-1">
                        <Row label="Turnover / Revenue" value={revenue} bold size="text-lg" />
                        <div className="pl-4 text-sm text-gray-600 flex justify-between">
                            <span>Sales & Services</span>
                            <span>{formatCurrency(revenue)}</span>
                        </div>
                    </div>

                    {/* Cost of Sales */}
                    <div className="pt-2">
                        <h4 className="font-semibold text-gray-700">Less: Cost of Sales</h4>
                        {(() => {
                            // Extract Stock Purchases
                            const expensesList = getExpenseEntries() || [];
                            const costOfSales = expensesList
                                .filter(e => e.category === 'Stock Purchases')
                                .reduce((acc, curr) => acc + Number(curr.amount), 0);

                            const grossProfit = revenue - costOfSales;

                            // Helper to render expense rows
                            const renderExpenses = (filterFn) => {
                                const breakdown = expensesList.filter(filterFn).reduce((acc, curr) => {
                                    const cat = curr.category || 'Other';
                                    acc[cat] = (acc[cat] || 0) + Number(curr.amount);
                                    return acc;
                                }, {});
                                return Object.entries(breakdown).map(([cat, amt]) => (
                                    <div key={cat} className="flex justify-between text-sm text-gray-600">
                                        <span>{cat}</span>
                                        <span>{formatCurrency(amt)}</span>
                                    </div>
                                ));
                            };

                            return (
                                <>
                                    <div className="pl-4 border-l-2 border-gray-100 space-y-1 mb-2">
                                        {renderExpenses(e => e.category === 'Stock Purchases')}
                                        {costOfSales === 0 && <p className="text-xs text-gray-400 italic">No Stock Purchases recorded.</p>}
                                    </div>
                                    <Row label="Gross Profit" value={grossProfit} bold size="text-lg" color="text-blue-800" />

                                    {/* Operating Expenses */}
                                    <div className="pt-4">
                                        <h4 className="font-semibold text-gray-700 mb-2">Less: Operating Expenses</h4>
                                        <div className="pl-4 border-l-2 border-gray-100 space-y-1">
                                            {renderExpenses(e => e.category !== 'Stock Purchases')}
                                            {expensesList.filter(e => e.category !== 'Stock Purchases').length === 0 && <p className="text-xs text-gray-400 italic">No operating expenses recorded.</p>}
                                        </div>
                                        <Row label="Total Operating Expenses" value={expenses - costOfSales} bold color="text-red-700" />
                                    </div>

                                    <div className="border-t border-b py-2 my-2 bg-gray-50 px-2 rounded mt-4">
                                        <Row label="Net Profit (Assessable Profit)" value={profit} bold size="text-xl" />
                                    </div>
                                </>
                            );
                        })()}
                    </div>
                </div>
            </div>

            {/* Tax Computation */}
            <div className="bg-white p-6 rounded shadow border print:shadow-none print:border-black">
                <div className="mb-4">
                    <h2 className="text-lg font-bold text-blue-900">Tax Estimation ({profile.businessType})</h2>
                    <p className="text-xs text-gray-500">Based on Nigeria Finance Act 2025</p>
                </div>

                {profile.businessType === BUSINESS_TYPES.COMPANY ? (
                    // CIT View
                    <div className="space-y-2">
                        <Row label="Turnover" value={revenue} />
                        <Row label="Assessable Profit" value={profit} />
                        <div className="border-t my-2"></div>
                        <Row label="Company Income Tax (CIT)" value={taxRes.cit} bold />
                        {taxRes.devLevy > 0 && <Row label="Development Levy (4%)" value={taxRes.devLevy} />}
                        <div className="bg-gray-50 p-2 mt-2">
                            <Row label="Total Tax Liability" value={taxRes.totalTax} bold size="text-lg" />
                        </div>
                        <p className="text-xs text-gray-500 mt-2 p-2 bg-blue-50 rounded">{taxRes.message}</p>
                    </div>
                ) : (
                    // PIT View
                    <div className="space-y-2">
                        <Row label="Gross Income" value={revenue} />
                        <Row label="Reliefs & Allowances" value={taxRes.totalRelief} />
                        <Row label="Chargeable Income" value={taxRes.chargeableIncome} />
                        <div className="bg-gray-50 p-2 mt-2">
                            <Row label="Personal Income Tax" value={taxRes.tax} bold size="text-lg" />
                        </div>
                        <div className="mt-2 p-2 bg-gray-50 rounded text-xs text-gray-600 space-y-1">
                            <p className="font-semibold text-gray-700">Tax Breakdown:</p>
                            {taxRes.breakdown && taxRes.breakdown.map((line, i) => (
                                <p key={i}>• {line}</p>
                            ))}
                        </div>
                        <p className="text-xs text-gray-500 mt-2">{taxRes.message}</p>
                    </div>
                )}
            </div>

            {/* VAT Report */}
            <div className="bg-white p-6 rounded shadow border print:shadow-none print:border-black">
                <h2 className="text-lg font-bold border-b pb-2 mb-4 text-blue-900">VAT Returns (Estimate)</h2>
                <div className="space-y-2">
                    <Row label="Output VAT (Sales)" value={vat.outputVAT} />
                    <Row label="Input VAT (Expenses)" value={vat.inputVAT} color="text-red-600" />
                    <div className="border-t my-2"></div>
                    <Row label="Net VAT Payable" value={vat.payable} bold size="text-lg" />
                </div>
            </div>

            <div className="text-center text-xs text-gray-400 print:text-black">
                Generated via Nigerian Tax Calc 2026. For estimation purposes only.
            </div>
        </div>
    );
}

function SummaryCard({ label, value, color }) {
    return (
        <div className={`bg-white p-4 rounded shadow border-l-4 ${color}`}>
            <p className="text-sm text-gray-500">{label}</p>
            <p className="text-xl font-bold text-gray-800">{formatCurrency(value)}</p>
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
