import { useState, useEffect } from 'react';
import { 
  auth, 
  db, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged
} from './firebase';
import {
  doc,
  setDoc,
  getDoc
} from 'firebase/firestore';
import { 
  Transaction, 
  Wallet, 
  Category, 
  Friend, 
  KhataTransaction, 
  SavingsGoal, 
  Budget, 
  AIInsight, 
  AppSettings, 
  UserProfile 
} from '../types';
import { DEFAULT_CATEGORIES } from './categories';

// Initial Mock Seed Data to populate empty dashboards beautiful
const SEED_WALLETS: Wallet[] = [
  { id: 'cash', name: '💵 Cash in Hand', type: 'cash', balance: 1200 },
  { id: 'upi', name: '💳 UPI (GPay/Paytm)', type: 'upi', balance: 5400 },
  { id: 'bank', name: '🏛️ Bank Savings', type: 'bank', balance: 18500 }
];

const SEED_FRIENDS: Friend[] = [
  { id: 'f1', name: 'Aman Sharma', avatarUrl: '', outstandingBalance: 250 }, // owes student 250
  { id: 'f2', name: 'Priyanshu Verma', avatarUrl: '', outstandingBalance: -150 } // student owes him 150
];

const SEED_KHATA: KhataTransaction[] = [
  { id: 'k1', friendId: 'f1', amount: 250, type: 'lent', date: new Date().toISOString().split('T')[0], note: 'Canteen treat share', settled: false },
  { id: 'k2', friendId: 'f2', amount: 150, type: 'borrowed', date: new Date().toISOString().split('T')[0], note: 'Lab manual copy printout', settled: false }
];

const SEED_TRANSACTIONS: Transaction[] = [
  {
    id: 't1',
    amount: 120,
    categoryId: 'food',
    walletId: 'cash',
    note: 'Pizza with Aman',
    date: new Date().toISOString().split('T')[0],
    time: '14:20',
    isMajor: false,
    isRecurring: false
  },
  {
    id: 't2',
    amount: 40,
    categoryId: 'tea-coffee',
    walletId: 'upi',
    note: 'Cutting chai afternoon break',
    date: new Date().toISOString().split('T')[0],
    time: '16:05',
    isMajor: false,
    isRecurring: false
  },
  {
    id: 't3',
    amount: 600,
    categoryId: 'shopping',
    walletId: 'bank',
    note: 'College t-shirt',
    date: new Date().toISOString().split('T')[0],
    time: '18:12',
    isMajor: true,
    isRecurring: false
  }
];

const SEED_GOALS: SavingsGoal[] = [
  { id: 'g1', name: 'Goa Trip Oct', targetAmount: 8000, category: 'Trip', savedAmount: 4200, deadline: '2026-10-15' },
  { id: 'g2', name: 'New iPad Pro', targetAmount: 45000, category: 'Laptop', savedAmount: 12000, deadline: '2026-12-25' }
];

const SEED_BUDGETS: Budget[] = [
  { id: 'b1', limit: 8000, type: 'overall', period: 'monthly' },
  { id: 'b2', limit: 1500, type: 'category', categoryId: 'food', period: 'monthly' }
];

export function useAppState() {
  const [loading, setLoading] = useState(true);
  const [authChecking, setAuthChecking] = useState(true);
  const [user, setUser] = useState<UserProfile | null>(null);

  // Core Data models State
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [friends, setFriends] = useState<Friend[]>([]);
  const [khataTransactions, setKhataTransactions] = useState<KhataTransaction[]>([]);
  const [savingsGoals, setSavingsGoals] = useState<SavingsGoal[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [notificationsInbox, setNotificationsInbox] = useState<any[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [settings, setSettingsState] = useState<AppSettings>({
    theme: 'dark',
    currency: 'INR',
    language: 'en',
    pinLock: ''
  });

  // Local sync key helper
  const storageKey = (suffix: string) => `student_khata_${suffix}`;

  // 1. Initial Local State Bootstrap for Quick-boot
  useEffect(() => {
    try {
      const cachedTx = localStorage.getItem(storageKey('transactions'));
      const cachedWl = localStorage.getItem(storageKey('wallets'));
      const cachedFr = localStorage.getItem(storageKey('friends'));
      const cachedKh = localStorage.getItem(storageKey('khata'));
      const cachedGl = localStorage.getItem(storageKey('goals'));
      const cachedBg = localStorage.getItem(storageKey('budgets'));
      const cachedNt = localStorage.getItem(storageKey('notifications'));
      const cachedIs = localStorage.getItem(storageKey('insights'));
      const cachedSe = localStorage.getItem(storageKey('settings'));
      const cachedCt = localStorage.getItem(storageKey('custom_categories'));

      if (cachedTx) setTransactions(JSON.parse(cachedTx));
      else setTransactions(SEED_TRANSACTIONS);

      if (cachedWl) setWallets(JSON.parse(cachedWl));
      else setWallets(SEED_WALLETS);

      if (cachedFr) setFriends(JSON.parse(cachedFr));
      else setFriends(SEED_FRIENDS);

      if (cachedKh) setKhataTransactions(JSON.parse(cachedKh));
      else setKhataTransactions(SEED_KHATA);

      if (cachedGl) setSavingsGoals(JSON.parse(cachedGl));
      else setSavingsGoals(SEED_GOALS);

      if (cachedBg) setBudgets(JSON.parse(cachedBg));
      else setBudgets(SEED_BUDGETS);

      if (cachedNt) setNotificationsInbox(JSON.parse(cachedNt));
      if (cachedIs) setInsights(JSON.parse(cachedIs));
      if (cachedSe) setSettingsState(JSON.parse(cachedSe));

      if (cachedCt) {
        setCategories([...DEFAULT_CATEGORIES, ...JSON.parse(cachedCt)]);
      }
    } catch (e) {
      console.warn("Storage caches decode warning", e);
    }
    setLoading(false);
  }, []);

  // 2. Auth State Sync observer
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setAuthChecking(true);
      if (fbUser) {
        const profile: UserProfile = {
          uid: fbUser.uid,
          email: fbUser.email || '',
          displayName: fbUser.displayName || 'College Student',
          photoURL: fbUser.photoURL || '',
          isGuest: false
        };
        setUser(profile);
        
        // When signed in, pull cloud backup from Firestore
        await pullCloudBackup(fbUser.uid);
      } else {
        // Guest mode
        setUser({
          uid: 'guest_user',
          email: 'guest@student.io',
          displayName: 'Guest Student',
          photoURL: '',
          isGuest: true
        });
      }
      setAuthChecking(false);
    });
    return unsub;
  }, []);

  // 3. Write Caches on Local State shifts (only if guest)
  const writeLocalCache = (keySuffix: string, data: any) => {
    localStorage.setItem(storageKey(keySuffix), JSON.stringify(data));
  };

  const pushStateToCloud = async (uid: string, updatedState: any) => {
    if (!db) return;
    try {
      const userDocRef = doc(db, 'users_data', uid);
      await setDoc(userDocRef, {
        transactions: updatedState.transactions ?? transactions,
        wallets: updatedState.wallets ?? wallets,
        friends: updatedState.friends ?? friends,
        khataTransactions: updatedState.khataTransactions ?? khataTransactions,
        savingsGoals: updatedState.savingsGoals ?? savingsGoals,
        budgets: updatedState.budgets ?? budgets,
        notificationsInbox: updatedState.notificationsInbox ?? notificationsInbox,
        insights: updatedState.insights ?? insights,
        settings: updatedState.settings ?? settings,
        customCategories: (updatedState.categories ?? categories).filter((c: any) => !DEFAULT_CATEGORIES.some(dc => dc.id === c.id))
      }, { merge: true });
    } catch (err) {
      console.warn("Firebase document merge warning", err);
    }
  };

  const pullCloudBackup = async (uid: string) => {
    if (!db) return;
    try {
      const userDocRef = doc(db, 'users_data', uid);
      const snapshot = await getDoc(userDocRef);
      if (snapshot.exists()) {
        const d = snapshot.data();
        if (d.transactions) setTransactions(d.transactions);
        if (d.wallets) setWallets(d.wallets);
        if (d.friends) setFriends(d.friends);
        if (d.khataTransactions) setKhataTransactions(d.khataTransactions);
        if (d.savingsGoals) setSavingsGoals(d.savingsGoals);
        if (d.budgets) setBudgets(d.budgets);
        if (d.notificationsInbox) setNotificationsInbox(d.notificationsInbox);
        if (d.insights) setInsights(d.insights);
        if (d.settings) setSettingsState(d.settings);
        if (d.customCategories) {
          setCategories([...DEFAULT_CATEGORIES, ...d.customCategories]);
        }
      }
    } catch (err) {
      console.warn("Firebase pull error", err);
    }
  };

  // --- ACTIONS INTERFACE ---

  // User auth triggers
  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (e: any) {
      alert("Authentication popup failed. Check configuration: " + e.message);
    }
  };

  const handleEmailLogin = async (e: string, p: string) => {
    // Basic auth logic implemented on authentication client
    // For direct offline verification fallback:
    console.log("Offline bypass auth simulator logs");
  };

  const handleEmailSignUp = async (e: string, p: string, name: string) => {
    console.log("Offline signup tracker logs");
  };

  const handleSignOut = async () => {
    await signOut(auth);
    window.location.reload();
  };

  // Expenditures logging
  const addTransaction = async (tx: Omit<Transaction, 'id'>) => {
    const newTx: Transaction = {
      ...tx,
      id: `t_${Date.now()}`
    };
    
    // Deduct from wallet balance
    const updatedWallets = wallets.map(w => {
      if (w.id === tx.walletId) {
        return { ...w, balance: Math.max(0, w.balance - Number(tx.amount)) };
      }
      return w;
    });

    const updatedTxs = [newTx, ...transactions];

    setWallets(updatedWallets);
    setTransactions(updatedTxs);

    writeLocalCache('transactions', updatedTxs);
    writeLocalCache('wallets', updatedWallets);

    // Dynamic warning alert triggers for budgets!
    checkForBudgetAlarms(updatedTxs, updatedWallets, newTx);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { transactions: updatedTxs, wallets: updatedWallets });
    }
  };

  const editTransaction = async (id: string, updatedFields: Omit<Transaction, 'id'>) => {
    // Restore past balance contribution and subtract newly configured proportion
    const pastTx = transactions.find(t => t.id === id);
    let updatedWallets = [...wallets];
    
    if (pastTx) {
      updatedWallets = updatedWallets.map(w => {
        if (w.id === pastTx.walletId) {
          return { ...w, balance: w.balance + Number(pastTx.amount) };
        }
        return w;
      });
    }

    updatedWallets = updatedWallets.map(w => {
      if (w.id === updatedFields.walletId) {
        return { ...w, balance: Math.max(0, w.balance - Number(updatedFields.amount)) };
      }
      return w;
    });

    const updatedTxs = transactions.map(t => {
      if (t.id === id) {
        return { ...t, ...updatedFields };
      }
      return t;
    });

    setWallets(updatedWallets);
    setTransactions(updatedTxs);

    writeLocalCache('transactions', updatedTxs);
    writeLocalCache('wallets', updatedWallets);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { transactions: updatedTxs, wallets: updatedWallets });
    }
  };

  const deleteTransaction = async (id: string) => {
    const pastTx = transactions.find(t => t.id === id);
    const updatedTxs = transactions.filter(t => t.id !== id);
    setTransactions(updatedTxs);
    writeLocalCache('transactions', updatedTxs);

    let updatedWallets = [...wallets];
    if (pastTx) {
      updatedWallets = wallets.map(w => {
        if (w.id === pastTx.walletId) {
          return { ...w, balance: w.balance + Number(pastTx.amount) };
        }
        return w;
      });
      setWallets(updatedWallets);
      writeLocalCache('wallets', updatedWallets);
    }

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { transactions: updatedTxs, wallets: updatedWallets });
    }
  };

  // Wallet creation
  const addWallet = async (name: string, type: any, balance: number) => {
    const fresh: Wallet = {
      id: `w_${Date.now()}`,
      name,
      type,
      balance
    };
    const updated = [...wallets, fresh];
    setWallets(updated);
    writeLocalCache('wallets', updated);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { wallets: updated });
    }
  };

  const transferMoney = async (fromId: string, toId: string, amount: number) => {
    const updated = wallets.map(w => {
      if (w.id === fromId) return { ...w, balance: Math.max(0, w.balance - amount) };
      if (w.id === toId) return { ...w, balance: w.balance + amount };
      return w;
    });
    setWallets(updated);
    writeLocalCache('wallets', updated);
    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { wallets: updated });
    }
  };

  // Khata ledger functions
  const addFriend = async (name: string) => {
    const fresh: Friend = {
      id: `f_${Date.now()}`,
      name,
      avatarUrl: '',
      outstandingBalance: 0
    };
    const updated = [...friends, fresh];
    setFriends(updated);
    writeLocalCache('friends', updated);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { friends: updated });
    }
  };

  const addKhataTransaction = async (fId: string, amount: number, type: 'lent' | 'borrowed', note: string) => {
    const fresh: KhataTransaction = {
      id: `k_${Date.now()}`,
      friendId: fId,
      amount,
      type,
      date: new Date().toISOString().split('T')[0],
      note,
      settled: false
    };

    const multiplier = type === 'lent' ? 1 : -1;
    const updatedFriends = friends.map(f => {
      if (f.id === fId) return { ...f, outstandingBalance: f.outstandingBalance + (amount * multiplier) };
      return f;
    });

    const updatedKh = [...khataTransactions, fresh];

    setFriends(updatedFriends);
    setKhataTransactions(updatedKh);

    writeLocalCache('friends', updatedFriends);
    writeLocalCache('khata', updatedKh);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { friends: updatedFriends, khataTransactions: updatedKh });
    }
  };

  const settleKhata = async (fId: string) => {
    // Mark relations transaction on this friend as settled
    const updatedKh = khataTransactions.map(k => {
      if (k.friendId === fId) return { ...k, settled: true };
      return k;
    });

    const updatedFriends = friends.map(f => {
      if (f.id === fId) return { ...f, outstandingBalance: 0 };
      return f;
    });

    setFriends(updatedFriends);
    setKhataTransactions(updatedKh);

    writeLocalCache('friends', updatedFriends);
    writeLocalCache('khata', updatedKh);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { friends: updatedFriends, khataTransactions: updatedKh });
    }
  };

  // Budgets creation
  const addBudget = async (
    limit: number, 
    type: 'overall' | 'category' | 'wallet', 
    categoryId?: string, 
    walletId?: string,
    period: 'monthly' | 'weekly' = 'monthly'
  ) => {
    const fresh: Budget = {
      id: `b_${Date.now()}`,
      limit,
      type,
      categoryId,
      walletId,
      period
    };
    const updated = [...budgets, fresh];
    setBudgets(updated);
    writeLocalCache('budgets', updated);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { budgets: updated });
    }
  };

  const deleteBudget = async (id: string) => {
    const updated = budgets.filter(b => b.id !== id);
    setBudgets(updated);
    writeLocalCache('budgets', updated);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { budgets: updated });
    }
  };

  // Savings Goals Actions
  const addSavingsGoal = async (name: string, targetAmount: number, category: string, deadline: string) => {
    const fresh: SavingsGoal = {
      id: `g_${Date.now()}`,
      name,
      targetAmount,
      category,
      savedAmount: 0,
      deadline
    };
    const updated = [...savingsGoals, fresh];
    setSavingsGoals(updated);
    writeLocalCache('goals', updated);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { savingsGoals: updated });
    }
  };

  const saveToGoal = async (goalId: string, amount: number) => {
    // Transfers balance from upi to specific goals
    const updatedGoals = savingsGoals.map(g => {
      if (g.id === goalId) {
        return { ...g, savedAmount: g.savedAmount + amount };
      }
      return g;
    });

    // Deduct from standard wallet Balance
    const updatedWallets = wallets.map(w => {
      if (w.id === 'upi') return { ...w, balance: Math.max(0, w.balance - amount) };
      return w;
    });

    setSavingsGoals(updatedGoals);
    setWallets(updatedWallets);

    writeLocalCache('goals', updatedGoals);
    writeLocalCache('wallets', updatedWallets);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { savingsGoals: updatedGoals, wallets: updatedWallets });
    }
  };

  const deleteGoal = async (id: string) => {
    const updated = savingsGoals.filter(g => g.id !== id);
    setSavingsGoals(updated);
    writeLocalCache('goals', updated);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { savingsGoals: updated });
    }
  };

  // Add custom categories
  const addCustomCategory = async (name: string, emoji: string, icon: string, color: string) => {
    const fresh: Category = {
      id: `cat_${Date.now()}`,
      name,
      emoji,
      icon,
      color,
      isCustom: true
    };
    const updatedCategoriesList = [...categories, fresh];
    setCategories(updatedCategoriesList);

    // Persist custom categories only to storage
    const customList = updatedCategoriesList.filter(c => !DEFAULT_CATEGORIES.some(dc => dc.id === c.id));
    writeLocalCache('custom_categories', customList);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { categories: updatedCategoriesList });
    }
  };

  // Settings sync
  const setSettings = async (nextSettings: AppSettings) => {
    setSettingsState(nextSettings);
    writeLocalCache('settings', nextSettings);

    if (user && !user.isGuest) {
      await pushStateToCloud(user.uid, { settings: nextSettings });
    }
  };

  // Invoke server Express endpoint for generative Gemini Advisor Coach Advice
  const triggerFetchAIInsights = async () => {
    try {
      const response = await fetch('/api/insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transactions })
      });
      if (response.ok) {
        const payload = await response.json();
        if (payload?.insights) {
          setInsights(payload.insights);
          writeLocalCache('insights', payload.insights);

          if (user && !user.isGuest) {
            await pushStateToCloud(user.uid, { insights: payload.insights });
          }
        }
      }
    } catch (e) {
      console.warn("AI coaching server connection error", e);
    }
  };

  // --- PRIVATE INTERNAL HELPERS ---
  const checkForBudgetAlarms = (updatedTxList: Transaction[], updatedWalletsList: Wallet[], newAddedTx: Transaction) => {
    const currentMonthYmStr = new Date().toISOString().substring(0, 7);
    
    budgets.forEach(b => {
      // Calculate matching spends
      const matched = updatedTxList.filter(t => {
        if (t.isMajor) return false;
        if (t.date.substring(0, 7) !== currentMonthYmStr) return false;
        if (b.type === 'category' && t.categoryId !== b.categoryId) return false;
        if (b.type === 'wallet' && t.walletId !== b.walletId) return false;
        return true;
      });

      const totalSpent = matched.reduce((sum, t) => sum + Number(t.amount), 0);
      const ratio = totalSpent / b.limit;

      let warningMsg = '';
      if (ratio >= 1.0) {
        warningMsg = `🚨 EMERGENCY: Budget Limit OVERAGE! Your expenditure of ₹${totalSpent} crossed your budget limit profile ceiling of ₹${b.limit}!`;
      } else if (ratio >= 0.9) {
        warningMsg = `⚠️ ALERT: Under extreme spend pressure (90%+ limit reached). Current total spent matches ₹${totalSpent} of ₹${b.limit}.`;
      } else if (ratio >= 0.8) {
        warningMsg = `⚠️ Critical: Spending limits reached 80%. Balance is collapsing.`;
      } else if (ratio >= 0.5) {
        warningMsg = `🔔 Notice: Spend limits crossed 50% milestone! ₹${totalSpent} spent out of ₹${b.limit}.`;
      }

      if (warningMsg) {
        const freshAlert = {
          id: `not_${Date.now()}_${Math.random()}`,
          title: "Critical Budget Warning",
          msg: warningMsg,
          date: new Date().toLocaleDateString('en-US', { hour: 'numeric', minute: 'numeric' })
        };
        
        setNotificationsInbox(prev => {
          const uState = [freshAlert, ...prev].slice(0, 20); // retain latest 20 notifications
          writeLocalCache('notifications', uState);
          return uState;
        });
      }
    });
  };

  return {
    user,
    loading,
    authChecking,
    transactions,
    wallets,
    categories,
    friends,
    khataTransactions,
    savingsGoals,
    budgets,
    insights,
    notificationsInbox,
    settings,
    handleSignOut,
    handleGoogleLogin,
    handleEmailLogin,
    handleEmailSignUp,
    addTransaction,
    editTransaction,
    deleteTransaction,
    addWallet,
    transferMoney,
    addFriend,
    addKhataTransaction,
    settleKhata,
    addBudget,
    deleteBudget,
    addSavingsGoal,
    saveToGoal,
    deleteGoal,
    triggerFetchAIInsights,
    addCustomCategory,
    setSettings
  };
}
