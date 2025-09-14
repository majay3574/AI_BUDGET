import { Transaction, Budget, FinancialGoal, BillReminder, Account } from '../types';

interface StorageData {
  transactions: Transaction[];
  budgets: Budget[];
  goals: FinancialGoal[];
  bills: BillReminder[];
  accounts: Account[];
}

const STORAGE_KEY = 'smartbudget_data';

// Helper to get current user ID
const getCurrentUserId = () => {
  const user = JSON.parse(localStorage.getItem('current_user') || '{}');
  return user.id;
};

export const loadData = (): StorageData => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading data from localStorage:', error);
  }
  
  return {
    transactions: [],
    budgets: [],
    goals: [],
    bills: [],
    accounts: [],
  };
};

export const saveData = (data: StorageData): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Error saving data to localStorage:', error);
  }
};

export const clearData = (): void => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Error clearing data from localStorage:', error);
  }
};

export const exportData = (): string => {
  const data = loadData();
  return JSON.stringify(data, null, 2);
};

export const importData = (jsonData: string): boolean => {
  try {
    const data = JSON.parse(jsonData);
    
    // Validate the data structure
    if (
      data &&
      Array.isArray(data.transactions) &&
      Array.isArray(data.budgets) &&
      Array.isArray(data.goals) &&
      Array.isArray(data.bills) &&
      Array.isArray(data.accounts)
    ) {
      saveData(data);
      return true;
    }
    
    return false;
  } catch (error) {
    console.error('Error importing data:', error);
    return false;
  }
};