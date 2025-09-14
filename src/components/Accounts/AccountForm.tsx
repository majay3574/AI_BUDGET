import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { X, CreditCard, DollarSign, Building, Hash } from 'lucide-react';
import { Account } from '../../types';

interface AccountFormProps {
  onSubmit: (account: Omit<Account, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => void;
  onClose: () => void;
  account?: Account;
}

const schema = yup.object({
  name: yup.string().required('Account name is required'),
  type: yup.string().required('Account type is required'),
  balance: yup.number().required('Initial balance is required'),
  currency: yup.string().required('Currency is required'),
  bank_name: yup.string(),
  account_number_last4: yup.string().matches(/^\d{4}$/, 'Must be 4 digits'),
  is_linked: yup.boolean(),
  sync_enabled: yup.boolean(),
});

const AccountForm: React.FC<AccountFormProps> = ({ onSubmit, onClose, account }) => {
  const { register, handleSubmit, watch, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: account ? {
      name: account.name,
      type: account.type,
      balance: account.balance,
      currency: account.currency,
      bank_name: account.bank_name || '',
      account_number_last4: account.account_number_last4 || '',
      is_linked: account.is_linked,
      sync_enabled: account.sync_enabled,
    } : {
      type: 'checking',
      currency: 'usd',
      is_linked: false,
      sync_enabled: false,
    },
  });

  const accountTypes = [
    { value: 'checking', label: 'Checking Account', icon: '💳' },
    { value: 'savings', label: 'Savings Account', icon: '🏦' },
    { value: 'credit', label: 'Credit Card', icon: '💳' },
    { value: 'investment', label: 'Investment Account', icon: '📈' },
    { value: 'cash', label: 'Cash', icon: '💵' },
  ];

  const currencies = [
    { value: 'usd', label: 'USD ($)', symbol: '$' },
    { value: 'eur', label: 'EUR (€)', symbol: '€' },
    { value: 'gbp', label: 'GBP (£)', symbol: '£' },
    { value: 'cad', label: 'CAD ($)', symbol: 'C$' },
    { value: 'aud', label: 'AUD ($)', symbol: 'A$' },
  ];

  const isLinked = watch('is_linked');

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white/10 backdrop-blur-md rounded-xl border border-white/20 w-full max-w-lg">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center space-x-3">
            <CreditCard className="h-6 w-6 text-blue-400" />
            <h3 className="text-xl font-semibold text-white">
              {account ? 'Edit Account' : 'Add Account'}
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
            <label className="block text-sm font-medium text-gray-300 mb-2">Account Name</label>
            <input
              {...register('name')}
              type="text"
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              placeholder="e.g., Chase Checking, Emergency Savings"
            />
            {errors.name && (
              <p className="text-red-400 text-sm mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-3">Account Type</label>
            <div className="grid grid-cols-2 gap-3">
              {accountTypes.map(type => (
                <label key={type.value} className="relative">
                  <input
                    {...register('type')}
                    type="radio"
                    value={type.value}
                    className="sr-only peer"
                  />
                  <div className="p-3 bg-white/5 border border-white/20 rounded-lg cursor-pointer hover:bg-white/10 transition-all duration-200 peer-checked:bg-blue-500/20 peer-checked:border-blue-500">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">{type.icon}</span>
                      <span className="text-white text-sm font-medium">{type.label}</span>
                    </div>
                  </div>
                </label>
              ))}
            </div>
            {errors.type && (
              <p className="text-red-400 text-sm mt-1">{errors.type.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Current Balance</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  {...register('balance')}
                  type="number"
                  step="0.01"
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  placeholder="0.00"
                />
              </div>
              {errors.balance && (
                <p className="text-red-400 text-sm mt-1">{errors.balance.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Currency</label>
              <select
                {...register('currency')}
                className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              >
                {currencies.map(currency => (
                  <option key={currency.value} value={currency.value} className="bg-gray-800">
                    {currency.label}
                  </option>
                ))}
              </select>
              {errors.currency && (
                <p className="text-red-400 text-sm mt-1">{errors.currency.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Bank Name (Optional)</label>
              <div className="relative">
                <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  {...register('bank_name')}
                  type="text"
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  placeholder="e.g., Chase, Wells Fargo"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Last 4 Digits (Optional)</label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  {...register('account_number_last4')}
                  type="text"
                  maxLength={4}
                  className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                  placeholder="1234"
                />
              </div>
              {errors.account_number_last4 && (
                <p className="text-red-400 text-sm mt-1">{errors.account_number_last4.message}</p>
              )}
            </div>
          </div>

          {/* Bank Integration Options */}
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
              <div className="flex items-center space-x-3">
                <CreditCard className="h-5 w-5 text-blue-400" />
                <div>
                  <p className="text-white font-medium">Bank Integration</p>
                  <p className="text-gray-400 text-sm">Connect to automatically sync transactions</p>
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  {...register('is_linked')}
                  type="checkbox"
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-500"></div>
              </label>
            </div>

            {isLinked && (
              <div className="flex items-center justify-between p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="flex items-center space-x-3">
                  <RefreshCw className="h-5 w-5 text-emerald-400" />
                  <div>
                    <p className="text-white font-medium">Auto-sync Transactions</p>
                    <p className="text-gray-400 text-sm">Automatically import new transactions</p>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    {...register('sync_enabled')}
                    type="checkbox"
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-emerald-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
                </label>
              </div>
            )}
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
              className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-lg hover:from-blue-600 hover:to-emerald-600 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              {account ? 'Update Account' : 'Add Account'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AccountForm;