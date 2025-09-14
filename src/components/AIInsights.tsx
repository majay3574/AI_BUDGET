import React, { useState, useEffect } from 'react';
import { Brain, TrendingUp, AlertTriangle, CheckCircle, Lightbulb, DollarSign, Target, Calendar, Sparkles, Key } from 'lucide-react';
import { Transaction, Budget, AIRecommendation } from '../types';
import { generateBudgetRecommendations, analyzeBudgetHealth } from '../utils/ai';
import { analyzeSpendingPatternsWithGemini } from '../utils/gemini';

interface AIInsightsProps {
  transactions: Transaction[];
  budgets: Budget[];
}

const AIInsights: React.FC<AIInsightsProps> = ({ transactions, budgets }) => {
  const [recommendations, setRecommendations] = useState<AIRecommendation[]>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [spendingAnalysis, setSpendingAnalysis] = useState<string>('');
  const [hasApiKey, setHasApiKey] = useState(false);

  useEffect(() => {
    const apiKey = localStorage.getItem('gemini_api_key');
    setHasApiKey(!!apiKey);
  }, []);

  useEffect(() => {
    const analyzeData = async () => {
      if (transactions.length === 0) return;
      
      setIsAnalyzing(true);
      
      try {
        const [recs, analysis] = await Promise.all([
          generateBudgetRecommendations(transactions, budgets),
          analyzeSpendingPatternsWithGemini(transactions)
        ]);
        
        setRecommendations(recs);
        setSpendingAnalysis(analysis);
      } catch (error) {
        console.error('Error analyzing data:', error);
      }
      
      setIsAnalyzing(false);
    };

    analyzeData();
  }, [transactions, budgets, hasApiKey]);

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

  const budgetHealth = analyzeBudgetHealth(transactions, budgets);

  const insights = [
    {
      title: 'Spending Pattern Analysis',
      description: 'Your highest spending category this month',
      value: budgetHealth.topSpendingCategory,
      icon: TrendingUp,
      type: 'info' as const,
    },
    {
      title: 'Savings Rate',
      description: 'Percentage of income saved this month',
      value: `${budgetHealth.savingsRate.toFixed(1)}%`,
      icon: Target,
      type: budgetHealth.savingsRate >= 20 ? 'success' as const : 'warning' as const,
    },
    {
      title: 'Budget Adherence',
      description: 'How well you\'re sticking to your budgets',
      value: `${budgetHealth.budgetAdherence.toFixed(0)}%`,
      icon: CheckCircle,
      type: budgetHealth.budgetAdherence >= 80 ? 'success' as const : 'warning' as const,
    },
    {
      title: 'Monthly Burn Rate',
      description: 'Daily average spending',
      value: `$${(totalExpenses / new Date().getDate()).toFixed(0)}`,
      icon: Calendar,
      type: 'info' as const,
    },
  ];

  return (
    <div className="space-y-8">
      {/* AI Analysis Header */}
      <div className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 rounded-xl p-6 border border-purple-500/20">
        <div className="flex items-center space-x-3 mb-4">
          <Brain className="h-8 w-8 text-purple-400" />
          <div>
            <h3 className="text-2xl font-bold text-white">AI Financial Analysis</h3>
            <div className="flex items-center space-x-2">
              <p className="text-gray-300">Smart insights powered by</p>
              {hasApiKey ? (
                <div className="flex items-center space-x-1 px-2 py-1 bg-emerald-500/20 rounded-full">
                  <Sparkles className="h-3 w-3 text-emerald-400" />
                  <span className="text-emerald-400 text-xs font-medium">Gemini AI</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1 px-2 py-1 bg-amber-500/20 rounded-full">
                  <Key className="h-3 w-3 text-amber-400" />
                  <span className="text-amber-400 text-xs font-medium">Local Analysis</span>
                </div>
              )}
            </div>
          </div>
        </div>
        
        {!hasApiKey && (
          <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4 mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <Key className="h-4 w-4 text-amber-400" />
              <p className="text-amber-400 font-medium">Enhanced AI Available</p>
            </div>
            <p className="text-gray-300 text-sm">
              Connect your Gemini API key in Settings to unlock advanced AI-powered financial insights and personalized recommendations.
            </p>
          </div>
        )}
        
        {isAnalyzing && (
          <div className="flex items-center space-x-2 text-purple-400">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-400"></div>
            <span>Analyzing your financial data...</span>
          </div>
        )}
        
        {spendingAnalysis && hasApiKey && (
          <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/10">
            <div className="flex items-center space-x-2 mb-2">
              <Sparkles className="h-4 w-4 text-blue-400" />
              <h4 className="text-white font-medium">AI Spending Pattern Analysis</h4>
            </div>
            <p className="text-gray-300 text-sm leading-relaxed">{spendingAnalysis}</p>
          </div>
        )}
      </div>

      {/* Key Insights Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {insights.map((insight, index) => {
          const Icon = insight.icon;
          return (
            <div
              key={index}
              className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg ${
                  insight.type === 'success' ? 'bg-emerald-500/20 text-emerald-400' :
                  insight.type === 'warning' ? 'bg-amber-500/20 text-amber-400' :
                  'bg-blue-500/20 text-blue-400'
                }`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-white mb-1">{insight.value}</p>
                <p className="text-white font-medium text-sm mb-1">{insight.title}</p>
                <p className="text-gray-400 text-xs">{insight.description}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* AI Recommendations */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <div className="flex items-center space-x-3 mb-6">
          <Lightbulb className="h-6 w-6 text-yellow-400" />
          <h3 className="text-xl font-semibold text-white">Smart Recommendations</h3>
        </div>

        <div className="space-y-4">
          {recommendations.length === 0 ? (
            <div className="text-center py-8">
              <Brain className="h-12 w-12 text-gray-500 mx-auto mb-4" />
              <p className="text-gray-400">Add more transactions to get personalized recommendations</p>
            </div>
          ) : (
            recommendations.map((rec, index) => (
              <div
                key={index}
                className={`p-4 rounded-lg border transition-all duration-200 hover:bg-white/5 ${
                  rec.priority === 'high' ? 'bg-red-500/10 border-red-500/20' :
                  rec.priority === 'medium' ? 'bg-yellow-500/10 border-yellow-500/20' :
                  'bg-blue-500/10 border-blue-500/20'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        rec.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                        rec.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {rec.priority} priority
                      </span>
                      <span className="text-gray-400 text-sm">{rec.category}</span>
                    </div>
                    <p className="text-white">{rec.suggestion}</p>
                    {rec.potentialSavings && (
                      <p className="text-emerald-400 text-sm mt-2">
                        💰 Potential monthly savings: ${rec.potentialSavings.toLocaleString()}
                      </p>
                    )}
                  </div>
                  
                  <div className={`p-2 rounded-lg ${
                    rec.priority === 'high' ? 'bg-red-500/20' :
                    rec.priority === 'medium' ? 'bg-yellow-500/20' :
                    'bg-blue-500/20'
                  }`}>
                    <AlertTriangle className={`h-4 w-4 ${
                      rec.priority === 'high' ? 'text-red-400' :
                      rec.priority === 'medium' ? 'text-yellow-400' :
                      'text-blue-400'
                    }`} />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* 50/30/20 Rule Analysis */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <div className="flex items-center space-x-3 mb-6">
          <DollarSign className="h-6 w-6 text-green-400" />
          <h3 className="text-xl font-semibold text-white">50/30/20 Rule Analysis</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { label: 'Needs (50%)', target: 0.5, color: 'emerald', categories: ['Housing', 'Food', 'Bills', 'Healthcare', 'Transportation'] },
            { label: 'Wants (30%)', target: 0.3, color: 'blue', categories: ['Entertainment', 'Shopping', 'Other'] },
            { label: 'Savings (20%)', target: 0.2, color: 'purple', categories: ['Savings'] }
          ].map((rule, index) => {
            const actual = currentMonthTransactions
              .filter(t => t.type === 'expense' && rule.categories.includes(t.category))
              .reduce((sum, t) => sum + t.amount, 0);
            
            const percentage = totalIncome > 0 ? (actual / totalIncome) * 100 : 0;
            const targetPercentage = rule.target * 100;
            const isOnTrack = Math.abs(percentage - targetPercentage) <= 5;

            return (
              <div key={index} className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-white font-medium">{rule.label}</h4>
                  <span className={`text-sm ${isOnTrack ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {percentage.toFixed(1)}%
                  </span>
                </div>
                
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div
                    className={`h-3 rounded-full transition-all duration-500 bg-gradient-to-r ${
                      rule.color === 'emerald' ? 'from-emerald-500 to-green-500' :
                      rule.color === 'blue' ? 'from-blue-500 to-cyan-500' :
                      'from-purple-500 to-indigo-500'
                    }`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>
                
                <div className="flex justify-between text-xs text-gray-400">
                  <span>${actual.toLocaleString()}</span>
                  <span>Target: {targetPercentage}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AIInsights;