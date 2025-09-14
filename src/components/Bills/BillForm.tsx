import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { X, Bell, DollarSign, Calendar, Repeat } from 'lucide-react';
import { BillReminder } from '../../types';

interface BillFormProps {
  onSubmit: (bill: Omit<BillReminder, 'id' | 'user_id' | 'is_paid' | 'created_at' | 'updated_at'>) => void;
  onClose: () => void;
  bill?: BillReminder;
}

const schema = yup.object({
  title: yup.string().required('Bill title is required'),
  amount: yup.number().positive('Amount must be positive').required('Amount is required'),
  due_date: yup.string().required('Due date is required'),
  frequency: yup.string().required('Frequency is required'),
  category: yup.string().required('Category is required'),
  reminder_days: yup.number().min(0, 'Reminder days must be 0 or more').required('Reminder days is required'),
  auto_pay: yup.boolean(),
});

const BillForm: React.FC<BillFormProps> = ({ onSubmit, onClose, bill }) => {
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: bill ? {
      title: bill.title,
      amount: bill.amount,
      due_date: bill.due_date.split('T')[0],
      frequency: bill.frequency,
      category: bill.category,
      reminder_days: bill.reminder_days,
      auto_pay: bill.auto_pay,
    } : {
      frequency: 'monthly',
      reminder_days: 3,
      auto_pay: false,
    },
  });

  const frequencies = [
    { value: 'once', label: 'One-time', icon: '📅' },
    { value: 'weekly', label: 'Weekly', icon: '🔄' },
    { value: 'monthly', label: 'Monthly', icon: '🗓️' },
    { value: 'quarterly', label: 'Quarterly', icon: '📊' },
    { value: 'yearly', label: 'Yearly', icon: '🎯' },
  ];

  const categories = [
    'Housing', 'Utilities', 'Insurance', 'Subscriptions', 'Loans', 
    'Healthcare', 'Education', 'Transportation', 'Other'
  ];

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/20 w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <Bell className="h-6 w-6 text-yellow-400" />
            <h3 className="text-xl font-semibold text-white">
              {bill ? 'Edit Bill Reminder' : 'Add Bill Reminder'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Bill Title</label>
            <input
              {...register('title')}
              type="text"
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
              placeholder="e.g., Electric Bill, Netflix Subscription"
            />
            {errors.title && (
              <p className="text-red-400 text-sm mt-1">{errors.title.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Amount</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  {...register('amount')}
                  type="number"
                  step="0.01"
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
                  placeholder="0.00"
                />
              </div>
              {errors.amount && (
                <p className="text-red-400 text-sm mt-1">{errors.amount.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Due Date</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  {...register('due_date')}
                  type="date"
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              {errors.due_date && (
                <p className="text-red-400 text-sm mt-1">{errors.due_date.message}</p>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Frequency</label>
            <div className="grid grid-cols-3 gap-3">
              {frequencies.map(freq => (
                <label key={freq.value} className="relative">
                  <input
                    {...register('frequency')}
                    type="radio"
                    value={freq.value}
                    className="sr-only peer"
                  />
                  <div className="p-3 bg-white/5 border border-white/20 rounded-lg cursor-pointer hover:bg-white/10 transition-all duration-200 peer-checked:bg-yellow-500/20 peer-checked:border-yellow-500 text-center">
                    <div className="text-lg mb-1">{freq.icon}</div>
                    <span className="text-white text-xs font-medium">{freq.label}</span>
                  </div>
                </label>
              ))}
            </div>
            {errors.frequency && (
              <p className="text-red-400 text-sm mt-1">{errors.frequency.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Category</label>
            <select
              {...register('category')}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
            >
              {categories.map(cat => (
                <option key={cat} value={cat} className="bg-gray-800">{cat}</option>
              ))}
            </select>
            {errors.category && (
              <p className="text-red-400 text-sm mt-1">{errors.category.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Remind me (days before due)</label>
            <input
              {...register('reminder_days')}
              type="number"
              min="0"
              max="30"
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-transparent transition-all duration-200"
              placeholder="3"
            />
            {errors.reminder_days && (
              <p className="text-red-400 text-sm mt-1">{errors.reminder_days.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
            <div className="flex items-center space-x-3">
              <Repeat className="h-5 w-5 text-green-400" />
              <div>
                <p className="text-white font-medium">Auto-pay Enabled</p>
                <p className="text-gray-400 text-sm">Automatically mark as paid on due date</p>
              </div>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                {...register('auto_pay')}
                type="checkbox"
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-green-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-green-500"></div>
            </label>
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
              className="flex-1 px-4 py-3 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              {bill ? 'Update Bill' : 'Add Bill'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BillForm;