"use client";

import React, { useState } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Upload, FileText, Check, AlertCircle, X } from 'lucide-react';

export default function BankUpload({ onImport, type = 'expense' }) {
    const [dragActive, setDragActive] = useState(false);
    const [parsedData, setParsedData] = useState([]);
    const [isReviewing, setIsReviewing] = useState(false);
    const [error, setError] = useState('');

    // Auto-categorization logic for Nigeria
    const categorizeTransaction = (desc, amount) => {
        const d = desc.toUpperCase();

        // Income Logic
        if (type === 'income') {
            if (d.includes('INTEREST')) return 'Interest Income';
            if (d.includes('DIVIDEND')) return 'Dividends';
            return 'Sales/Services';
        }

        // Expense Logic
        if (d.includes('RENT')) return 'Rent';
        if (d.includes('FUEL') || d.includes('PETROL') || d.includes('DIESEL') || d.includes('NNPC') || d.includes('TOTAL') || d.includes('OANDO')) return 'Fuel/Transport';
        if (d.includes('POS') || d.includes('WEB') || d.includes('TRANSFER FEE') || d.includes('SMS ALERT')) return 'Bank Charges';
        if (d.includes('NEPA') || d.includes('PHCN') || d.includes('EKEDC') || d.includes('IKEDC')) return 'Utilities';
        if (d.includes('SALARY') || d.includes('WAGES')) return 'Salaries';
        if (d.includes('TAX') || d.includes('FIRS') || d.includes('LIRS')) return 'Tax';
        if (d.includes('REPAIR') || d.includes('MAINTENANCE')) return 'Repairs';
        if (d.includes('DATA') || d.includes('AIRTIME') || d.includes('MTN') || d.includes('GLO') || d.includes('AIRTEL')) return 'Telephone/Internet';

        return 'Other';
    };

    // Extract VAT if explicitly mentioned or if it looks like a tax deduction
    const extractVAT = (desc, amount) => {
        if (desc.toUpperCase().includes('VAT') || desc.toUpperCase().includes('VALUE ADDED TAX')) {
            // If the row explicitly says VAT check amount. 
            // Note: Often VAT is a separate line item in bank statements or included in the gross.
            // For simplicity, if "VAT INCL" is found, we assume 7.5% of the gross.
            if (desc.toUpperCase().includes('INCL')) {
                // value = x + 0.075x = 1.075x -> vat = val - (val/1.075)
                return Math.abs(amount) - (Math.abs(amount) / 1.075);
            }
        }
        return 0;
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            handleFile(e.target.files[0]);
        }
    };

    const processData = (rawData) => {
        try {
            const transactions = rawData.map((row, index) => {
                // Attempt to normalize keys (case insensitive)
                const getVal = (keys) => {
                    for (let k of keys) {
                        const found = Object.keys(row).find(key => key.toUpperCase().trim() === k);
                        if (found) return row[found];
                    }
                    return null;
                };

                const dateStr = getVal(['DATE', 'DT', 'TXN DATE', 'TRANSACTION DATE']);
                const desc = getVal(['DESCRIPTION', 'NARRATION', 'MEMO', 'DETAILS', 'PARTICULARS']) || 'Unknown Transaction';

                // Handle Debit/Credit columns or single Amount column
                let amount = 0;
                const debit = getVal(['DEBIT', 'DR', 'WITHDRAWAL']);
                const credit = getVal(['CREDIT', 'CR', 'DEPOSIT']);
                const rawAmt = getVal(['AMOUNT', 'AMT', 'VALUE']);

                if (debit) amount = -Math.abs(parseFloat(String(debit).replace(/,/g, '')));
                else if (credit) amount = Math.abs(parseFloat(String(credit).replace(/,/g, '')));
                else if (rawAmt) amount = parseFloat(String(rawAmt).replace(/,/g, ''));

                if (!dateStr || isNaN(amount)) return null;

                // Filter based on context (Income vs Expense)
                // Expenses are usually negative flows or debits in bank statement? 
                // Actually, in a bank statement, Debits are money leaving (Expenses), Credits are money coming (Income).
                // We want to filter for the 'type' of the upload component

                // If type is expense, we only want Debits (negative values usually represented as debits)
                if (type === 'expense' && amount > 0 && !debit) return null; // Skip credits if looking for expenses
                if (type === 'income' && amount < 0 && !credit) return null; // Skip debits if looking for income

                // Force positive magnitude for the app's entry forms usually
                const absAmount = Math.abs(amount);

                return {
                    id: index,
                    date: new Date(dateStr).toISOString().split('T')[0],
                    description: desc,
                    amount: absAmount,
                    category: categorizeTransaction(desc, absAmount),
                    vat: extractVAT(desc, absAmount)
                };
            }).filter(t => t !== null && t.amount > 0);

            if (transactions.length === 0) {
                setError("No valid transactions found matching the selected type.");
                return;
            }

            setParsedData(transactions);
            setIsReviewing(true);
            setError('');
        } catch (err) {
            console.error(err);
            setError("Error parsing data. Please check the file format.");
        }
    };

    const handleFile = (file) => {
        setError('');
        if (file.name.endsWith('.csv')) {
            Papa.parse(file, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    processData(results.data);
                },
                error: (err) => setError("CSV Error: " + err.message)
            });
        } else if (file.name.endsWith('.xlsx') || file.name.endsWith('.xls')) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                const jsonData = XLSX.utils.sheet_to_json(firstSheet);
                processData(jsonData);
            };
            reader.readAsArrayBuffer(file);
        } else {
            setError("Unsupported file format. Please upload CSV or Excel.");
        }
    };

    const handleConfirm = () => {
        onImport(parsedData);
        setIsReviewing(false);
        setParsedData([]);
    };

    const handleRemove = (index) => {
        setParsedData(prev => prev.filter((_, i) => i !== index));
    };

    const handleCategoryChange = (index, newCat) => {
        setParsedData(prev => {
            const newData = [...prev];
            newData[index].category = newCat;
            return newData;
        });
    };

    if (isReviewing) {
        return (
            <div className="bg-white p-4 rounded-lg shadow border border-gray-200 mt-4">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-lg">Review {parsedData.length} Transactions</h3>
                    <div className="space-x-2">
                        <button onClick={() => setIsReviewing(false)} className="px-3 py-1 text-gray-600 hover:text-gray-800 border rounded">Cancel</button>
                        <button onClick={handleConfirm} className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 flex items-center gap-2">
                            <Check size={16} /> Import All
                        </button>
                    </div>
                </div>
                <div className="overflow-x-auto max-h-96">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-gray-50 text-gray-700 font-semibold sticky top-0">
                            <tr>
                                <th className="p-2 border-b">Date</th>
                                <th className="p-2 border-b">Description</th>
                                <th className="p-2 border-b text-right">Amount (₦)</th>
                                <th className="p-2 border-b">Category</th>
                                <th className="p-2 border-b text-center">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {parsedData.map((tx, idx) => (
                                <tr key={idx} className="hover:bg-gray-50 border-b">
                                    <td className="p-2">{tx.date}</td>
                                    <td className="p-2 max-w-xs truncate" title={tx.description}>{tx.description}</td>
                                    <td className="p-2 text-right">{tx.amount.toLocaleString()}</td>
                                    <td className="p-2">
                                        <select
                                            className="border rounded p-1 w-full"
                                            value={tx.category}
                                            onChange={(e) => handleCategoryChange(idx, e.target.value)}
                                        >
                                            {type === 'expense' ? (
                                                <>
                                                    <option>Rent</option>
                                                    <option>Fuel/Transport</option>
                                                    <option>Bank Charges</option>
                                                    <option>Utilities</option>
                                                    <option>Salaries</option>
                                                    <option>Tax</option>
                                                    <option>Repairs</option>
                                                    <option>Telephone/Internet</option>
                                                    <option>Other</option>
                                                </>
                                            ) : (
                                                <>
                                                    <option>Sales/Services</option>
                                                    <option>Interest Income</option>
                                                    <option>Dividends</option>
                                                    <option>Other</option>
                                                </>
                                            )}
                                        </select>
                                    </td>
                                    <td className="p-2 text-center">
                                        <button onClick={() => handleRemove(idx)} className="text-red-500 hover:text-red-700">
                                            <X size={16} />
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full">
            <div
                className={`w-full p-6 border-2 border-dashed rounded-lg transition-colors text-center cursor-pointer
            ${dragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-gray-400 bg-gray-50'}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <label className="flex flex-col items-center justify-center h-full cursor-pointer">
                    <Upload className="w-10 h-10 text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600 font-medium">Click to upload statement or drag and drop</p>
                    <p className="text-xs text-gray-500 mt-1">CSV, XLSX supported (Max 5MB)</p>
                    <input
                        type="file"
                        className="hidden"
                        accept=".csv,.xlsx,.xls"
                        onChange={handleChange}
                    />
                </label>
            </div>
            {error && (
                <div className="mt-2 text-red-500 text-sm flex items-center gap-2">
                    <AlertCircle size={16} /> {error}
                </div>
            )}
            <p className="text-xs text-center text-gray-400 mt-2 italic">
                Files are processed locally in your browser for privacy.
            </p>
        </div>
    );
}
