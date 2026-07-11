/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  merchant: string;
  description: string;
  date: string; // ISO string YYYY-MM-DD
  time: string; // HH:MM
  paymentMethod: 'UPI' | 'Cash' | 'Credit Card' | 'Debit Card';
  paymentApp?: 'Google Pay' | 'PhonePe' | 'Paytm' | 'BHIM' | 'Amazon Pay' | 'Other';
  status: 'Pending' | 'Success';
}

export type IncomeType = 'Salary' | 'Business' | 'Freelance' | 'Student Allowance';
export type SavingsGoalLevel = 'Low' | 'Balanced' | 'Aggressive';
export type BudgetMode = 'Saver' | 'Balanced' | 'Growth';

export interface FixedExpenses {
  rent: number;
  bills: number;
  emi: number;
  subscriptions: number;
}

export interface BudgetConfig {
  monthlyIncome: number;
  incomeType: IncomeType;
  savingsGoal: SavingsGoalLevel;
  budgetMode: BudgetMode;
  fixedExpenses: FixedExpenses;
}

export interface BorrowLendItem {
  id: string;
  personName: string;
  amount: number;
  type: 'Borrowed' | 'Lent';
  dueDate: string; // YYYY-MM-DD
  status: 'Pending' | 'Settled';
  notes: string;
  payments: { date: string; amount: number }[];
}

export interface SubscriptionItem {
  id: string;
  name: string;
  cost: number;
  category: string;
  billingCycle: 'Monthly' | 'Yearly';
  nextBillingDate: string; // YYYY-MM-DD
  status: 'Active' | 'Paused';
}

export interface SavingGoalItem {
  id: string;
  name: string;
  targetAmount: number;
  savedAmount: number;
  targetDate: string; // YYYY-MM-DD
  color: string;
}

export interface AIInsight {
  id: string;
  title: string;
  description: string;
  category: 'warning' | 'tip' | 'success' | 'alert';
  date: string;
}
