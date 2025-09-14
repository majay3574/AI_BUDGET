import React from 'react';
import { Target, Calendar, TrendingUp, Edit, Trash2 } from 'lucide-react';
import { FinancialGoal } from '../../types';
import { format, differenceInDays } from 'date-fns';

interface GoalsListProps {
  goals: FinancialGoal[];
  onEditGoal: (goal: FinancialGoal) => void;
  onDeleteGoal: (id: string) => void;
  onAddProgress: (goalId: string, amount: number) => void;
}

const GoalsList: React.FC<GoalsListProps> = ({ goals, onEditGoal, onDeleteGoal, onAddProgress }) => {
  const getCategoryIcon = (category: string) => {
    const icons: Record<string, string> = {
      emergency_fund: '🛡️',
      vacation: '✈️',
      house: '🏠',
      car: '🚗',
      education: '🎓',
      retirement: '🏖️',
      other: '🎯',
    };
    return icons[category] || '🎯';
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-400 bg-red-500/20';
      case 'medium': return 'text-yellow-400 bg-yellow-500/20';
      case 'low': return 'text-green-400 bg-green-500/20';
      default: return 'text-gray-400 bg-gray-500/20';
    }
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 100) return 'from-emerald-500 to-green-500';
    if (percentage >= 75) return 'from-blue-500 to-emerald-500';
    if (percentage >= 50) return 'from-yellow-500 to-blue-500';
    return 'from-red-500 to-yellow-500';
  };

  return (
    <div className="space-y-6">
      {goals.length === 0 ? (
        <div className="text-center py-12">
          <Target className="h-16 w-16 text-gray-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No Financial Goals Yet</h3>
          <p className="text-gray-400 mb-6">Start by creating your first savings goal</p>
        </div>
      ) : (
        <div className="grid gap-6">
          {goals.map(goal => {
            const progress = (goal.current_amount / goal.target_amount) * 100;
            const daysLeft = differenceInDays(new Date(goal.target_date), new Date());
            const isOverdue = daysLeft < 0;
            
            return (
              <div
                key={goal.id}
                className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">{getCategoryIcon(goal.category)}</div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">{goal.title}</h3>
                      {goal.description && (
                        <p className="text-gray-400 text-sm">{goal.description}</p>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(goal.priority)}`}>
                      {goal.priority} priority
                    </span>
                    <div className="flex space-x-1">
                      <button
                        onClick={() => onEditGoal(goal)}
                        className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-all duration-200"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => onDeleteGoal(goal.id)}
                        className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all duration-200"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-white font-medium">
                      ${goal.current_amount.toLocaleString()} / ${goal.target_amount.toLocaleString()}
                    </span>
                    <span className="text-gray-400 text-sm">{progress.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-700 rounded-full h-3">
                    <div
                      className={`h-3 rounded-full transition-all duration-500 bg-gradient-to-r ${getProgressColor(progress)}`}
                      style={{ width: `${Math.min(progress, 100)}%` }}
                    />
                  </div>
                </div>

                {/* Goal Details */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-gray-400 text-xs">Target Date</p>
                      <p className={`text-sm font-medium ${isOverdue ? 'text-red-400' : 'text-white'}`}>
                        {format(new Date(goal.target_date), 'MMM dd, yyyy')}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4 text-gray-400" />
                    <div>
                      <p className="text-gray-400 text-xs">
                        {isOverdue ? 'Overdue by' : 'Days Left'}
                      </p>
                      <p className={`text-sm font-medium ${isOverdue ? 'text-red-400' : 'text-white'}`}>
                        {Math.abs(daysLeft)} days
                      </p>
                    </div>
                  </div>
                </div>

                {/* Quick Add Progress */}
                <div className="flex items-center space-x-3">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="Add progress..."
                    className="flex-1 px-3 py-2 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        const amount = parseFloat((e.target as HTMLInputElement).value);
                        if (amount > 0) {
                          onAddProgress(goal.id, amount);
                          (e.target as HTMLInputElement).value = '';
                        }
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const input = document.querySelector(`input[placeholder="Add progress..."]`) as HTMLInputElement;
                      const amount = parseFloat(input.value);
                      if (amount > 0) {
                        onAddProgress(goal.id, amount);
                        input.value = '';
                      }
                    }}
                    className="px-4 py-2 bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-all duration-200"
                  >
                    Add
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default GoalsList;