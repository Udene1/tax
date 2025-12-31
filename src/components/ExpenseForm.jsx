"use client";
import React, { useState } from 'react';
import { saveExpenseEntry } from '@/lib/storage';
import { EXPENSE_CATEGORIES } from '@/lib/constants';

export default function ExpenseForm({ onSuccess }) {
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        amount: '',
        description: '',
        category: EXPENSE_CATEGORIES[0],
        vatPaid: '', // Optional input VAT
        hasVat: false
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!formData.amount || !formData.description) return;

        saveExpenseEntry({
            ...formData,
            amount: parseFloat(formData.amount),
            vatPaid: formData.hasVat ? parseFloat(formData.vatPaid || 0) : 0
        });

        // Reset
        setFormData({
            date: new Date().toISOString().split('T')[0],
            amount: '',
            description: '',
            category: EXPENSE_CATEGORIES[0],
            vatPaid: '',
            hasVat: false
        });

        if (onSuccess) onSuccess();
        alert('Expense recorded successfully!');
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded-lg shadow-sm border border-gray-100">
            <h3 className="text-lg font-medium text-gray-900 border-b pb-2 mb-4">Record Expense</h3>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                    <label className="block text-sm font-medium text-gray-700">Date</label>
                    <input
                        type="date"
                        required
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 border p-2"
                        value={formData.date}
                        onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700">Amount (₦)</label>
                    <input
                        type="number"
                        required
                        min="0"
                        step="0.01"
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 border p-2"
                        value={formData.amount}
                        onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 border p-2"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                    {EXPENSE_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            <div>
                <label className="block text-sm font-medium text-gray-700">Description</label>
                <input
                    type="text"
                    required
                    placeholder="e.g. Office Rent for January"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 border p-2"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
            </div>

            <div className="flex items-center space-x-2 bg-gray-50 p-3 rounded">
                <input
                    type="checkbox"
                    id="hasVat"
                    checked={formData.hasVat}
                    onChange={(e) => setFormData({ ...formData, hasVat: e.target.checked })}
                    className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                />
                <label htmlFor="hasVat" className="text-sm text-gray-900 select-none">
                    Claim Input VAT? (If invoice includes 7.5% VAT)
                </label>
            </div>

            {formData.hasVat && (
                <div>
                    <label className="block text-sm font-medium text-gray-700">VAT Paid Amount (₦)</label>
                    <input
                        type="number"
                        min="0"
                        step="0.01"
                        placeholder={formData.amount ? (formData.amount * 0.075).toFixed(2) : "0.00"}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-green-500 focus:ring-green-500 border p-2"
                        value={formData.vatPaid}
                        onChange={(e) => setFormData({ ...formData, vatPaid: e.target.value })}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                        Est. 7.5%: {formData.amount ? formatCurrency(formData.amount * 0.075) : '₦0.00'}
                    </p>
                </div>
            )}

            <button
                type="submit"
                className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
                Save Expense
            </button>
        </form>
    );
}

// Helper needed because I used formatCurrency inside the component
const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-NG', {
        style: 'currency',
        currency: 'NGN',
        minimumFractionDigits: 2
    }).format(amount);
};
