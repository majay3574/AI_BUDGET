import { Transaction, Budget, AIRecommendation, BudgetAnalysis } from '../types';
import { categorizeTransactionWithGemini, generateBudgetRecommendationsWithGemini } from './gemini';

// Use Gemini AI for transaction categorization
export const categorizeTransaction = async (description: string, type: 'income' | 'expense'): Promise<string> => {
  return await categorizeTransactionWithGemini(description, type);
};

// Use Gemini AI for budget recommendations
export const generateBudgetRecommendations = async (
  transactions: Transaction[], 
  budgets: Budget[]
): Promise<AIRecommendation[]> => {
  return await generateBudgetRecommendationsWithGemini(transactions, budgets);
};

export const analyzeBudgetHealth = (transactions: Transaction[], budgets: Budget[]) => {
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  
  const currentMonthTransactions = transactions.filter(t => {
    const transactionDate = new Date(t.date);
    return transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear;
  });

  const totalIncome = currentMonthTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpenses = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const categorySpending = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const topSpendingCategory = Object.entries(categorySpending)
    .sort(([,a], [,b]) => b - a)[0]?.[0] || 'None';

  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;

  // Calculate budget adherence
  let budgetAdherence = 100;
  if (budgets.length > 0) {
    const adherenceScores = budgets.map(budget => {
      const spent = categorySpending[budget.category] || 0;
      const adherence = Math.max(0, Math.min(100, (1 - Math.max(0, spent - budget.allocated) / budget.allocated) * 100));
      return adherence;
    });
    budgetAdherence = adherenceScores.reduce((sum, score) => sum + score, 0) / adherenceScores.length;
  }

  return {
    topSpendingCategory,
    savingsRate,
    budgetAdherence,
  };
};