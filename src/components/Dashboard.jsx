"use client";
import React, { useEffect, useState } from 'react';
import { getIncomeEntries, getExpenseEntries, getUserProfile } from '@/lib/storage';
import { calculateVAT, calculateCIT, calculatePIT } from '@/lib/taxCalculators';
import { formatCurrency } from '@/lib/utils';
import { BUSINESS_TYPES } from '@/lib/constants';

export default function Dashboard() {
    const [profile, setProfile] = useState(null);
    const [stats, setStats] = useState({
        revenue: 0,
        expenses: 0,
        profit: 0,
        taxEstimate: 0,
        vatPayable: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadData = () => {
            const userProfile = getUserProfile();
            const income = getIncomeEntries();
            const expenses = getExpenseEntries();

            // 1. Calculate Financials
            const totalRevenue = income.reduce((acc, curr) => acc + Number(curr.amount), 0);
            const totalExpenses = expenses.reduce((acc, curr) => acc + Number(curr.amount), 0);
            const profit = totalRevenue - totalExpenses;

            // 2. Calculate VAT
            const vatResult = calculateVAT(income, expenses);

            // 3. Calculate Income Tax (CIT or PIT)
            let taxResult = { totalTax: 0 };

            if (userProfile?.businessType === BUSINESS_TYPES.COMPANY) {
                // For CIT, we need assets. Assuming 0 for MVP or we'll add asset tracking later.
                // Using revenue as turnover.
                taxResult = calculateCIT(totalRevenue, 0, profit);
            } else {
                // Sole Trader / Employee -> PIT
                // Reliefs: we can sum up 'Rent' expense if categorized, or use profile data.
                // For MVP, if they categorized an expense as 'Rent', use it.
                const rentExpense = expenses
                    .filter(e => e.category === 'Rent')
                    .reduce((acc, curr) => acc + Number(curr.amount), 0);

                taxResult = calculatePIT(totalRevenue, totalExpenses, { rentPaid: rentExpense });
                // map 'tax' to 'totalTax' for consistent UI
                taxResult.totalTax = taxResult.tax;
            }

            setProfile(userProfile);
            setStats({
                revenue: totalRevenue,
                expenses: totalExpenses,
                profit: profit,
                taxEstimate: taxResult.totalTax,
                vatPayable: vatResult.payable,
                taxDetails: taxResult
            });
            setLoading(false);
        };

        loadData();
        // Listen for storage events if needed, but simple reload works for MVP
    }, []);

    if (loading) return <div className="p-8 text-center">Loading Dashboard...</div>;

    if (!profile) {
        return (
            <div className="p-6 bg-yellow-50 border border-yellow-200 rounded-lg">
                <h2 className="text-xl font-bold text-yellow-800 mb-2">Setup Required</h2>
                <p>Please complete your business profile setup to see accurate tax estimates.</p>
                <a href="/setup" className="inline-block mt-4 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                    Go to Setup
                </a>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-2xl font-bold text-gray-900">
                    Welcome, {profile.businessName || 'Business Owner'}
                </h1>
                <p className="text-gray-600 text-sm">
                    {profile.businessType} • Tax Year 2026 Rules
                </p>
            </header>

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatCard
                    label="Total Revenue"
                    value={stats.revenue}
                    color="text-green-600"
                    bgColor="bg-green-50"
                />
                <StatCard
                    label="Total Expenses"
                    value={stats.expenses}
                    color="text-red-600"
                    bgColor="bg-red-50"
                />
                <StatCard
                    label="Net Profit"
                    value={stats.profit}
                    color="text-blue-600"
                    bgColor="bg-blue-50"
                />
            </div>

            {/* Tax Estimates */}
            <div className="bg-white rounded-lg shadow p-6 border border-gray-100">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">Estimated Tax Liability (2026 Rules)</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <TaxDetailCard
                        title={profile.businessType === BUSINESS_TYPES.COMPANY ? "CIT Estimate" : "PIT Estimate"}
                        amount={stats.taxEstimate}
                        detail={stats.taxDetails?.message || "Based on profit/income"}
                    />

                    <TaxDetailCard
                        title="VAT Payable Estimate"
                        amount={stats.vatPayable}
                        detail="Output VAT - Input VAT"
                    />
                </div>

                <div className="mt-4 text-xs text-gray-500 italic border-t pt-2">
                    *Estimates only. Not official advice.
                </div>
            </div>
        </div>
    );
}

function StatCard({ label, value, color, bgColor }) {
    return (
        <div className={`p-4 rounded-lg ${bgColor}`}>
            <p className="text-sm text-gray-600 font-medium">{label}</p>
            <p className={`text-2xl font-bold ${color} mt-1`}>
                {formatCurrency(value)}
            </p>
        </div>
    );
}

function TaxDetailCard({ title, amount, detail }) {
    return (
        <div className="border rounded p-4">
            <h3 className="text-gray-700 font-medium">{title}</h3>
            <p className="text-2xl font-bold text-gray-900 mt-1">{formatCurrency(amount)}</p>
            <p className="text-sm text-gray-500 mt-1">{detail}</p>
        </div>
    );
}
