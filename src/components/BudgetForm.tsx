import React, { useState } from 'react';
import { X, Target } from 'lucide-react';
import { Budget, BudgetCategory } from '../types';

interface BudgetFormProps {
  onSubmit: (budget: Omit<Budget, 'id'>) => void;
  onClose: () => void;
}

const BudgetForm: React.FC<BudgetFormProps> = ({ onSubmit, onClose }) => {
  const [category, setCategory] = useState<BudgetCategory>('Housing');
  const [allocated, setAllocated] = useState('');
  const [period, setPeriod] = useState<'monthly' | 'weekly' | 'yearly'>('monthly');

  const categories: BudgetCategory[] = [
    'Housing', 'Food', 'Transportation', 'Healthcare', 'Entertainment', 
    'Shopping', 'Bills', 'Savings', 'Education', 'Other'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allocated) return;

    onSubmit({
      category,
      allocated: parseFloat(allocated),
      spent: 0,
      period,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/20 w-full max-w-md">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <Target className="h-6 w-6 text-emerald-400" />
            <h3 className="text-xl font-semibold text-white">Create Budget</h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Category */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as BudgetCategory)}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
              required
            >
              {categories.map(cat => (
                <option key={cat} value={cat} className="bg-gray-800">{cat}</option>
              ))}
            </select>
          </div>

          {/* Budget Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Budget Amount</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">$</span>
              <input
                type="number"
                step="0.01"
                value={allocated}
                onChange={(e) => setAllocated(e.target.value)}
                className="w-full pl-8 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
                placeholder="0.00"
                required
              />
            </div>
          </div>

          {/* Period */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Budget Period</label>
            <div className="grid grid-cols-3 gap-3">
              {(['weekly', 'monthly', 'yearly'] as const).map(p => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPeriod(p)}
                  className={`p-3 rounded-lg border transition-all duration-200 capitalize ${
                    period === p
                      ? 'bg-emerald-500/20 border-emerald-500 text-emerald-400'
                      : 'bg-white/5 border-white/20 text-gray-400 hover:bg-white/10'
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Budget Tips */}
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
            <h4 className="text-blue-400 font-medium mb-2">💡 Budget Tip</h4>
            <p className="text-gray-300 text-sm">
              Follow the 50/30/20 rule: 50% for needs, 30% for wants, and 20% for savings and debt repayment.
            </p>
          </div>

          {/* Submit Button */}
          <div className="flex space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-gray-300 hover:bg-white/10 transition-all duration-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Create Budget
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BudgetForm;