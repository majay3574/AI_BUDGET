import { GoogleGenerativeAI } from '@google/generative-ai';
import { Transaction, Budget, AIRecommendation } from '../types';

let genAI: GoogleGenerativeAI | null = null;

const initializeGemini = () => {
  const apiKey = localStorage.getItem('gemini_api_key');
  if (apiKey && !genAI) {
    genAI = new GoogleGenerativeAI(apiKey);
  }
  return genAI;
};

export const categorizeTransactionWithGemini = async (
  description: string, 
  type: 'income' | 'expense'
): Promise<string> => {
  const ai = initializeGemini();
  if (!ai) {
    // Fallback to local categorization if no API key
    return categorizeTransactionLocal(description, type);
  }

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-pro' });
    
    const categories = type === 'income' 
      ? ['Salary', 'Freelance', 'Investments', 'Business', 'Other Income']
      : ['Housing', 'Food', 'Transportation', 'Healthcare', 'Entertainment', 'Shopping', 'Bills', 'Education', 'Other'];

    const prompt = `
      Categorize this ${type} transaction: "${description}"
      
      Available categories: ${categories.join(', ')}
      
      Return only the most appropriate category name from the list above. Do not include any explanation or additional text.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const category = response.text().trim();
    
    // Validate that the response is one of our categories
    if (categories.includes(category)) {
      return category;
    } else {
      // Fallback if Gemini returns an invalid category
      return categorizeTransactionLocal(description, type);
    }
  } catch (error) {
    console.error('Error categorizing with Gemini:', error);
    return categorizeTransactionLocal(description, type);
  }
};

export const generateBudgetRecommendationsWithGemini = async (
  transactions: Transaction[], 
  budgets: Budget[]
): Promise<AIRecommendation[]> => {
  const ai = initializeGemini();
  if (!ai) {
    // Fallback to local recommendations if no API key
    return generateLocalRecommendations(transactions, budgets);
  }

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-pro' });
    
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const currentMonthTransactions = transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getMonth() === currentMonth && transactionDate.getFullYear() === currentYear;
    });

    const totalIncome = currentMonthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const categorySpending = currentMonthTransactions
      .filter(t => t.type === 'expense')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {} as Record<string, number>);

    const prompt = `
      Analyze this financial data and provide 3-5 specific, actionable budget recommendations:

      Monthly Income: $${totalIncome}
      
      Spending by Category:
      ${Object.entries(categorySpending).map(([cat, amount]) => `- ${cat}: $${amount}`).join('\n')}
      
      Current Budgets:
      ${budgets.map(b => `- ${b.category}: $${b.allocated} allocated`).join('\n')}

      Please provide recommendations in this exact JSON format:
      [
        {
          "category": "category name",
          "suggestion": "specific actionable advice",
          "priority": "high|medium|low",
          "potentialSavings": number (optional)
        }
      ]

      Focus on:
      1. Categories where spending exceeds 50/30/20 rule guidelines
      2. Opportunities to reduce unnecessary expenses
      3. Ways to increase savings rate
      4. Budget adjustments based on actual spending patterns

      Return only valid JSON, no additional text.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text().trim();
    
    try {
      const recommendations = JSON.parse(text);
      return Array.isArray(recommendations) ? recommendations : [];
    } catch (parseError) {
      console.error('Error parsing Gemini recommendations:', parseError);
      return generateLocalRecommendations(transactions, budgets);
    }
  } catch (error) {
    console.error('Error generating recommendations with Gemini:', error);
    return generateLocalRecommendations(transactions, budgets);
  }
};

export const analyzeSpendingPatternsWithGemini = async (
  transactions: Transaction[]
): Promise<string> => {
  const ai = initializeGemini();
  if (!ai) {
    return 'Connect Gemini AI for detailed spending pattern analysis';
  }

  try {
    const model = ai.getGenerativeModel({ model: 'gemini-pro' });
    
    const recentTransactions = transactions.slice(0, 20);
    const transactionSummary = recentTransactions.map(t => 
      `${t.type}: $${t.amount} - ${t.description} (${t.category})`
    ).join('\n');

    const prompt = `
      Analyze these recent financial transactions and provide insights about spending patterns:

      ${transactionSummary}

      Provide a brief analysis (2-3 sentences) focusing on:
      1. Notable spending trends
      2. Potential areas of concern
      3. Positive financial behaviors observed

      Keep the response concise and actionable.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text().trim();
  } catch (error) {
    console.error('Error analyzing spending patterns with Gemini:', error);
    return 'Unable to analyze spending patterns at this time';
  }
};

// Fallback local functions
const categorizeTransactionLocal = (description: string, type: 'income' | 'expense'): string => {
  const desc = description.toLowerCase();
  
  if (type === 'income') {
    if (desc.includes('salary') || desc.includes('paycheck') || desc.includes('wage')) return 'Salary';
    if (desc.includes('freelance') || desc.includes('contract') || desc.includes('gig')) return 'Freelance';
    if (desc.includes('dividend') || desc.includes('interest') || desc.includes('investment')) return 'Investments';
    if (desc.includes('business') || desc.includes('revenue')) return 'Business';
    return 'Other Income';
  } else {
    if (desc.includes('rent') || desc.includes('mortgage') || desc.includes('housing')) return 'Housing';
    if (desc.includes('grocery') || desc.includes('restaurant') || desc.includes('food')) return 'Food';
    if (desc.includes('gas') || desc.includes('uber') || desc.includes('taxi') || desc.includes('transport')) return 'Transportation';
    if (desc.includes('doctor') || desc.includes('hospital') || desc.includes('medicine') || desc.includes('health')) return 'Healthcare';
    if (desc.includes('movie') || desc.includes('game') || desc.includes('entertainment')) return 'Entertainment';
    if (desc.includes('clothes') || desc.includes('shopping') || desc.includes('amazon')) return 'Shopping';
    if (desc.includes('electric') || desc.includes('water') || desc.includes('internet') || desc.includes('phone') || desc.includes('bill')) return 'Bills';
    if (desc.includes('school') || desc.includes('course') || desc.includes('education')) return 'Education';
    return 'Other';
  }
};

const generateLocalRecommendations = (transactions: Transaction[], budgets: Budget[]): AIRecommendation[] => {
  const recommendations: AIRecommendation[] = [];
  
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

  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) : 0;

  if (savingsRate < 0.2) {
    recommendations.push({
      category: 'Savings',
      suggestion: 'Your savings rate is below the recommended 20%. Consider reducing discretionary spending or finding additional income sources.',
      priority: 'high',
      potentialSavings: Math.round(totalIncome * 0.1),
    });
  }

  if (recommendations.length === 0) {
    recommendations.push({
      category: 'Overall',
      suggestion: 'Your financial habits look healthy! Consider connecting Gemini AI for more detailed insights.',
      priority: 'low',
    });
  }

  return recommendations;
};