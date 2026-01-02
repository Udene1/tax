"use client";
import React, { useState, useEffect } from 'react';
import ExpenseForm from '@/components/ExpenseForm';
import BankUpload from '@/components/BankUpload';
import { getExpenseEntries, saveExpenseEntry, deleteExpenseEntry } from '@/lib/storage';
import { formatCurrency, formatDate } from '@/lib/utils';

export default function ExpensesPage() {
    const [entries, setEntries] = useState([]);

    const loadEntries = () => {
        setEntries(getExpenseEntries().reverse());
    };

    useEffect(() => {
        loadEntries();
    }, []);

    const handleDelete = (id) => {
        if (confirm('Delete this entry?')) {
            const updated = deleteExpenseEntry(id);
            setEntries(updated.reverse());
        }
    };

    const handleBankImport = (importedTxns) => {
        // importedTxns: { date, description, amount, category, vat }
        importedTxns.forEach(tx => {
            saveExpenseEntry({
                date: tx.date,
                description: tx.description,
                amount: tx.amount,
                category: tx.category,
                vatPaid: tx.vat || 0
            });
        });
        loadEntries();
        alert(`Successfully imported ${importedTxns.length} transactions.`);
    };

    return (
        <div className="space-y-8">
            <h2 className="text-2xl font-bold text-gray-800">Expense Tracker</h2>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1 space-y-6">
                    <div className="bg-white p-4 rounded-lg shadow">
                        <h3 className="text-sm font-semibold text-gray-700 mb-3">Bank Import</h3>
                        <BankUpload onImport={handleBankImport} type="expense" />
                    </div>
                    <ExpenseForm onSuccess={loadEntries} />
                </div>

                <div className="lg:col-span-2">
                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Input VAT</th>
                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {entries.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">
                                            No expenses recorded yet.
                                        </td>
                                    </tr>
                                ) : (
                                    entries.map((entry) => (
                                        <tr key={entry.id}>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                                {formatDate(entry.date)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                                <div>{entry.description}</div>
                                                <div className="text-xs text-gray-400">{entry.category}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-red-600">
                                                {formatCurrency(entry.amount)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm text-gray-500">
                                                {entry.vatPaid > 0 ? formatCurrency(entry.vatPaid) : '-'}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <button
                                                    onClick={() => handleDelete(entry.id)}
                                                    className="text-red-600 hover:text-red-900"
                                                >
                                                    Delete
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}
