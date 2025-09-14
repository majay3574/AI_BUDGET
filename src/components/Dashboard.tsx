import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, PieChart, Wallet, Target, Calendar, ArrowUpRight, PlusCircle, Bell } from 'lucide-react';
import { Transaction, Budget, FinancialGoal, BillReminder } from '../types';
import Charts from './Charts';

interface DashboardProps {
  transactions: Transaction[];
  budgets: Budget[];
  goals: FinancialGoal[];
  bills: BillReminder[];
  onAddTransaction: () => void;
  onAddBudget: () => void;
  onAddGoal: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  transactions, 
  budgets, 
  goals, 
  bills, 
  onAddTransaction, 
  onAddBudget, 
  onAddGoal 
}) => {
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

  const totalSavings = totalIncome - totalExpenses;
  const savingsRate = totalIncome > 0 ? (totalSavings / totalIncome) * 100 : 0;

  const categorySpending = currentMonthTransactions
    .filter(t => t.type === 'expense')
    .reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {} as Record<string, number>);

  const recentTransactions = transactions.slice(0, 5);
  const upcomingBills = bills.filter(bill => !bill.is_paid).slice(0, 3);
  const activeGoals = goals.filter(goal => goal.is_active).slice(0, 3);

  const stats = [
    {
      label: 'Total Income',
      value: `$${totalIncome.toLocaleString()}`,
      icon: TrendingUp,
      color: 'from-emerald-500 to-green-500',
      change: '+12.5%',
      changeType: 'positive' as const
    },
    {
      label: 'Total Expenses',
      value: `$${totalExpenses.toLocaleString()}`,
      icon: TrendingDown,
      color: 'from-red-500 to-pink-500',
      change: '-3.2%',
      changeType: 'negative' as const
    },
    {
      label: 'Net Savings',
      value: `$${totalSavings.toLocaleString()}`,
      icon: DollarSign,
      color: 'from-blue-500 to-cyan-500',
      change: `${savingsRate.toFixed(1)}%`,
      changeType: totalSavings >= 0 ? 'positive' as const : 'negative' as const
    },
    {
      label: 'Budget Goals',
      value: `${budgets.length}`,
      icon: Target,
      color: 'from-purple-500 to-indigo-500',
      change: 'Active',
      changeType: 'neutral' as const
    }
  ];

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300 group"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`p-3 rounded-lg bg-gradient-to-r ${stat.color}`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className={`flex items-center space-x-1 text-sm ${
                  stat.changeType === 'positive' ? 'text-emerald-400' :
                  stat.changeType === 'negative' ? 'text-red-400' : 'text-gray-400'
                }`}>
                  {stat.changeType !== 'neutral' && <ArrowUpRight className="h-4 w-4" />}
                  <span>{stat.change}</span>
                </div>
              </div>
              <div>
                <p className="text-2xl font-bold text-white group-hover:scale-105 transition-transform duration-200">
                  {stat.value}
                </p>
                <p className="text-gray-400 text-sm">{stat.label}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Charts transactions={transactions} budgets={budgets} />
      </div>

      {/* Recent Activity & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">Recent Transactions</h3>
            <button
              onClick={onAddTransaction}
              className="text-blue-400 hover:text-blue-300 transition-colors flex items-center space-x-1"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Add New</span>
            </button>
          </div>
          
          <div className="space-y-3">
            {recentTransactions.length === 0 ? (
              <div className="text-center py-8">
                <Wallet className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">No transactions yet</p>
                <button
                  onClick={onAddTransaction}
                  className="mt-4 text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Add your first transaction
                </button>
              </div>
            ) : (
              recentTransactions.map(transaction => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between p-4 bg-white/5 rounded-lg hover:bg-white/10 transition-all duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${
                      transaction.type === 'income' 
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}>
                      {transaction.type === 'income' ? (
                        <TrendingUp className="h-4 w-4" />
                      ) : (
                        <TrendingDown className="h-4 w-4" />
                      )}
                    </div>
                    <div>
                      <p className="text-white font-medium">{transaction.description}</p>
                      <p className="text-gray-400 text-sm">{transaction.category}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${
                      transaction.type === 'income' ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                      {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toLocaleString()}
                    </p>
                    <p className="text-gray-400 text-sm">
                      {new Date(transaction.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <h3 className="text-xl font-semibold text-white mb-6">Quick Actions</h3>
          
          <div className="space-y-4">
            <button
              onClick={onAddTransaction}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-blue-500/20 to-emerald-500/20 rounded-lg hover:from-blue-500/30 hover:to-emerald-500/30 transition-all duration-200 border border-blue-500/20"
            >
              <div className="flex items-center space-x-3">
                <PlusCircle className="h-5 w-5 text-blue-400" />
                <span className="text-white font-medium">Add Transaction</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-gray-400" />
            </button>
            
            <button
              onClick={onAddBudget}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-emerald-500/20 to-teal-500/20 rounded-lg hover:from-emerald-500/30 hover:to-teal-500/30 transition-all duration-200 border border-emerald-500/20"
            >
              <div className="flex items-center space-x-3">
                <Target className="h-5 w-5 text-emerald-400" />
                <span className="text-white font-medium">Create Budget</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-gray-400" />
            </button>
            
            <button
              onClick={onAddGoal}
              className="w-full flex items-center justify-between p-4 bg-gradient-to-r from-purple-500/20 to-indigo-500/20 rounded-lg hover:from-purple-500/30 hover:to-indigo-500/30 transition-all duration-200 border border-purple-500/20"
            >
              <div className="flex items-center space-x-3">
                <Target className="h-5 w-5 text-purple-400" />
                <span className="text-white font-medium">Set Financial Goal</span>
              </div>
              <ArrowUpRight className="h-4 w-4 text-gray-400" />
            </button>
            
            <div className="pt-4 border-t border-white/10">
              <div className="text-center">
                <Calendar className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">This Month</p>
                <p className="text-white font-semibold">
                  {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Goals and Bills Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Active Goals Preview */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">Financial Goals</h3>
            <span className="text-gray-400 text-sm">{activeGoals.length} active</span>
          </div>
          
          <div className="space-y-4">
            {activeGoals.length === 0 ? (
              <div className="text-center py-6">
                <Target className="h-8 w-8 text-gray-500 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">No goals set yet</p>
              </div>
            ) : (
              activeGoals.map(goal => {
                const progress = (goal.current_amount / goal.target_amount) * 100;
                return (
                  <div key={goal.id} className="p-3 bg-white/5 rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <p className="text-white font-medium text-sm">{goal.title}</p>
                      <span className="text-gray-400 text-xs">{progress.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      />
                    </div>
                    <p className="text-gray-400 text-xs mt-1">
                      ${goal.current_amount.toLocaleString()} / ${goal.target_amount.toLocaleString()}
                    </p>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Upcoming Bills Preview */}
        <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white">Upcoming Bills</h3>
            <span className="text-gray-400 text-sm">{upcomingBills.length} pending</span>
          </div>
          
          <div className="space-y-3">
            {upcomingBills.length === 0 ? (
              <div className="text-center py-6">
                <Bell className="h-8 w-8 text-gray-500 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">No upcoming bills</p>
              </div>
            ) : (
              upcomingBills.map(bill => {
                const dueDate = new Date(bill.due_date);
                const isOverdue = dueDate < new Date();
                const isDueToday = dueDate.toDateString() === new Date().toDateString();
                
                return (
                  <div key={bill.id} className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                    <div>
                      <p className="text-white font-medium text-sm">{bill.title}</p>
                      <p className={`text-xs ${
                        isOverdue ? 'text-red-400' : 
                        isDueToday ? 'text-yellow-400' : 
                        'text-gray-400'
                      }`}>
                        Due {dueDate.toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-white font-semibold text-sm">${bill.amount.toLocaleString()}</p>
                      <div className={`w-2 h-2 rounded-full ${
                        isOverdue ? 'bg-red-400' : 
                        isDueToday ? 'bg-yellow-400' : 
                        'bg-blue-400'
                      }`} />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;