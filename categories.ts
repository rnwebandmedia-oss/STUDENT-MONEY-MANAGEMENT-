import { Category } from '../types';

export const DEFAULT_CATEGORIES: Category[] = [
  // Food & Beverage
  {
    id: 'food',
    name: 'Food',
    emoji: '🍕',
    icon: 'Utensils',
    color: 'bg-orange-500 text-white dark:bg-orange-600',
    isCustom: false,
  },
  {
    id: 'canteen',
    name: 'Canteen',
    emoji: '🍱',
    icon: 'Store',
    color: 'bg-amber-500 text-white dark:bg-amber-600',
    isCustom: false,
  },
  {
    id: 'tea-coffee',
    name: 'Tea/Coffee',
    emoji: '☕',
    icon: 'Coffee',
    color: 'bg-amber-700 text-white dark:bg-amber-800',
    isCustom: false,
  },
  {
    id: 'snacks',
    name: 'Snacks',
    emoji: '🍿',
    icon: 'Croissant',
    color: 'bg-yellow-500 text-black dark:bg-yellow-600 dark:text-white',
    isCustom: false,
  },
  // Travel
  {
    id: 'travel',
    name: 'Travel',
    emoji: '✈️',
    icon: 'Plane',
    color: 'bg-blue-500 text-white dark:bg-blue-600',
    isCustom: false,
  },
  {
    id: 'auto',
    name: 'Auto',
    emoji: '🛺',
    icon: 'Car',
    color: 'bg-green-500 text-white dark:bg-green-600',
    isCustom: false,
  },
  {
    id: 'bus',
    name: 'Bus',
    emoji: '🚌',
    icon: 'Bus',
    color: 'bg-cyan-500 text-white dark:bg-cyan-600',
    isCustom: false,
  },
  {
    id: 'fuel',
    name: 'Fuel',
    emoji: '⛽',
    icon: 'Fuel',
    color: 'bg-red-500 text-white dark:bg-red-600',
    isCustom: false,
  },
  // Utilities & Shopping
  {
    id: 'stationery',
    name: 'Stationery',
    emoji: '✏️',
    icon: 'PenTool',
    color: 'bg-rose-400 text-white dark:bg-rose-600',
    isCustom: false,
  },
  {
    id: 'shopping',
    name: 'Shopping',
    emoji: '🛍️',
    icon: 'ShoppingBag',
    color: 'bg-purple-500 text-white dark:bg-purple-600',
    isCustom: false,
  },
  {
    id: 'entertainment',
    name: 'Entertainment',
    emoji: '🎬',
    icon: 'Film',
    color: 'bg-indigo-500 text-white dark:bg-indigo-600',
    isCustom: false,
  },
  {
    id: 'recharge',
    name: 'Mobile Recharge',
    emoji: '📱',
    icon: 'Smartphone',
    color: 'bg-sky-500 text-white dark:bg-sky-600',
    isCustom: false,
  },
  {
    id: 'medicines',
    name: 'Medicines',
    emoji: '💊',
    icon: 'Pills',
    color: 'bg-emerald-500 text-white dark:bg-emerald-600',
    isCustom: false,
  },
  {
    id: 'laundry',
    name: 'Laundry',
    emoji: '🧺',
    icon: 'Wind',
    color: 'bg-teal-500 text-white dark:bg-teal-600',
    isCustom: false,
  },
  {
    id: 'miscellaneous',
    name: 'Miscellaneous',
    emoji: '🌀',
    icon: 'Layers',
    color: 'bg-slate-500 text-white dark:bg-slate-600',
    isCustom: false,
  },
];

export const MAJOR_EXPENSE_PRESETS = [
  { id: 'college_fees', name: 'College Fees', emoji: '🏛️', icon: 'GraduationCap', color: 'bg-violet-600 text-white' },
  { id: 'hostel_fees', name: 'Hostel Fees', emoji: '🏢', icon: 'Home', color: 'bg-emerald-600 text-white' },
  { id: 'laptop', name: 'Laptop', emoji: '💻', icon: 'Laptop', color: 'bg-blue-600 text-white' },
  { id: 'phone', name: 'Mobile Phone', emoji: '📱', icon: 'Smartphone', color: 'bg-purple-600 text-white' },
  { id: 'books', name: 'Semester Books', emoji: '📚', icon: 'BookOpen', color: 'bg-amber-600 text-white' },
  { id: 'coaching', name: 'Coaching/Tuition', emoji: '🏫', icon: 'Presentation', color: 'bg-pink-600 text-white' },
  { id: 'courses', name: 'Course Purchases', emoji: '🎓', icon: 'MonitorPlay', color: 'bg-teal-600 text-white' },
  { id: 'exams', name: 'Exam Fees', emoji: '📝', icon: 'FileText', color: 'bg-red-600 text-white' },
];

export const INCOME_PRESETS = [
  { id: 'pocket_money', name: 'Pocket Money', emoji: '🧧', icon: 'Gift', color: 'bg-lime-500 text-black dark:text-white' },
  { id: 'parents', name: 'Parents', emoji: '👨‍👩‍👦', icon: 'Heart', color: 'bg-rose-500 text-white' },
  { id: 'scholarship', name: 'Scholarship', emoji: '📜', icon: 'Award', color: 'bg-indigo-500 text-white' },
  { id: 'salary', name: 'Salary', emoji: '💼', icon: 'Briefcase', color: 'bg-green-600 text-white' },
  { id: 'internship', name: 'Internship', emoji: '🎯', icon: 'TrendingUp', color: 'bg-cyan-600 text-white' },
  { id: 'freelancing', name: 'Freelancing', emoji: '💻', icon: 'Terminal', color: 'bg-sky-600 text-white' },
  { id: 'cashback', name: 'Cashback', emoji: '🪙', icon: 'Coins', color: 'bg-yellow-500 text-black' },
];

export const DEFAULT_WALLETS = [
  { id: 'cash', name: 'Cash', type: 'cash' as const, balance: 2000 },
  { id: 'upi', name: 'UPI (GPay/PhonePe)', type: 'upi' as const, balance: 5000 },
  { id: 'bank', name: 'Bank Account', type: 'bank' as const, balance: 15000 },
  { id: 'credit', name: 'Credit Card', type: 'credit' as const, balance: 0 },
];
