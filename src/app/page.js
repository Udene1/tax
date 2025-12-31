"use client";
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUserProfile, saveUserProfile } from '@/lib/storage';
import { BUSINESS_TYPES } from '@/lib/constants';

export default function Home() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const profile = getUserProfile();
    if (profile) {
      router.push('/dashboard');
    } else {
      setLoading(false);
    }
  }, [router]);

  const handleSetup = (type) => {
    saveUserProfile({
      businessType: type,
      joinedDate: new Date().toISOString()
    });
    router.push('/dashboard');
  };

  if (loading) return null;

  return (
    <div className="max-w-2xl mx-auto text-center pt-10">
      <h1 className="text-4xl font-extrabold text-green-800 mb-6">
        Nigerian Tax & Accounting <br />
        <span className="text-2xl text-gray-600 font-medium">Simplified for 2026 Rules</span>
      </h1>

      <p className="text-gray-600 mb-10 text-lg">
        Track your income, expenses, and automatically estimate your VAT, CIT, and PIT liability under the new Nigeria Tax Act 2025.
      </p>

      <div className="bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <h2 className="text-xl font-bold mb-6 text-gray-800">Select your Business Type</h2>

        <div className="grid gap-4">
          <button
            onClick={() => handleSetup(BUSINESS_TYPES.SOLE_TRADER)}
            className="p-4 border-2 border-green-100 rounded-lg hover:border-green-500 hover:bg-green-50 transition-all text-left group"
          >
            <span className="font-bold text-green-700 block group-hover:text-green-800">Sole Trader / Freelancer</span>
            <span className="text-sm text-gray-500">I work for myself (Personal Income Tax)</span>
          </button>

          <button
            onClick={() => handleSetup(BUSINESS_TYPES.COMPANY)}
            className="p-4 border-2 border-blue-100 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-left group"
          >
            <span className="font-bold text-blue-700 block group-hover:text-blue-800">Registered Company (LTD)</span>
            <span className="text-sm text-gray-500">CAC Registered Business (Company Income Tax)</span>
          </button>

          <button
            onClick={() => handleSetup(BUSINESS_TYPES.EMPLOYEE)}
            className="p-4 border-2 border-gray-100 rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-all text-left group"
          >
            <span className="font-bold text-gray-700 block group-hover:text-gray-900">Employee</span>
            <span className="text-sm text-gray-500">Salary Earner (PAYE Calculator)</span>
          </button>
        </div>
      </div>

      <p className="mt-8 text-xs text-gray-400">
        Data is stored locally on your device. No signup required.
      </p>
    </div>
  );
}
