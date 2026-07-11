import { Transaction, BudgetConfig, BorrowLendItem, SubscriptionItem, SavingGoalItem, AIInsight } from '../types';

const STORAGE_KEYS = {
  TRANSACTIONS: 'trackify_transactions',
  BUDGET: 'trackify_budget',
  BORROW_LEND: 'trackify_borrow_lend',
  SUBSCRIPTIONS: 'trackify_subscriptions',
  SAVING_GOALS: 'trackify_saving_goals',
  CHAT_MESSAGES: 'trackify_chat_messages',
  IS_DARK: 'trackify_is_dark',
  PIN: 'trackify_pin',
  IS_LOCKED: 'trackify_is_locked'
};

const DEFAULT_TRANSACTIONS: Transaction[] = [
  {
    id: 'tx-1',
    amount: 250,
    category: 'Food & Drinks',
    merchant: 'Starbucks',
    description: 'Caramel Macchiato',
    date: '2026-07-11',
    time: '09:15',
    paymentMethod: 'UPI',
    paymentApp: 'Google Pay',
    status: 'Success'
  },
  {
    id: 'tx-2',
    amount: 350,
    category: 'Travel',
    merchant: 'Uber Ride',
    description: 'Commute to office',
    date: '2026-07-10',
    time: '18:40',
    paymentMethod: 'UPI',
    paymentApp: 'PhonePe',
    status: 'Success'
  },
  {
    id: 'tx-3',
    amount: 2499,
    category: 'Shopping',
    merchant: 'Amazon',
    description: 'Ergonomic mouse',
    date: '2026-07-09',
    time: '14:20',
    paymentMethod: 'Credit Card',
    status: 'Success'
  },
  {
    id: 'tx-4',
    amount: 499,
    category: 'Subscription',
    merchant: 'Netflix',
    description: 'Premium Monthly Plan',
    date: '2026-07-08',
    time: '00:05',
    paymentMethod: 'Credit Card',
    status: 'Success'
  },
  {
    id: 'tx-5',
    amount: 1200,
    category: 'Bills',
    merchant: 'Airtel Broadband',
    description: 'Monthly Fiber Bill',
    date: '2026-07-05',
    time: '11:00',
    paymentMethod: 'UPI',
    paymentApp: 'Paytm',
    status: 'Success'
  },
  {
    id: 'tx-6',
    amount: 15000,
    category: 'Rent',
    merchant: 'Grand Residence Ltd',
    description: 'Apartment rent',
    date: '2026-07-01',
    time: '10:00',
    paymentMethod: 'Debit Card',
    status: 'Success'
  },
  {
    id: 'tx-7',
    amount: 850,
    category: 'Health',
    merchant: 'Apollo Pharmacy',
    description: 'Multivitamins & medicines',
    date: '2026-07-07',
    time: '19:30',
    paymentMethod: 'UPI',
    paymentApp: 'BHIM',
    status: 'Success'
  },
  {
    id: 'tx-8',
    amount: 2000,
    category: 'Investment',
    merchant: 'Zerodha Mutual Fund',
    description: 'Nifty 50 SIP',
    date: '2026-07-02',
    time: '08:30',
    paymentMethod: 'UPI',
    paymentApp: 'Google Pay',
    status: 'Success'
  },
  {
    id: 'tx-9',
    amount: 9500,
    category: 'Shopping',
    merchant: 'Zara India',
    description: 'Suits & Apparel',
    date: '2026-07-06',
    time: '16:15',
    paymentMethod: 'Credit Card',
    status: 'Success'
  },
  {
    id: 'tx-10',
    amount: 600,
    category: 'Food & Drinks',
    merchant: 'Swiggy',
    description: 'Dinner delivery',
    date: '2026-07-11',
    time: '21:10',
    paymentMethod: 'UPI',
    paymentApp: 'Google Pay',
    status: 'Success'
  }
];

const DEFAULT_BUDGET: BudgetConfig = {
  monthlyIncome: 70000,
  incomeType: 'Salary',
  savingsGoal: 'Balanced',
  budgetMode: 'Balanced',
  fixedExpenses: {
    rent: 15000,
    bills: 4000,
    emi: 5000,
    subscriptions: 1500
  }
};

const DEFAULT_BORROW_LEND: BorrowLendItem[] = [
  {
    id: 'bl-1',
    personName: 'Rahul',
    amount: 5000,
    type: 'Borrowed',
    dueDate: '2026-07-20',
    status: 'Pending',
    notes: 'For concert tickets, paying back after salary',
    payments: []
  },
  {
    id: 'bl-2',
    personName: 'Amit',
    amount: 3000,
    type: 'Lent',
    dueDate: '2026-07-25',
    status: 'Pending',
    notes: 'Lent for buying study course material',
    payments: [{ date: '2026-07-05', amount: 1000 }]
  }
];

const DEFAULT_SUBSCRIPTIONS: SubscriptionItem[] = [
  {
    id: 'sub-1',
    name: 'Netflix',
    cost: 499,
    category: 'Entertainment',
    billingCycle: 'Monthly',
    nextBillingDate: '2026-08-08',
    status: 'Active'
  },
  {
    id: 'sub-2',
    name: 'Spotify Premium',
    cost: 119,
    category: 'Entertainment',
    billingCycle: 'Monthly',
    nextBillingDate: '2026-08-14',
    status: 'Active'
  },
  {
    id: 'sub-3',
    name: 'iCloud 200GB',
    cost: 75,
    category: 'Bills',
    billingCycle: 'Monthly',
    nextBillingDate: '2026-08-02',
    status: 'Active'
  },
  {
    id: 'sub-4',
    name: 'Anytime Fitness Gym',
    cost: 1500,
    category: 'Health',
    billingCycle: 'Monthly',
    nextBillingDate: '2026-08-01',
    status: 'Active'
  }
];

const DEFAULT_SAVING_GOALS: SavingGoalItem[] = [
  {
    id: 'goal-1',
    name: 'MacBook Pro 16"',
    targetAmount: 150000,
    savedAmount: 60000,
    targetDate: '2026-12-15',
    color: '#6366f1' // Indigo
  },
  {
    id: 'goal-2',
    name: 'Goa Surf Trip',
    targetAmount: 30000,
    savedAmount: 12000,
    targetDate: '2026-09-01',
    color: '#06b6d4' // Cyan
  },
  {
    id: 'goal-3',
    name: 'Emergency Fund',
    targetAmount: 100000,
    savedAmount: 40000,
    targetDate: '2027-03-01',
    color: '#10b981' // Emerald
  }
];

const DEFAULT_CHAT_MESSAGES = [
  {
    id: 'msg-1',
    role: 'assistant',
    content: `👋 Hello! I am your **Trackify Intelligent Financial Assistant**. 
    
I analyze your daily transactions, adaptive budget configs, and savings targets to help make sure *"every rupee has a purpose before it disappears"*.

You can ask me questions like:
* "How can I increase my savings by ₹5,000?"
* "What is my Daily Safe Spend limit?"
* "Analyze my subscriptions and suggest cuts."
* "Predict my month-end expenses."`
  }
];

export const localDb = {
  getTransactions: (): Transaction[] => {
    const data = localStorage.getItem(STORAGE_KEYS.TRANSACTIONS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(DEFAULT_TRANSACTIONS));
      return DEFAULT_TRANSACTIONS;
    }
    return JSON.parse(data);
  },
  saveTransactions: (txs: Transaction[]) => {
    localStorage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(txs));
  },
  getBudget: (): BudgetConfig => {
    const data = localStorage.getItem(STORAGE_KEYS.BUDGET);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.BUDGET, JSON.stringify(DEFAULT_BUDGET));
      return DEFAULT_BUDGET;
    }
    return JSON.parse(data);
  },
  saveBudget: (budget: BudgetConfig) => {
    localStorage.setItem(STORAGE_KEYS.BUDGET, JSON.stringify(budget));
  },
  getBorrowLend: (): BorrowLendItem[] => {
    const data = localStorage.getItem(STORAGE_KEYS.BORROW_LEND);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.BORROW_LEND, JSON.stringify(DEFAULT_BORROW_LEND));
      return DEFAULT_BORROW_LEND;
    }
    return JSON.parse(data);
  },
  saveBorrowLend: (items: BorrowLendItem[]) => {
    localStorage.setItem(STORAGE_KEYS.BORROW_LEND, JSON.stringify(items));
  },
  getSubscriptions: (): SubscriptionItem[] => {
    const data = localStorage.getItem(STORAGE_KEYS.SUBSCRIPTIONS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.SUBSCRIPTIONS, JSON.stringify(DEFAULT_SUBSCRIPTIONS));
      return DEFAULT_SUBSCRIPTIONS;
    }
    return JSON.parse(data);
  },
  saveSubscriptions: (items: SubscriptionItem[]) => {
    localStorage.setItem(STORAGE_KEYS.SUBSCRIPTIONS, JSON.stringify(items));
  },
  getSavingGoals: (): SavingGoalItem[] => {
    const data = localStorage.getItem(STORAGE_KEYS.SAVING_GOALS);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.SAVING_GOALS, JSON.stringify(DEFAULT_SAVING_GOALS));
      return DEFAULT_SAVING_GOALS;
    }
    return JSON.parse(data);
  },
  saveSavingGoals: (items: SavingGoalItem[]) => {
    localStorage.setItem(STORAGE_KEYS.SAVING_GOALS, JSON.stringify(items));
  },
  getChatMessages: () => {
    const data = localStorage.getItem(STORAGE_KEYS.CHAT_MESSAGES);
    if (!data) {
      localStorage.setItem(STORAGE_KEYS.CHAT_MESSAGES, JSON.stringify(DEFAULT_CHAT_MESSAGES));
      return DEFAULT_CHAT_MESSAGES;
    }
    return JSON.parse(data);
  },
  saveChatMessages: (messages: any[]) => {
    localStorage.setItem(STORAGE_KEYS.CHAT_MESSAGES, JSON.stringify(messages));
  },
  getTheme: (): boolean => {
    const data = localStorage.getItem(STORAGE_KEYS.IS_DARK);
    return data ? JSON.parse(data) : true; // Default to dark mode as requested
  },
  saveTheme: (isDark: boolean) => {
    localStorage.setItem(STORAGE_KEYS.IS_DARK, JSON.stringify(isDark));
  },
  getPin: (): string => {
    const data = localStorage.getItem(STORAGE_KEYS.PIN);
    return data || '1234'; // Default PIN
  },
  savePin: (pin: string) => {
    localStorage.setItem(STORAGE_KEYS.PIN, pin);
  },
  getLockedState: (): boolean => {
    const data = localStorage.getItem(STORAGE_KEYS.IS_LOCKED);
    return data ? JSON.parse(data) : true; // Default to locked on startup
  },
  saveLockedState: (isLocked: boolean) => {
    localStorage.setItem(STORAGE_KEYS.IS_LOCKED, JSON.stringify(isLocked));
  }
};
