import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { X, Target, Calendar, DollarSign } from 'lucide-react';
import { FinancialGoal } from '../../types';

interface GoalFormProps {
  onSubmit: (goal: Omit<FinancialGoal, 'id' | 'user_id' | 'current_amount' | 'created_at' | 'updated_at'>) => void;
  onClose: () => void;
  goal?: FinancialGoal;
}

const schema = yup.object({
  title: yup.string().required('Goal title is required'),
  description: yup.string(),
  target_amount: yup.number().positive('Amount must be positive').required('Target amount is required'),
  target_date: yup.string().required('Target date is required'),
  category: yup.string().required('Category is required'),
  priority: yup.string().required('Priority is required'),
});

const GoalForm: React.FC<GoalFormProps> = ({ onSubmit, onClose, goal }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: goal ? {
      title: goal.title,
      description: goal.description || '',
      target_amount: goal.target_amount,
      target_date: goal.target_date.split('T')[0],
      category: goal.category,
      priority: goal.priority,
    } : {
      category: 'emergency_fund',
      priority: 'medium',
    },
  });

  const categories = [
    { value: 'emergency_fund', label: 'Emergency Fund', icon: '🛡️' },
    { value: 'vacation', label: 'Vacation', icon: '✈️' },
    { value: 'house', label: 'House/Property', icon: '🏠' },
    { value: 'car', label: 'Vehicle', icon: '🚗' },
    { value: 'education', label: 'Education', icon: '🎓' },
    { value: 'retirement', label: 'Retirement', icon: '🏖️' },
    { value: 'other', label: 'Other', icon: '🎯' },
  ];

  const priorities = [
    { value: 'high', label: 'High Priority', color: 'text-red-400' },
    { value: 'medium', label: 'Medium Priority', color: 'text-yellow-400' },
    { value: 'low', label: 'Low Priority', color: 'text-green-400' },
  ];

  const onFormSubmit = (data: any) => {
    onSubmit({
      ...data,
      is_active: true,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/20 w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <Target className="h-6 w-6 text-emerald-400" />
            <h3 className="text-xl font-semibold text-white">
              {goal ? 'Edit Goal' : 'Create Financial Goal'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onFormSubmit)} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Goal Title</label>
            <input
              {...register('title')}
              type="text"
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
              placeholder="e.g., Emergency Fund, Vacation to Europe"
            />
            {errors.title && (
              <p className="text-red-400 text-sm mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Description (Optional)</label>
            <textarea
              {...register('description')}
              rows={3}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200 resize-none"
              placeholder="Add more details about your goal..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Target Amount</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  {...register('target_amount')}
                  type="number"
                  step="0.01"
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
                  placeholder="0.00"
                />
              </div>
              {errors.target_amount && (
                <p className="text-red-400 text-sm mt-1">{errors.target_amount.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Target Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  {...register('target_date')}
                  type="date"
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              {errors.target_date && (
                <p className="text-red-400 text-sm mt-1">{errors.target_date.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Category</label>
            <div className="grid grid-cols-2 gap-3">
              {categories.map(cat => (
                <label key={cat.value} className="relative">
                  <input
                    {...register('category')}
                    type="radio"
                    value={cat.value}
                    className="sr-only peer"
                  />
                  <div className="p-3 bg-white/5 border border-white/20 rounded-lg cursor-pointer hover:bg-white/10 transition-all duration-200 peer-checked:bg-emerald-500/20 peer-checked:border-emerald-500">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{cat.icon}</span>
                      <span className="text-white text-sm font-medium">{cat.label}</span>
                    </div>
                  </div>
                </label>
              ))}
            </div>
            {errors.category && (
              <p className="text-red-400 text-sm mt-1">{errors.category.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Priority</label>
            <div className="grid grid-cols-3 gap-3">
              {priorities.map(priority => (
                <label key={priority.value} className="relative">
                  <input
                    {...register('priority')}
                    type="radio"
                    value={priority.value}
                    className="sr-only peer"
                  />
                  <div className="p-3 bg-white/5 border border-white/20 rounded-lg cursor-pointer hover:bg-white/10 transition-all duration-200 peer-checked:bg-blue-500/20 peer-checked:border-blue-500 text-center">
                    <span className={`text-sm font-medium ${priority.color}`}>
                      {priority.label}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          </div>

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
              {goal ? 'Update Goal' : 'Create Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default GoalForm;