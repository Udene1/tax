const STORAGE_KEYS = {
    INCOME: 'tax_app_income',
    EXPENSES: 'tax_app_expenses',
    PROFILE: 'tax_app_profile'
};

export const getIncomeEntries = () => {
    if (typeof window === 'undefined') return [];
    try {
        const data = localStorage.getItem(STORAGE_KEYS.INCOME);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error("Failed to load income", e);
        return [];
    }
};

export const saveIncomeEntry = (entry) => {
    const entries = getIncomeEntries();
    const newEntries = [...entries, { ...entry, id: Date.now().toString() }];
    localStorage.setItem(STORAGE_KEYS.INCOME, JSON.stringify(newEntries));
    return newEntries;
};

export const deleteIncomeEntry = (id) => {
    const entries = getIncomeEntries();
    const newEntries = entries.filter(e => e.id !== id);
    localStorage.setItem(STORAGE_KEYS.INCOME, JSON.stringify(newEntries));
    return newEntries;
};

export const getExpenseEntries = () => {
    if (typeof window === 'undefined') return [];
    try {
        const data = localStorage.getItem(STORAGE_KEYS.EXPENSES);
        return data ? JSON.parse(data) : [];
    } catch (e) {
        console.error("Failed to load expenses", e);
        return [];
    }
};

export const saveExpenseEntry = (entry) => {
    const entries = getExpenseEntries();
    const newEntries = [...entries, { ...entry, id: Date.now().toString() }];
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(newEntries));
    return newEntries;
};

export const deleteExpenseEntry = (id) => {
    const entries = getExpenseEntries();
    const newEntries = entries.filter(e => e.id !== id);
    localStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(newEntries));
    return newEntries;
};

export const getUserProfile = () => {
    if (typeof window === 'undefined') return null;
    try {
        const data = localStorage.getItem(STORAGE_KEYS.PROFILE);
        return data ? JSON.parse(data) : null;
    } catch (e) {
        console.error("Failed to load profile", e);
        return null;
    }
};

export const saveUserProfile = (profile) => {
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(profile));
};

export const clearAllData = () => {
    localStorage.removeItem(STORAGE_KEYS.INCOME);
    localStorage.removeItem(STORAGE_KEYS.EXPENSES);
    localStorage.removeItem(STORAGE_KEYS.PROFILE);
};
