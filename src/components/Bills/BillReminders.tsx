import React, { useState } from 'react';
import { Calendar, Bell, DollarSign, Clock, CheckCircle, AlertTriangle, Plus } from 'lucide-react';
import { BillReminder } from '../../types';
import { format, addDays, isBefore, isToday } from 'date-fns';

interface BillRemindersProps {
  bills: BillReminder[];
  onAddBill: () => void;
  onMarkPaid: (id: string) => void;
  onDeleteBill: (id: string) => void;
}

const BillReminders: React.FC<BillRemindersProps> = ({ bills, onAddBill, onMarkPaid, onDeleteBill }) => {
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'overdue' | 'paid'>('all');

  const getFilteredBills = () => {
    const now = new Date();
    
    return bills.filter(bill => {
      const dueDate = new Date(bill.due_date);
      const reminderDate = addDays(dueDate, -bill.reminder_days);
      
      switch (filter) {
        case 'upcoming':
          return !bill.is_paid && (isToday(dueDate) || (isBefore(reminderDate, now) && !isBefore(dueDate, now)));
        case 'overdue':
          return !bill.is_paid && isBefore(dueDate, now);
        case 'paid':
          return bill.is_paid;
        default:
          return true;
      }
    });
  };

  const filteredBills = getFilteredBills();

  const getBillStatus = (bill: BillReminder) => {
    if (bill.is_paid) return { status: 'paid', color: 'text-emerald-400', bg: 'bg-emerald-500/20' };
    
    const dueDate = new Date(bill.due_date);
    const now = new Date();
    
    if (isBefore(dueDate, now)) {
      return { status: 'overdue', color: 'text-red-400', bg: 'bg-red-500/20' };
    }
    
    if (isToday(dueDate)) {
      return { status: 'due today', color: 'text-yellow-400', bg: 'bg-yellow-500/20' };
    }
    
    const reminderDate = addDays(dueDate, -bill.reminder_days);
    if (isBefore(reminderDate, now)) {
      return { status: 'upcoming', color: 'text-blue-400', bg: 'bg-blue-500/20' };
    }
    
    return { status: 'scheduled', color: 'text-gray-400', bg: 'bg-gray-500/20' };
  };

  const getFrequencyIcon = (frequency: string) => {
    switch (frequency) {
      case 'weekly': return '📅';
      case 'monthly': return '🗓️';
      case 'quarterly': return '📊';
      case 'yearly': return '🎯';
      default: return '⏰';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Bell className="h-6 w-6 text-yellow-400" />
          <h2 className="text-2xl font-bold text-white">Bill Reminders</h2>
        </div>
        <button
          onClick={onAddBill}
          className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-lg hover:from-blue-600 hover:to-emerald-600 transition-all duration-200 shadow-lg hover:shadow-xl"
        >
          <Plus className="h-5 w-5" />
          <span>Add Bill</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20">
        <div className="flex space-x-2">
          {[
            { key: 'all', label: 'All Bills' },
            { key: 'upcoming', label: 'Upcoming' },
            { key: 'overdue', label: 'Overdue' },
            { key: 'paid', label: 'Paid' },
          ].map(filterOption => (
            <button
              key={filterOption.key}
              onClick={() => setFilter(filterOption.key as any)}
              className={`px-4 py-2 rounded-lg transition-all duration-200 ${
                filter === filterOption.key
                  ? 'bg-blue-500/20 border border-blue-500 text-blue-400'
                  : 'bg-white/5 border border-white/20 text-gray-400 hover:bg-white/10'
              }`}
            >
              {filterOption.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bills List */}
      <div className="space-y-4">
        {filteredBills.length === 0 ? (
          <div className="text-center py-12 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
            <Calendar className="h-16 w-16 text-gray-500 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No Bills Found</h3>
            <p className="text-gray-400 mb-6">
              {filter === 'all' ? 'Add your first bill reminder to get started' : `No ${filter} bills at the moment`}
            </p>
            {filter === 'all' && (
              <button
                onClick={onAddBill}
                className="px-6 py-3 bg-gradient-to-r from-blue-500 to-emerald-500 text-white rounded-lg hover:from-blue-600 hover:to-emerald-600 transition-all duration-200"
              >
                Add Your First Bill
              </button>
            )}
          </div>
        ) : (
          filteredBills.map(bill => {
            const billStatus = getBillStatus(bill);
            const daysUntilDue = differenceInDays(new Date(bill.due_date), new Date());
            
            return (
              <div
                key={bill.id}
                className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20 hover:bg-white/15 transition-all duration-300"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4">
                    <div className="text-2xl">{getFrequencyIcon(bill.frequency)}</div>
                    
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <h3 className="text-lg font-semibold text-white">{bill.title}</h3>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${billStatus.bg} ${billStatus.color}`}>
                          {billStatus.status}
                        </span>
                        {bill.auto_pay && (
                          <span className="px-2 py-1 rounded-full text-xs font-medium bg-green-500/20 text-green-400">
                            Auto-pay
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-6 text-sm text-gray-400">
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-4 w-4" />
                          <span>${bill.amount.toLocaleString()}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>Due {format(new Date(bill.due_date), 'MMM dd')}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span className="capitalize">{bill.frequency}</span>
                        </div>
                      </div>
                      
                      {!bill.is_paid && daysUntilDue <= bill.reminder_days && (
                        <div className={`mt-3 p-3 rounded-lg ${
                          daysUntilDue < 0 ? 'bg-red-500/10 border border-red-500/20' :
                          daysUntilDue === 0 ? 'bg-yellow-500/10 border border-yellow-500/20' :
                          'bg-blue-500/10 border border-blue-500/20'
                        }`}>
                          <div className="flex items-center space-x-2">
                            {daysUntilDue < 0 ? (
                              <AlertTriangle className="h-4 w-4 text-red-400" />
                            ) : (
                              <Bell className="h-4 w-4 text-blue-400" />
                            )}
                            <span className={`text-sm font-medium ${
                              daysUntilDue < 0 ? 'text-red-400' :
                              daysUntilDue === 0 ? 'text-yellow-400' :
                              'text-blue-400'
                            }`}>
                              {daysUntilDue < 0 
                                ? `Overdue by ${Math.abs(daysUntilDue)} days`
                                : daysUntilDue === 0 
                                ? 'Due today!'
                                : `Due in ${daysUntilDue} days`
                              }
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col space-y-2">
                    {!bill.is_paid ? (
                      <button
                        onClick={() => onMarkPaid(bill.id)}
                        className="flex items-center space-x-2 px-4 py-2 bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 rounded-lg hover:bg-emerald-500/30 transition-all duration-200"
                      >
                        <CheckCircle className="h-4 w-4" />
                        <span>Mark Paid</span>
                      </button>
                    ) : (
                      <div className="flex items-center space-x-2 px-4 py-2 bg-emerald-500/20 border border-emerald-500/20 text-emerald-400 rounded-lg">
                        <CheckCircle className="h-4 w-4" />
                        <span>Paid</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

export default BillReminders;