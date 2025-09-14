import React from 'react';
import { CreditCard, Wallet, PiggyBank, TrendingUp, Plus, Edit, Trash2, RefreshCw } from 'lucide-react';
import { Account } from '../../types';

interface AccountsListProps {
  accounts: Account[];
  onAddAccount: () => void;
  onEditAccount: (account: Account) => void;
  onDeleteAccount: (id: string) => void;
  onSyncAccount: (id: string) => void;
}

const AccountsList: React.FC<AccountsListProps> = ({ 
  accounts, 
  onAddAccount, 
  onEditAccount, 
  onDeleteAccount, 
  onSyncAccount 
}) => {
  const getAccountIcon = (type: string) => {
    switch (type) {
      case 'checking': return CreditCard;
      case 'savings': return PiggyBank;
      case 'credit': return CreditCard;
      case 'investment': return TrendingUp;
      case 'cash': return Wallet;
      default: return Wallet;
    }
  };

  const getAccountColor = (type: string) => {
    switch (type) {
      case 'checking': return 'from-blue-500 to-cyan-500';
      case 'savings': return 'from-emerald-500 to-green-500';
      case 'credit': return 'from-red-500 to-pink-500';
      case 'investment': return 'from-purple-500 to-indigo-500';
      case 'cash': return 'from-yellow-500 to-orange-500';
      default: return 'from-gray-500 to-gray-600';
    }
  };

  const totalBalance = accounts.reduce((sum, account) => {
    return account.type === 'credit' ? sum - account.balance : sum + account.balance;
  }, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Accounts</h2>
          <p className="text-gray-400">Total Net Worth: ${totalBalance.toLocaleString()}</p>
        </div>
        <button
          onClick={onAddAccount}
          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-lg hover:from-blue-600 hover:to-emerald-600 transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          <Plus className="h-5 w-5" />
          <span>Add Account</span>
        </button>
      </div>

      {/* Accounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {accounts.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
            <Wallet className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Accounts Added</h3>
            <p className="text-gray-400 mb-6">Add your first account to start tracking your finances</p>
            <button
              onClick={onAddAccount}
              className="px-6 py-3 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-lg hover:from-blue-600 hover:to-emerald-600 transition-all duration-200"
            >
              Add Your First Account
            </button>
          </div>
        ) : (
          accounts.map(account => {
            const Icon = getAccountIcon(account.type);
            const colorClass = getAccountColor(account.type);
            
            return (
              <div
                key={account.id}
                className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg bg-gradient-to-r ${colorClass}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  
                  <div className="flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    {account.is_linked && (
                      <button
                        onClick={() => onSyncAccount(account.id)}
                        className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/10 rounded-lg transition-all duration-200"
                        title="Sync Account"
                      >
                        <RefreshCw className="h-4 w-4" />
                      </button>
                    )}
                    <button
                      onClick={() => onEditAccount(account)}
                      className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-all duration-200"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => onDeleteAccount(account.id)}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-all duration-200"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="mb-4">
                  <h3 className="text-lg font-semibold text-white mb-1">{account.name}</h3>
                  <div className="flex items-center space-x-2">
                    <span className="text-gray-400 text-sm capitalize">{account.type}</span>
                    {account.bank_name && (
                      <>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-400 text-sm">{account.bank_name}</span>
                      </>
                    )}
                  </div>
                  {account.account_number_last4 && (
                    <p className="text-gray-500 text-xs">****{account.account_number_last4}</p>
                  )}
                </div>

                <div className="mb-4">
                  <p className={`text-2xl font-bold ${
                    account.type === 'credit' 
                      ? account.balance > 0 ? 'text-red-400' : 'text-emerald-400'
                      : 'text-white'
                  }`}>
                    {account.type === 'credit' && account.balance > 0 ? '-' : ''}
                    ${Math.abs(account.balance).toLocaleString()}
                  </p>
                  <p className="text-gray-400 text-sm">
                    {account.currency.toUpperCase()} • 
                    {account.type === 'credit' ? ' Credit Balance' : ' Available Balance'}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    {account.is_linked ? (
                      <div className="flex items-center space-x-1 px-2 py-1 bg-emerald-500/20 rounded-full">
                        <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
                        <span className="text-emerald-400 text-xs">Linked</span>
                      </div>
                    ) : (
                      <div className="flex items-center space-x-1 px-2 py-1 bg-gray-500/20 rounded-full">
                        <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                        <span className="text-gray-400 text-xs">Manual</span>
                      </div>
                    )}
                  </div>
                  
                  {account.sync_enabled && (
                    <span className="text-xs text-blue-400">Auto-sync</span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default AccountsList;