import React, { useState } from 'react';
import { Download, FileText, Table, Image, Calendar, Filter } from 'lucide-react';
import { Transaction, Budget, FinancialGoal } from '../../types';
import { format, startOfMonth, endOfMonth, subMonths } from 'date-fns';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

interface ReportsExportProps {
  transactions: Transaction[];
  budgets: Budget[];
  goals: FinancialGoal[];
}

const ReportsExport: React.FC<ReportsExportProps> = ({ transactions, budgets, goals }) => {
  const [reportType, setReportType] = useState<'monthly' | 'quarterly' | 'yearly'>('monthly');
  const [selectedMonth, setSelectedMonth] = useState(new Date());
  const [isGenerating, setIsGenerating] = useState(false);

  const getFilteredTransactions = () => {
    let startDate: Date;
    let endDate: Date;

    switch (reportType) {
      case 'monthly':
        startDate = startOfMonth(selectedMonth);
        endDate = endOfMonth(selectedMonth);
        break;
      case 'quarterly':
        const quarterStart = new Date(selectedMonth.getFullYear(), Math.floor(selectedMonth.getMonth() / 3) * 3, 1);
        startDate = quarterStart;
        endDate = new Date(quarterStart.getFullYear(), quarterStart.getMonth() + 3, 0);
        break;
      case 'yearly':
        startDate = new Date(selectedMonth.getFullYear(), 0, 1);
        endDate = new Date(selectedMonth.getFullYear(), 11, 31);
        break;
    }

    return transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate >= startDate && transactionDate <= endDate;
    });
  };

  const generateCSV = () => {
    const filteredTransactions = getFilteredTransactions();
    
    const headers = ['Date', 'Type', 'Amount', 'Category', 'Description'];
    const csvContent = [
      headers.join(','),
      ...filteredTransactions.map(t => [
        t.date,
        t.type,
        t.amount,
        t.category,
        `"${t.description.replace(/"/g, '""')}"`
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `financial-report-${format(selectedMonth, 'yyyy-MM')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const generateJSON = () => {
    const filteredTransactions = getFilteredTransactions();
    
    const reportData = {
      reportType,
      period: format(selectedMonth, 'yyyy-MM'),
      generatedAt: new Date().toISOString(),
      summary: {
        totalIncome: filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0),
        totalExpenses: filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0),
        transactionCount: filteredTransactions.length,
      },
      transactions: filteredTransactions,
      budgets,
      goals,
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `financial-data-${format(selectedMonth, 'yyyy-MM')}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const generatePDF = async () => {
    setIsGenerating(true);
    
    try {
      const filteredTransactions = getFilteredTransactions();
      const totalIncome = filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
      const totalExpenses = filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
      
      // Create a temporary div for the report content
      const reportElement = document.createElement('div');
      reportElement.style.padding = '40px';
      reportElement.style.backgroundColor = 'white';
      reportElement.style.color = 'black';
      reportElement.style.fontFamily = 'Arial, sans-serif';
      
      reportElement.innerHTML = `
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #1e40af; margin-bottom: 10px;">SmartBudget AI Financial Report</h1>
          <h2 style="color: #666; margin: 0;">${reportType.charAt(0).toUpperCase() + reportType.slice(1)} Report - ${format(selectedMonth, 'MMMM yyyy')}</h2>
        </div>
        
        <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 20px; margin-bottom: 30px;">
          <div style="text-align: center; padding: 20px; background: #f0f9ff; border-radius: 8px;">
            <h3 style="color: #059669; margin: 0 0 10px 0;">Total Income</h3>
            <p style="font-size: 24px; font-weight: bold; margin: 0; color: #059669;">$${totalIncome.toLocaleString()}</p>
          </div>
          <div style="text-align: center; padding: 20px; background: #fef2f2; border-radius: 8px;">
            <h3 style="color: #dc2626; margin: 0 0 10px 0;">Total Expenses</h3>
            <p style="font-size: 24px; font-weight: bold; margin: 0; color: #dc2626;">$${totalExpenses.toLocaleString()}</p>
          </div>
          <div style="text-align: center; padding: 20px; background: #f0f9ff; border-radius: 8px;">
            <h3 style="color: #2563eb; margin: 0 0 10px 0;">Net Savings</h3>
            <p style="font-size: 24px; font-weight: bold; margin: 0; color: ${totalIncome - totalExpenses >= 0 ? '#059669' : '#dc2626'};">$${(totalIncome - totalExpenses).toLocaleString()}</p>
          </div>
        </div>
        
        <h3 style="color: #1e40af; margin-bottom: 15px;">Recent Transactions</h3>
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 30px;">
          <thead>
            <tr style="background: #f8fafc;">
              <th style="padding: 12px; text-align: left; border: 1px solid #e2e8f0;">Date</th>
              <th style="padding: 12px; text-align: left; border: 1px solid #e2e8f0;">Description</th>
              <th style="padding: 12px; text-align: left; border: 1px solid #e2e8f0;">Category</th>
              <th style="padding: 12px; text-align: right; border: 1px solid #e2e8f0;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${filteredTransactions.slice(0, 20).map(t => `
              <tr>
                <td style="padding: 8px; border: 1px solid #e2e8f0;">${format(new Date(t.date), 'MMM dd, yyyy')}</td>
                <td style="padding: 8px; border: 1px solid #e2e8f0;">${t.description}</td>
                <td style="padding: 8px; border: 1px solid #e2e8f0;">${t.category}</td>
                <td style="padding: 8px; border: 1px solid #e2e8f0; text-align: right; color: ${t.type === 'income' ? '#059669' : '#dc2626'};">
                  ${t.type === 'income' ? '+' : '-'}$${t.amount.toLocaleString()}
                </td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div style="text-align: center; margin-top: 40px; color: #666; font-size: 12px;">
          Generated on ${format(new Date(), 'PPP')} by SmartBudget AI
        </div>
      `;
      
      document.body.appendChild(reportElement);
      
      const canvas = await html2canvas(reportElement, {
        backgroundColor: 'white',
        scale: 2,
      });
      
      document.body.removeChild(reportElement);
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgData = canvas.toDataURL('image/png');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      
      let position = 0;
      
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;
      
      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }
      
      pdf.save(`financial-report-${format(selectedMonth, 'yyyy-MM')}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const filteredTransactions = getFilteredTransactions();
  const totalIncome = filteredTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpenses = filteredTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <FileText className="h-6 w-6 text-blue-400" />
        <h2 className="text-2xl font-bold text-white">Reports & Export</h2>
      </div>

      {/* Report Configuration */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-lg font-semibold text-white mb-4">Report Configuration</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Report Period</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value as any)}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            >
              <option value="monthly" className="bg-gray-800">Monthly</option>
              <option value="quarterly" className="bg-gray-800">Quarterly</option>
              <option value="yearly" className="bg-gray-800">Yearly</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Select {reportType === 'yearly' ? 'Year' : 'Month'}</label>
            <input
              type={reportType === 'yearly' ? 'number' : 'month'}
              value={reportType === 'yearly' ? selectedMonth.getFullYear() : format(selectedMonth, 'yyyy-MM')}
              onChange={(e) => {
                if (reportType === 'yearly') {
                  setSelectedMonth(new Date(parseInt(e.target.value), 0, 1));
                } else {
                  setSelectedMonth(new Date(e.target.value + '-01'));
                }
              }}
              className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* Report Summary */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-4">
            <h4 className="text-emerald-400 font-medium mb-1">Total Income</h4>
            <p className="text-2xl font-bold text-white">${totalIncome.toLocaleString()}</p>
          </div>
          <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
            <h4 className="text-red-400 font-medium mb-1">Total Expenses</h4>
            <p className="text-2xl font-bold text-white">${totalExpenses.toLocaleString()}</p>
          </div>
          <div className="bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
            <h4 className="text-blue-400 font-medium mb-1">Net Savings</h4>
            <p className={`text-2xl font-bold ${totalIncome - totalExpenses >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              ${(totalIncome - totalExpenses).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Export Options */}
        <div className="space-y-4">
          <h4 className="text-white font-medium">Export Options</h4>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={generateCSV}
              className="flex items-center justify-center space-x-2 p-4 bg-green-500/20 border border-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-all duration-200"
            >
              <Table className="h-5 w-5" />
              <span>Export CSV</span>
            </button>
            
            <button
              onClick={generateJSON}
              className="flex items-center justify-center space-x-2 p-4 bg-blue-500/20 border border-blue-500/20 text-blue-400 rounded-lg hover:bg-blue-500/30 transition-all duration-200"
            >
              <FileText className="h-5 w-5" />
              <span>Export JSON</span>
            </button>
            
            <button
              onClick={generatePDF}
              disabled={isGenerating}
              className="flex items-center justify-center space-x-2 p-4 bg-red-500/20 border border-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-all duration-200 disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-red-400"></div>
                  <span>Generating...</span>
                </>
              ) : (
                <>
                  <Download className="h-5 w-5" />
                  <span>Export PDF</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Transaction Preview */}
      <div className="bg-white/10 backdrop-blur-md rounded-xl p-6 border border-white/20">
        <h3 className="text-lg font-semibold text-white mb-4">
          Preview ({filteredTransactions.length} transactions)
        </h3>
        
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {filteredTransactions.slice(0, 10).map(transaction => (
            <div
              key={transaction.id}
              className="flex items-center justify-between p-3 bg-white/5 rounded-lg"
            >
              <div>
                <p className="text-white font-medium">{transaction.description}</p>
                <p className="text-gray-400 text-sm">{transaction.category} • {format(new Date(transaction.date), 'MMM dd')}</p>
              </div>
              <p className={`font-semibold ${
                transaction.type === 'income' ? 'text-emerald-400' : 'text-red-400'
              }`}>
                {transaction.type === 'income' ? '+' : '-'}${transaction.amount.toLocaleString()}
              </p>
            </div>
          ))}
          
          {filteredTransactions.length > 10 && (
            <div className="text-center py-3 text-gray-400">
              ... and {filteredTransactions.length - 10} more transactions
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportsExport;