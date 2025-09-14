import React, { useState, useEffect } from 'react';
import { Wallet, PlusCircle, BarChart3, Settings as SettingsIcon, Home, TrendingUp, Calendar, Target, Bell, CreditCard, FileText, Users, LogOut } from 'lucide-react';
import Dashboard from './components/Dashboard';
import TransactionForm from './components/TransactionForm';
import BudgetForm from './components/BudgetForm';
import TransactionList from './components/TransactionList';
import Charts from './components/Charts';
import AIInsights from './components/AIInsights';
import Settings from './components/Settings';
import LoginForm from './components/Auth/LoginForm';
import GoalForm from './components/Goals/GoalForm';
import GoalsList from './components/Goals/GoalsList';
import BillForm from './components/Bills/BillForm';
import BillReminders from './components/Bills/BillReminders';
import AccountForm from './components/Accounts/AccountForm';
import AccountsList from './components/Accounts/AccountsList';
import ReportsExport from './components/Reports/ReportsExport';
import { Transaction, Budget, BudgetCategory, FinancialGoal, BillReminder, Account } from './types';
import { loadData, saveData } from './utils/storage';
import { supabase, getCurrentUser, signOut } from './lib/supabase';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';

function App() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<'dashboard' | 'transactions' | 'budgets' | 'insights' | 'goals' | 'bills' | 'accounts' | 'reports'>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [goals, setGoals] = useState<FinancialGoal[]>([]);
  const [bills, setBills] = useState<BillReminder[]>([]);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [showTransactionForm, setShowTransactionForm] = useState(false);
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [showGoalForm, setShowGoalForm] = useState(false);
  const [showBillForm, setShowBillForm] = useState(false);
  const [showAccountForm, setShowAccountForm] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | undefined>();
  const [editingBill, setEditingBill] = useState<BillReminder | undefined>();
  const [editingAccount, setEditingAccount] = useState<Account | undefined>();

  useEffect(() => {
    checkUser();
  }, []);

  const checkUser = async () => {
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch (error) {
      console.error('Error checking user:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      const data = loadData();
      setTransactions(data.transactions);
      setBudgets(data.budgets);
      setGoals(data.goals || []);
      setBills(data.bills || []);
      setAccounts(data.accounts || []);
    }
  }, []);

  useEffect(() => {
    if (user) {
      saveData({ transactions, budgets, goals, bills, accounts });
    }
  }, [transactions, budgets, goals, bills, accounts, user]);

  const handleSignOut = async () => {
    try {
      await signOut();
      setUser(null);
      setTransactions([]);
      setBudgets([]);
      setGoals([]);
      setBills([]);
      setAccounts([]);
      toast.success('Signed out successfully');
    } catch (error) {
      toast.error('Error signing out');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-400 mx-auto mb-4"></div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LoginForm onSuccess={checkUser} />
        <Toaster position="top-right" />
      </>
    );
  }

  const addTransaction = (transaction: Omit<Transaction, 'id'>) => {
    const newTransaction: Transaction = {
      ...transaction,
      id: Date.now().toString(),
      user_id: user.id,
      is_recurring: false,
      tags: [],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setTransactions(prev => [newTransaction, ...prev]);
    setShowTransactionForm(false);
  };

  const addBudget = (budget: Omit<Budget, 'id'>) => {
    const newBudget: Budget = {
      ...budget,
      id: Date.now().toString(),
      user_id: user.id,
      spent: 0,
      start_date: new Date().toISOString(),
      end_date: new Date(new Date().setMonth(new Date().getMonth() + 1)).toISOString(),
      alert_threshold: 80,
      is_shared: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setBudgets(prev => [...prev, newBudget]);
    setShowBudgetForm(false);
  };

  const addGoal = (goal: Omit<FinancialGoal, 'id' | 'user_id' | 'current_amount' | 'created_at' | 'updated_at'>) => {
    const newGoal: FinancialGoal = {
      ...goal,
      id: Date.now().toString(),
      user_id: user.id,
      current_amount: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setGoals(prev => [...prev, newGoal]);
    setShowGoalForm(false);
    setEditingGoal(undefined);
  };

  const addBill = (bill: Omit<BillReminder, 'id' | 'user_id' | 'is_paid' | 'created_at' | 'updated_at'>) => {
    const newBill: BillReminder = {
      ...bill,
      id: Date.now().toString(),
      user_id: user.id,
      is_paid: false,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setBills(prev => [...prev, newBill]);
    setShowBillForm(false);
    setEditingBill(undefined);
  };

  const addAccount = (account: Omit<Account, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    const newAccount: Account = {
      ...account,
      id: Date.now().toString(),
      user_id: user.id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    setAccounts(prev => [...prev, newAccount]);
    setShowAccountForm(false);
    setEditingAccount(undefined);
  };

  const deleteTransaction = (id: string) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const deleteBudget = (id: string) => {
    setBudgets(prev => prev.filter(b => b.id !== id));
  };

  const deleteGoal = (id: string) => {
    setGoals(prev => prev.filter(g => g.id !== id));
  };

  const deleteBill = (id: string) => {
    setBills(prev => prev.filter(b => b.id !== id));
  };

  const deleteAccount = (id: string) => {
    setAccounts(prev => prev.filter(a => a.id !== id));
  };

  const addGoalProgress = (goalId: string, amount: number) => {
    setGoals(prev => prev.map(goal => 
      goal.id === goalId 
        ? { ...goal, current_amount: goal.current_amount + amount, updated_at: new Date().toISOString() }
        : goal
    ));
  };

  const markBillPaid = (id: string) => {
    setBills(prev => prev.map(bill => 
      bill.id === id 
        ? { ...bill, is_paid: true, updated_at: new Date().toISOString() }
        : bill
    ));
  };

  const syncAccount = (id: string) => {
    // Simulate account sync
    toast.success('Account synced successfully');
  };

  const navigationItems = [
    { id: 'dashboard', label: 'Dashboard', icon: Home },
    { id: 'transactions', label: 'Transactions', icon: Wallet },
    { id: 'budgets', label: 'Budgets', icon: Target },
    { id: 'goals', label: 'Goals', icon: TrendingUp },
    { id: 'bills', label: 'Bills', icon: Bell },
    { id: 'accounts', label: 'Accounts', icon: CreditCard },
    { id: 'reports', label: 'Reports', icon: FileText },
    { id: 'insights', label: 'AI Insights', icon: TrendingUp },
  ];

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      <div className="flex">
        {/* Sidebar */}
        <div className="w-64 bg-white/10 backdrop-blur-md border-r border-white/20 min-h-screen">
          <div className="p-6">
            <div className="flex items-center space-x-3 mb-8">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-emerald-500 rounded-lg">
                <BarChart3 className="h-6 w-6 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">SmartBudget AI</h1>
            </div>
            
            <nav className="space-y-2">
              {navigationItems.map(item => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveView(item.id as any)}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                      activeView === item.id
                        ? 'bg-gradient-to-r from-blue-500 to-emerald-500 text-white shadow-lg'
                        : 'text-gray-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{item.label}</span>
                  </button>
                );
              })}
            </nav>
            
            {/* Settings Button */}
            <div className="mt-8 pt-6 border-t border-white/10">
              <button
                onClick={() => setShowSettings(true)}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-white/10 hover:text-white transition-all duration-200 mb-2"
              >
                <SettingsIcon className="h-5 w-5" />
                <span className="font-medium">Settings</span>
              </button>
              <button
                onClick={handleSignOut}
                className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-red-500/20 hover:text-red-400 transition-all duration-200"
              >
                <LogOut className="h-5 w-5" />
                <span className="font-medium">Sign Out</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-8">
              <div>
                <h2 className="text-3xl font-bold text-white mb-2">
                  {activeView === 'dashboard' && 'Financial Dashboard'}
                  {activeView === 'transactions' && 'Transaction History'}
                  {activeView === 'budgets' && 'Budget Management'}
                  {activeView === 'insights' && 'AI-Powered Insights'}
                </h2>
                <p className="text-gray-400">
                  {activeView === 'dashboard' && 'Get a complete overview of your financial health'}
                  {activeView === 'transactions' && 'Track and manage all your income and expenses'}
                  {activeView === 'budgets' && 'Set and monitor your spending limits'}
                  {activeView === 'insights' && 'Smart recommendations powered by AI'}
                  {activeView === 'goals' && 'Set and track your financial goals'}
                  {activeView === 'bills' && 'Never miss a payment with smart reminders'}
                  {activeView === 'accounts' && 'Manage all your financial accounts'}
                  {activeView === 'reports' && 'Export and analyze your financial data'}
                </p>
              </div>
              
              <div className="flex space-x-3">
                {(activeView === 'transactions' || activeView === 'dashboard') && (
                  <button
                    onClick={() => setShowTransactionForm(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-lg hover:from-blue-600 hover:to-emerald-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <PlusCircle className="h-5 w-5" />
                    <span>Add Transaction</span>
                  </button>
                )}
                {(activeView === 'budgets' || activeView === 'dashboard') && (
                  <button
                    onClick={() => setShowBudgetForm(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-500 text-white rounded-lg hover:from-emerald-600 hover:to-teal-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <Target className="h-5 w-5" />
                    <span>Create Budget</span>
                  </button>
                )}
                {(activeView === 'goals' || activeView === 'dashboard') && (
                  <button
                    onClick={() => setShowGoalForm(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white rounded-lg hover:from-purple-600 hover:to-indigo-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <Target className="h-5 w-5" />
                    <span>Add Goal</span>
                  </button>
                )}
                {activeView === 'bills' && (
                  <button
                    onClick={() => setShowBillForm(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-yellow-500 to-orange-500 text-white rounded-lg hover:from-yellow-600 hover:to-orange-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <Bell className="h-5 w-5" />
                    <span>Add Bill</span>
                  </button>
                )}
                {activeView === 'accounts' && (
                  <button
                    onClick={() => setShowAccountForm(true)}
                    className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-lg hover:from-blue-600 hover:to-cyan-600 transition-all duration-200 shadow-lg hover:shadow-xl"
                  >
                    <CreditCard className="h-5 w-5" />
                    <span>Add Account</span>
                  </button>
                )}
                <button
                  onClick={() => setShowSettings(true)}
                  className="flex items-center space-x-2 px-4 py-2 bg-white/10 border border-white/20 text-gray-300 rounded-lg hover:bg-white/20 hover:text-white transition-all duration-200"
                >
                  <SettingsIcon className="h-5 w-5" />
                  <span>Settings</span>
                </button>
              </div>
            </div>

            {/* Content */}
            {activeView === 'dashboard' && (
              <Dashboard 
                transactions={transactions} 
                budgets={budgets}
                goals={goals}
                bills={bills}
                onAddTransaction={() => setShowTransactionForm(true)}
                onAddBudget={() => setShowBudgetForm(true)}
                onAddGoal={() => setShowGoalForm(true)}
              />
            )}
            {activeView === 'transactions' && (
              <TransactionList 
                transactions={transactions} 
                onDeleteTransaction={deleteTransaction}
              />
            )}
            {activeView === 'budgets' && (
              <div className="space-y-6">
                <Charts transactions={transactions} budgets={budgets} />
                <div className="grid gap-6">
                  {budgets.map(budget => (
                    <div key={budget.id} className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{budget.category}</h3>
                          <p className="text-gray-400">${budget.allocated.toLocaleString()} allocated</p>
                        </div>
                        <button
                          onClick={() => deleteBudget(budget.id)}
                          className="text-red-400 hover:text-red-300 transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                      <div className="w-full bg-gray-700 rounded-full h-2 mb-2">
                        <div
                          className="bg-gradient-to-r from-blue-500 to-emerald-500 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${Math.min((budget.spent / budget.allocated) * 100, 100)}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-400">Spent: ${budget.spent.toLocaleString()}</span>
                        <span className="text-gray-400">
                          {((budget.spent / budget.allocated) * 100).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {activeView === 'insights' && (
              <AIInsights transactions={transactions} budgets={budgets} />
            )}
            {activeView === 'goals' && (
              <GoalsList 
                goals={goals}
                onEditGoal={(goal) => {
                  setEditingGoal(goal);
                  setShowGoalForm(true);
                }}
                onDeleteGoal={deleteGoal}
                onAddProgress={addGoalProgress}
              />
            )}
            {activeView === 'bills' && (
              <BillReminders 
                bills={bills}
                onAddBill={() => setShowBillForm(true)}
                onMarkPaid={markBillPaid}
                onDeleteBill={deleteBill}
              />
            )}
            {activeView === 'accounts' && (
              <AccountsList 
                accounts={accounts}
                onAddAccount={() => setShowAccountForm(true)}
                onEditAccount={(account) => {
                  setEditingAccount(account);
                  setShowAccountForm(true);
                }}
                onDeleteAccount={deleteAccount}
                onSyncAccount={syncAccount}
              />
            )}
            {activeView === 'reports' && (
              <ReportsExport 
                transactions={transactions}
                budgets={budgets}
                goals={goals}
              />
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showTransactionForm && (
        <TransactionForm
          onSubmit={addTransaction}
          onClose={() => setShowTransactionForm(false)}
        />
      )}
      
      {showBudgetForm && (
        <BudgetForm
          onSubmit={addBudget}
          onClose={() => setShowBudgetForm(false)}
        />
      )}
      
      {showGoalForm && (
        <GoalForm
          onSubmit={addGoal}
          onClose={() => {
            setShowGoalForm(false);
            setEditingGoal(undefined);
          }}
          goal={editingGoal}
        />
      )}
      
      {showBillForm && (
        <BillForm
          onSubmit={addBill}
          onClose={() => {
            setShowBillForm(false);
            setEditingBill(undefined);
          }}
          bill={editingBill}
        />
      )}
      
      {showAccountForm && (
        <AccountForm
          onSubmit={addAccount}
          onClose={() => {
            setShowAccountForm(false);
            setEditingAccount(undefined);
          }}
          account={editingAccount}
        />
      )}
      
      {showSettings && (
        <Settings onClose={() => setShowSettings(false)} />
      )}
    </div>
      <Toaster position="top-right" />
    </>
  );
}

export default App;