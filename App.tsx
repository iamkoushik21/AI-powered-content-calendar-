
import React, { useState, useEffect, useRef, useMemo } from 'react';
import bcrypt from 'bcryptjs';
import { Calendar, GenerationOptions, User as UserType, Platform, Tone, PendingRefill } from './types';
import { generateCalendarContent, extendCalendarContent } from './services/geminiService';
import { Dashboard } from './pages/Dashboard';
import { CalendarPage } from './pages/CalendarPage';
import { AdminPanel } from './pages/AdminPanel';
import { 
  Loader2, Calendar as CalendarIcon, PieChart, 
  LogOut, Sparkles, Zap, PlusCircle, 
  X, Check, Menu, Youtube, Instagram, Linkedin, Twitter, Video, Facebook, Globe, Users, Coins, Upload, Camera, Clock, AlertCircle, Shield, ArrowRight, Star, Layers, MousePointer2, MessageSquare, Mail, Phone, Rocket, Target, Zap as ZapIcon,
  Kanban, Lock, Chrome, ChevronDown, ShieldCheck, KeyRound, Fingerprint, ShieldAlert, Eye, EyeOff, User as UserIcon, BarChart, Github, TrendingUp, Smartphone,
  ArrowLeft, Copy, CreditCard, Hash, Smartphone as MobileIcon, ArrowRightLeft, Info, HelpCircle, Activity, Box, Cpu, Zap as ZapLight, ShoppingBag, Edit, Wand2
} from 'lucide-react';

export const STRATEGY_COST = 20;
export const EXTEND_COST = 20;

const ADMIN_EMAIL = 'koushik67ak@gmail.com';
const ADMIN_PASS_HASH = '$2a$12$O/GtywdXfocuZZZkoHsJX.QnRjyT8edgg8IF6aQuCYgA20sO3p40e';

const SidebarItem = ({ icon: Icon, label, active, onClick, badge, variant = 'default' }: any) => (
  <button 
    onClick={onClick}
    className={`w-full group flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-200 
      ${active 
        ? variant === 'admin' ? 'bg-slate-900 text-white shadow-xl' : 'bg-indigo-600 text-white shadow-lg shadow-indigo-200/50' 
        : 'text-slate-500 hover:bg-slate-100 hover:text-indigo-600'
      }`}
  >
    <div className={`p-2 rounded-xl transition-colors ${active ? variant === 'admin' ? 'bg-slate-800' : 'bg-white/20' : 'bg-slate-50'}`}>
      <Icon size={18} className={active ? 'text-white' : 'text-slate-400 group-hover:text-indigo-600'} />
    </div>
    <span className="flex-1 text-left truncate tracking-tight">{label}</span>
    {badge && (
      <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-black ${active ? 'bg-white/20 text-white' : 'bg-indigo-50 text-indigo-600'}`}>
        {badge}
      </span>
    )}
  </button>
);

const AuthModal = ({ isOpen, onClose, onAuth, registeredUsers }: { isOpen: boolean, onClose: () => void, onAuth: (user: UserType) => void, registeredUsers: UserType[] }) => {
  const [view, setView] = useState<'signin' | 'signup'>('signin');
  const [mode, setMode] = useState<'user' | 'admin'>('user');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleCredentialsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password || (view === 'signup' && mode === 'user' && !name)) {
      setError('Missing required fields.');
      return;
    }
    setIsLoading(true);
    setTimeout(() => {
      const normalizedEmail = email.toLowerCase().trim();
      if (mode === 'admin') {
        if (normalizedEmail === ADMIN_EMAIL && bcrypt.compareSync(password, ADMIN_PASS_HASH)) {
          onAuth({
            id: 'admin-system-id',
            name: 'Koushik',
            email: ADMIN_EMAIL,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=Admin`,
            coins: 999999,
            maxCoins: 999999,
            pendingRefills: [],
            role: 'admin'
          });
          setIsLoading(false);
          onClose();
        } else {
          setError('Invalid Admin credentials.');
          setIsLoading(false);
        }
        return;
      }
      if (view === 'signup') {
        if (normalizedEmail === ADMIN_EMAIL) {
          setError('Access Denied: Administrative accounts cannot be created.');
          setIsLoading(false);
          return;
        }
        const exists = registeredUsers.find(u => u.email.toLowerCase() === normalizedEmail);
        if (exists) {
          setError('Email already exists. Please sign in.');
          setIsLoading(false);
          return;
        }
        onAuth({
          id: Math.random().toString(36).substr(2, 9),
          name: name,
          email: normalizedEmail,
          avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
          coins: 20,
          maxCoins: 1000,
          pendingRefills: [],
          role: 'user'
        });
        setIsLoading(false);
        onClose();
        return;
      }
      if (view === 'signin') {
        if (normalizedEmail === ADMIN_EMAIL) {
          setError('Admin detected. Use "Admin Login" link below.');
          setIsLoading(false);
          return;
        }
        const user = registeredUsers.find(u => u.role === 'user' && u.email.toLowerCase() === normalizedEmail);
        if (user) {
          onAuth(user);
          setIsLoading(false);
          onClose();
        } else {
          setError('User not found. Check credentials or Sign Up.');
          setIsLoading(false);
        }
      }
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[700] flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-md:max-w-md md:max-w-md relative overflow-hidden flex flex-col animate-modal-pop border border-slate-200">
        <div className="p-6 md:p-8 pb-4 flex justify-between items-center">
          <div className="flex items-center gap-2 font-black text-xl tracking-tighter">
            <div className={`w-8 h-8 ${mode === 'admin' ? 'bg-slate-900' : 'bg-indigo-600'} text-white rounded-lg flex items-center justify-center shadow-lg transition-colors`}>
              {mode === 'admin' ? <ShieldCheck size={16} /> : <Zap size={16} fill="currentColor" />}
            </div>
            Creator<span className={mode === 'admin' ? 'text-slate-900' : 'text-indigo-600'}>{mode === 'admin' ? 'Console' : 'AI'}</span>
          </div>
          <button onClick={onClose} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-colors"><X size={20} /></button>
        </div>
        <div className="px-6 md:px-8 py-4 text-center">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            {mode === 'admin' ? 'Authorized Access' : view === 'signin' ? 'Welcome Back' : 'Join Creators'}
          </h2>
          <p className="text-slate-500 font-medium text-xs mt-1">
            {mode === 'admin' ? 'Please verify your identity to proceed.' : 'Your high-converting strategy engine.'}
          </p>
        </div>
        <form onSubmit={handleCredentialsSubmit} className="px-6 md:px-8 pb-8 space-y-4">
          <div className="space-y-3 mt-2">
            {view === 'signup' && mode === 'user' && (
              <div className="space-y-1">
                <label className="text-xs font-black text-slate-600 uppercase tracking-widest ml-1">Full Name</label>
                <div className="relative">
                  <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl outline-none font-bold text-slate-900 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all pl-12 shadow-sm" placeholder="Creator Name" />
                  <Users size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
                </div>
              </div>
            )}
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-600 uppercase tracking-widest ml-1">Email Address</label>
              <div className="relative">
                <input type="email" value={email} onChange={(e) => { setEmail(e.target.value); setError(''); }} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl outline-none font-bold text-slate-900 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all pl-12 shadow-sm" placeholder="email@example.com" />
                <Mail size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" />
              </div>
            </div>
            <div className="space-y-1">
              <label className="text-xs font-black text-slate-600 uppercase tracking-widest ml-1">Password</label>
              <div className="relative">
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setError(''); }} className="w-full bg-slate-50 border border-slate-200 p-4 rounded-xl outline-none font-bold text-slate-900 focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 transition-all pl-12 pr-12 shadow-sm" placeholder="••••••••" />
                <Lock size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-indigo-600 transition-colors">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          </div>
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-xl text-[11px] font-bold flex items-center gap-2 border border-red-100">
              <ShieldAlert size={14} className="shrink-0" /> {error}
            </div>
          )}
          <button type="submit" disabled={isLoading} className={`w-full py-4 text-white rounded-xl font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 transition-all active:scale-[0.98] ${mode === 'admin' ? 'bg-slate-900 hover:bg-slate-800' : 'bg-indigo-600 hover:bg-indigo-700 shadow-indigo-200/50'}`}>
            {isLoading ? <Loader2 className="animate-spin" size={18} /> : mode === 'admin' ? 'Verify Admin Access' : view === 'signin' ? 'Sign In to Dashboard' : 'Create My Account'}
          </button>
          <div className="pt-6 flex flex-col gap-4">
             {mode === 'user' ? (
               <>
                 <div className="relative flex items-center py-2">
                    <div className="flex-grow border-t border-slate-100"></div>
                    <span className="flex-shrink mx-4 text-xs font-black text-slate-400 uppercase tracking-widest">New here?</span>
                    <div className="flex-grow border-t border-slate-100"></div>
                 </div>
                 <button type="button" onClick={() => { setView(view === 'signin' ? 'signup' : 'signin'); setError(''); }} className={`w-full py-4 px-4 text-xs font-black rounded-xl transition-all flex items-center justify-center gap-2 ${view === 'signin' ? 'bg-indigo-50 text-indigo-700 border border-indigo-100 hover:bg-indigo-100' : 'bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100'}`}>
                    {view === 'signin' ? <>Start Creating Today • <span className="underline underline-offset-4 decoration-2">Sign Up Now</span></> : <>Already a member? <span className="underline underline-offset-4 decoration-2">Sign In</span></>}
                 </button>
                 <div className="text-center mt-2">
                    <button type="button" onClick={() => { setMode('admin'); setView('signin'); setError(''); }} className="inline-flex items-center gap-2 text-xs font-black text-slate-400 uppercase tracking-[0.15em] hover:text-slate-900 transition-colors mx-auto">
                      <Shield size={12} /> Are you an Admin? Login here
                    </button>
                 </div>
               </>
             ) : (
               <div className="text-center">
                 <button type="button" onClick={() => { setMode('user'); setView('signin'); setError(''); }} className="inline-flex items-center gap-2 text-xs font-black text-slate-600 hover:text-indigo-600 transition-all underline underline-offset-4 decoration-2">
                    <ArrowLeft size={14} /> Back to User Login
                 </button>
               </div>
             )}
          </div>
        </form>
      </div>
    </div>
  );
};

const PricingModal = ({ user, isOpen, onClose, onSubmitRefill }: { user: UserType, isOpen: boolean, onClose: () => void, onSubmitRefill: (refill: PendingRefill) => void }) => {
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [transactionId, setTransactionId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const plans = [
    { id: 'basic', coins: 500, price: 149, label: 'Starter Pack', tier: 'Entry Tier', icon: Sparkles },
    { id: 'standard', coins: 1200, price: 499, label: 'Value Pack', tier: 'Growth Tier', popular: true, icon: Zap },
    { id: 'premium', coins: 3000, price: 1499, label: 'Pro Pack', tier: 'Authority Tier', icon: Rocket },
  ];
  const handleIdChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, ''); 
    if (val.length <= 12) setTransactionId(val);
  };
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (transactionId.length !== 12 || !selectedPlan) return;
    setIsSubmitting(true);
    const newRefill: PendingRefill = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id, userName: user.name, userEmail: user.email,
      coins: selectedPlan.coins, amount: selectedPlan.price,
      transactionId: transactionId, timestamp: new Date().toISOString(), status: 'pending'
    };
    setTimeout(() => {
      onSubmitRefill(newRefill);
      setIsSubmitting(false);
      onClose();
      setSelectedPlan(null);
      setTransactionId('');
    }, 1500);
  };
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-[600] flex items-center justify-center bg-slate-950/90 backdrop-blur-3xl p-4 animate-fade-in overflow-hidden">
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-4xl max-h-[90vh] relative overflow-hidden flex flex-col animate-modal-pop border border-slate-200">
        <div className="px-6 py-5 md:px-10 md:py-8 border-b border-slate-100 flex justify-between items-center bg-white shrink-0 z-30">
          <div><h2 className="text-2xl md:text-3xl font-black text-slate-900 tracking-tighter">Investment Tiers</h2><p className="text-slate-500 font-bold text-[10px] md:text-xs uppercase tracking-[0.2em] mt-1">Scale your content ecosystem instantly.</p></div>
          <button onClick={onClose} className="p-3 md:p-4 bg-slate-50 hover:bg-slate-100 rounded-2xl transition-all border border-slate-200 active:scale-95"><X size={24} /></button>
        </div>
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-slate-50/20">
          {!selectedPlan ? (
            <div className="p-6 md:p-12 space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 items-stretch">
                {plans.map(plan => (
                  <button key={plan.id} onClick={() => setSelectedPlan(plan)} className={`group relative p-8 rounded-[40px] border-2 transition-all flex flex-col items-center text-center gap-6 bg-white active:scale-[0.98] ${plan.popular ? 'border-indigo-600 ring-4 ring-indigo-50 shadow-2xl z-10' : 'border-slate-100 hover:border-indigo-400 hover:shadow-xl'}`}>
                    {plan.popular && <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-[8px] font-black px-4 py-1.5 rounded-full uppercase tracking-widest shadow-lg">Most Popular</span>}
                    <div className="flex flex-col items-center gap-1.5"><span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{plan.tier}</span><h3 className="text-xl font-black text-slate-900 tracking-tight">{plan.label}</h3></div>
                    <div className="flex flex-col items-center"><div className="flex items-baseline gap-1"><h4 className="text-5xl font-black text-slate-900 tracking-tighter">{plan.coins}</h4><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Coins</span></div></div>
                    <div className="w-full pt-6 mt-auto border-t border-slate-50 flex flex-col gap-4"><div className="text-3xl font-black text-slate-900 tracking-tight">₹{plan.price}</div><div className={`w-full py-3.5 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all ${plan.popular ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-slate-900 text-white hover:bg-indigo-600'}`}>Get Started</div></div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="p-6 md:p-12 animate-fade-in flex flex-col items-center justify-center min-h-[500px]">
              <div className="w-full max-w-sm space-y-8">
                <div className="bg-[#0F172A] rounded-[32px] shadow-2xl overflow-hidden border border-white/5 p-6 flex flex-col items-center">
                   <div className="text-center space-y-1 mb-6"><p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em]">Total Payable</p><h3 className="text-4xl font-black text-white tracking-tighter">₹{selectedPlan.price}</h3></div>
                   <div className="bg-white p-1 rounded-3xl shadow-inner mb-6 w-full aspect-square flex items-center justify-center group overflow-hidden"><img src="https://koushikmridha.com/wp-content/uploads/2026/01/fdfd.jpg" className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-1000" alt="UPI QR Code" /></div>
                </div>
                <div className="bg-white p-6 md:p-8 rounded-[32px] border border-slate-200 shadow-xl space-y-6">
                   <form onSubmit={handleSubmit} className="space-y-4">
                    <input type="text" required placeholder="12-digit Ref No." value={transactionId} onChange={handleIdChange} className="w-full bg-slate-50 border-2 border-slate-100 p-4.5 rounded-2xl outline-none font-black text-slate-900 text-lg tracking-[0.2em] focus:bg-white focus:border-indigo-600 focus:ring-8 focus:ring-indigo-600/5 transition-all pl-12 shadow-inner" />
                    <button type="submit" disabled={transactionId.length !== 12 || isSubmitting} className="w-full py-5 bg-[#0F172A] text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-2xl active:scale-95 disabled:opacity-50">{isSubmitting ? <Loader2 className="animate-spin mx-auto" size={18} /> : 'Activate Credits'}</button>
                    <button type="button" onClick={() => setSelectedPlan(null)} className="w-full text-slate-400 font-black text-[9px] uppercase tracking-widest hover:text-indigo-600 py-2">Return to Plans</button>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default function App() {
  const [user, setUser] = useState<UserType | null>(() => {
    const saved = localStorage.getItem('creator_ai_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [usersList, setUsersList] = useState<UserType[]>(() => {
    const saved = localStorage.getItem('creator_ai_users_list');
    return saved ? JSON.parse(saved) : [];
  });
  const [selectedCalendarId, setSelectedCalendarId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'admin'>(user?.role === 'admin' ? 'admin' : 'dashboard');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [calendars, setCalendars] = useState<Calendar[]>(() => {
    const saved = localStorage.getItem('creator_ai_calendars');
    return saved ? JSON.parse(saved) : [];
  });
  const [allRefills, setAllRefills] = useState<PendingRefill[]>(() => {
    const saved = localStorage.getItem('creator_ai_all_refills');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => { localStorage.setItem('creator_ai_calendars', JSON.stringify(calendars)); }, [calendars]);
  useEffect(() => { localStorage.setItem('creator_ai_all_refills', JSON.stringify(allRefills)); }, [allRefills]);
  useEffect(() => {
    if (user) {
      localStorage.setItem('creator_ai_user', JSON.stringify(user));
      setUsersList(prev => {
        const index = prev.findIndex(u => u.id === user.id);
        if (index > -1) {
          const newList = [...prev];
          newList[index] = { ...user };
          return newList;
        }
        return [...prev, user];
      });
    } else localStorage.removeItem('creator_ai_user');
  }, [user]);
  useEffect(() => { localStorage.setItem('creator_ai_users_list', JSON.stringify(usersList)); }, [usersList]);

  const handleAuth = (newUser: UserType) => {
    setUser(newUser);
    if (newUser.role === 'admin') setActiveTab('admin');
    else setActiveTab('dashboard');
  };

  const handleSubmitRefill = (refill: PendingRefill) => {
    setAllRefills(prev => [refill, ...prev]);
    if (user) setUser(prev => prev ? ({ ...prev, pendingRefills: [refill, ...(prev.pendingRefills || [])] }) : null);
  };

  const handleApproveRefill = (refillId: string) => {
    const refill = allRefills.find(r => r.id === refillId);
    if (!refill) return;
    setUsersList(prev => prev.map(u => u.id === refill.userId ? { ...u, coins: u.coins + refill.coins, pendingRefills: (u.pendingRefills || []).map(r => r.id === refillId ? { ...r, status: 'verified' } : r) } : u));
    if (user && user.id === refill.userId) setUser(prev => prev ? ({ ...prev, coins: prev.coins + refill.coins, pendingRefills: (prev.pendingRefills || []).map(r => r.id === refillId ? { ...r, status: 'verified' } : r) }) : null);
    setAllRefills(prev => prev.map(r => r.id === refillId ? { ...r, status: 'verified' } : r));
  };

  const handleRejectRefill = (refillId: string) => {
    setAllRefills(prev => prev.map(r => r.id === refillId ? { ...r, status: 'rejected' } : r));
    setUsersList(prev => prev.map(u => ({ ...u, pendingRefills: (u.pendingRefills || []).map(r => r.id === refillId ? { ...r, status: 'rejected' } : r) })));
    if (user) setUser(prev => prev ? ({ ...prev, pendingRefills: (prev.pendingRefills || []).map(r => r.id === refillId ? { ...r, status: 'rejected' } : r) }) : null);
  };

  const handleManualRefill = (email: string, amount: number) => {
    const targetEmail = email.toLowerCase().trim();
    let found = false;
    setUsersList(prev => {
      const index = prev.findIndex(u => u.email.toLowerCase().trim() === targetEmail);
      if (index === -1) return prev;
      found = true;
      const newList = [...prev];
      newList[index] = { ...newList[index], coins: newList[index].coins + amount };
      return newList;
    });
    if (user && user.email.toLowerCase().trim() === targetEmail) setUser(prev => prev ? ({ ...prev, coins: prev.coins + amount }) : null);
    return found;
  };

  const handleGenerateAI = async (options: GenerationOptions) => {
    if (!user || user.coins < STRATEGY_COST) { setIsModalOpen(false); setIsPricingOpen(true); return; }
    setIsGenerating(true);
    try {
      const posts = await generateCalendarContent(options);
      const newCalendar: Calendar = {
        id: Math.random().toString(36).substr(2, 9),
        name: options.name?.trim() || `${options.niche.toUpperCase()} Plan`,
        niche: options.niche,
        tone: options.tone,
        platform_preference: options.platforms,
        posts: posts,
        createdAt: new Date().toISOString()
      };
      setUser(prev => prev ? ({ ...prev, coins: prev.coins - STRATEGY_COST }) : null);
      setCalendars([newCalendar, ...calendars]);
      setIsModalOpen(false);
      setSelectedCalendarId(newCalendar.id);
    } catch (err) { console.error(err); } finally { setIsGenerating(false); }
  };

  const handleCreateManual = (name: string, niche: string, platforms: Platform[]) => {
    const newCalendar: Calendar = {
      id: Math.random().toString(36).substr(2, 9),
      name: name.trim() || 'Untitled Strategy',
      niche: niche.trim() || 'General',
      tone: 'Neutral',
      platform_preference: platforms.length > 0 ? platforms : ['YouTube'],
      posts: [],
      createdAt: new Date().toISOString()
    };
    setCalendars([newCalendar, ...calendars]);
    setIsModalOpen(false);
    setSelectedCalendarId(newCalendar.id);
  };

  const handleExtendCalendar = async (calendar: Calendar) => {
    if (!user || user.coins < EXTEND_COST) { setIsPricingOpen(true); return; }
    setIsGenerating(true);
    try {
      const nextPosts = await extendCalendarContent(calendar);
      const updatedCalendar = { ...calendar, posts: [...calendar.posts, ...nextPosts] };
      setCalendars(calendars.map(c => c.id === calendar.id ? updatedCalendar : c));
      setUser(prev => prev ? ({ ...prev, coins: prev.coins - EXTEND_COST }) : null);
    } catch (err) { console.error(err); } finally { setIsGenerating(false); }
  };

  if (!user) return <LandingPage onAuth={handleAuth} registeredUsers={usersList} />;
  const activeCalendar = calendars.find(c => c.id === selectedCalendarId);
  const isAdmin = user.role === 'admin';
  const adminPendingCount = allRefills.filter(r => r.status === 'pending').length;

  return (
    <div className="flex h-screen bg-slate-50 text-slate-900 overflow-hidden relative">
      {isSidebarOpen && <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100] md:hidden" onClick={() => setIsSidebarOpen(false)}></div>}
      <aside className={`fixed inset-y-0 left-0 w-80 bg-white border-r border-slate-200 z-[110] transition-transform md:relative md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} flex flex-col shadow-xl md:shadow-none`}>
        <div className="p-8 pb-4 flex justify-between items-center">
          <div className="flex items-center gap-3 font-black text-2xl tracking-tight"><div className={`w-10 h-10 ${isAdmin ? 'bg-slate-900' : 'bg-indigo-600'} text-white rounded-xl flex items-center justify-center shadow-lg`}><Zap size={20} fill="currentColor" /></div>Creator<span className={isAdmin ? 'text-slate-900' : 'text-indigo-600'}>{isAdmin ? 'Console' : 'AI'}</span></div>
          <button className="md:hidden p-2" onClick={() => setIsSidebarOpen(false)}><X size={20} /></button>
        </div>
        <nav className="flex-1 px-5 py-8 space-y-2 overflow-y-auto">
          {!isAdmin && <SidebarItem icon={PieChart} label="Dashboard" active={activeTab === 'dashboard' && !selectedCalendarId} onClick={() => { setActiveTab('dashboard'); setSelectedCalendarId(null); setIsSidebarOpen(false); }} />}
          {isAdmin && <SidebarItem icon={Shield} label="Admin" variant="admin" active={activeTab === 'admin'} badge={adminPendingCount > 0 ? adminPendingCount : null} onClick={() => { setActiveTab('admin'); setSelectedCalendarId(null); setIsSidebarOpen(false); }} />}
          {!isAdmin && (
            <>
              <div className="mt-10 mb-4 px-4 flex justify-between items-center"><span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Strategy Vault</span><button onClick={() => setIsModalOpen(true)} className="text-indigo-600 p-1.5 hover:bg-indigo-50 rounded-lg"><PlusCircle size={18} /></button></div>
              <div className="space-y-1.5">{calendars.map(cal => <SidebarItem key={cal.id} icon={CalendarIcon} label={cal.name} active={selectedCalendarId === cal.id} onClick={() => { setSelectedCalendarId(cal.id); setIsSidebarOpen(false); }} />)}</div>
            </>
          )}
        </nav>
        <div className="p-5 m-5 bg-slate-50 border border-slate-100 rounded-[32px] mt-auto">
          {!isAdmin && <button onClick={() => setIsPricingOpen(true)} className="w-full py-4 bg-indigo-600 text-white rounded-xl font-black text-[11px] uppercase tracking-widest shadow-md mb-2 flex items-center justify-center gap-2"><Coins size={14} /> Buy Credits</button>}
          <button onClick={() => setUser(null)} className="w-full py-4 bg-white border border-slate-200 text-slate-500 rounded-xl font-black text-[11px] uppercase tracking-widest flex items-center justify-center gap-2"><LogOut size={14} /> Log Out</button>
        </div>
      </aside>
      <main className="flex-1 flex flex-col relative z-10 overflow-hidden">
        <header className="md:hidden flex items-center justify-between p-4 bg-white border-b border-slate-200"><div className="flex items-center gap-2 font-black text-slate-900"><Zap size={20} className="text-indigo-600" /> CreatorAI</div><button onClick={() => setIsSidebarOpen(true)} className="p-2 bg-slate-50 rounded-lg"><Menu size={24} /></button></header>
        <div className="flex-1 overflow-y-auto p-6 sm:p-10">
          {activeTab === 'admin' ? (
            <AdminPanel allRefills={allRefills} onApprove={handleApproveRefill} onReject={handleRejectRefill} stats={{ totalUsers: usersList.length, circulation: usersList.reduce((acc, u) => acc + (u.coins || 0), 0), generations: calendars.reduce((acc, c) => acc + c.posts.length, 0) }} onManualRefill={handleManualRefill} users={usersList} />
          ) : selectedCalendarId && activeCalendar ? (
            <CalendarPage calendar={activeCalendar} onBack={() => setSelectedCalendarId(null)} onUpdateCalendar={(u) => setCalendars(calendars.map(c => c.id === u.id ? u : c))} onExtendCalendar={() => handleExtendCalendar(activeCalendar)} isExtending={isGenerating} coinBalance={user.coins} />
          ) : (
            <Dashboard calendars={calendars} onCreateClick={() => setIsModalOpen(true)} onSelectCalendar={setSelectedCalendarId} onDeleteCalendar={(id) => setCalendars(calendars.filter(c => c.id !== id))} userCoins={user.coins} maxCoins={user.maxCoins} />
          )}
        </div>
      </main>
      <CreateModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onGenerateAI={handleGenerateAI} onManual={handleCreateManual} isLoading={isGenerating} coinBalance={user.coins} />
      <PricingModal user={user} isOpen={isPricingOpen} onClose={() => setIsPricingOpen(false)} onSubmitRefill={handleSubmitRefill} />
    </div>
  );
}

const CreateModal = ({ isOpen, onClose, onGenerateAI, onManual, isLoading, coinBalance }: any) => {
  const [mode, setMode] = useState<'choose' | 'manual' | 'ai'>('choose');
  const [options, setOptions] = useState<GenerationOptions>({ name: '', niche: '', tone: 'Neutral', platforms: ['Instagram'], frequency: 'Daily', audience: 'General', targetCountry: '', targetAge: '18-24' });

  useEffect(() => { if (isOpen) setMode('choose'); }, [isOpen]);

  const platformList: { id: Platform; icon: any }[] = [
    { id: 'Instagram', icon: Instagram },
    { id: 'YouTube', icon: Youtube },
    { id: 'LinkedIn', icon: Linkedin },
    { id: 'Twitter', icon: Twitter },
    { id: 'Facebook', icon: Facebook },
    { id: 'TikTok', icon: Video }
  ];

  const togglePlatform = (p: Platform) => {
    setOptions(prev => {
      const exists = prev.platforms.includes(p);
      if (exists) return { ...prev, platforms: prev.platforms.filter(item => item !== p) };
      return { ...prev, platforms: [...prev.platforms, p] };
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[300] flex items-center justify-center bg-slate-900/50 backdrop-blur-md p-4 animate-fade-in overflow-y-auto">
      <div className="bg-white rounded-[40px] shadow-2xl w-full max-w-3xl overflow-hidden animate-modal-pop border border-slate-200">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white sticky top-0 z-10"><h2 className="text-2xl font-black text-slate-900">Build Your Strategy</h2><button onClick={onClose} className="p-2 bg-slate-50 hover:bg-slate-100 rounded-full transition-all"><X size={20} /></button></div>
        <div className="p-8 space-y-8">
          {mode === 'choose' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <button onClick={() => setMode('manual')} className="flex flex-col items-center text-center p-10 bg-white border-2 border-slate-100 rounded-[32px] hover:border-indigo-600 hover:shadow-2xl transition-all group"><div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm"><Edit size={32} /></div><h3 className="text-xl font-black text-slate-900 mb-2">Free Manual Plan</h3><p className="text-xs font-medium text-slate-400 leading-relaxed mb-6">Build your calendar day-by-day. Full control over every post, script, and link.</p><div className="text-[10px] font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 px-4 py-2 rounded-full">0 Coins Used</div></button>
               <button onClick={() => setMode('ai')} className="flex flex-col items-center text-center p-10 bg-slate-900 text-white rounded-[32px] hover:shadow-[0_0_60px_rgba(99,102,241,0.3)] transition-all group"><div className="w-16 h-16 bg-white/10 text-white rounded-2xl flex items-center justify-center mb-6 group-hover:bg-indigo-600 transition-all shadow-sm"><Wand2 size={32} /></div><h3 className="text-xl font-black mb-2">AI Strategy Run</h3><p className="text-xs font-medium text-slate-400 leading-relaxed mb-6">Let the Viral Engine generate a full 7-day high-converting roadmap for you.</p><div className="text-[10px] font-black uppercase tracking-widest text-white bg-indigo-600 px-4 py-2 rounded-full">20 Coins / Use</div></button>
            </div>
          ) : (
            <div className="space-y-8 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-3">
                  <label className="text-sm font-black text-slate-700 uppercase tracking-widest ml-1">Plan Name</label>
                  <input type="text" value={options.name} onChange={(e) => setOptions({...options, name: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 p-6 rounded-2xl outline-none font-bold text-slate-900 focus:bg-white focus:border-indigo-600 transition-all shadow-sm" placeholder="e.g. Q4 Growth Pack" />
                </div>
                <div className="space-y-3">
                  <label className="text-sm font-black text-slate-700 uppercase tracking-widest ml-1">Target Niche</label>
                  <input type="text" value={options.niche} onChange={(e) => setOptions({...options, niche: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 p-6 rounded-2xl outline-none font-bold text-slate-900 focus:bg-white focus:border-indigo-600 transition-all shadow-sm" placeholder="e.g. Personal Branding" />
                </div>
              </div>

              {mode === 'ai' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Country / Market</label>
                    <div className="relative">
                      <input type="text" value={options.targetCountry} onChange={(e) => setOptions({...options, targetCountry: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl outline-none font-bold text-slate-900 focus:bg-white focus:border-indigo-600 transition-all pl-14 shadow-sm" placeholder="e.g. USA, India" />
                      <Globe size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Target Age</label>
                    <select value={options.targetAge} onChange={(e) => setOptions({...options, targetAge: e.target.value})} className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl outline-none font-bold text-slate-900 focus:bg-white focus:border-indigo-600 transition-all shadow-sm">
                      <option value="18-24">18-24 (Gen Z)</option><option value="25-34">25-34 (Millennials)</option><option value="35-44">35-44 (Gen X)</option>
                    </select>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                <label className="text-xs font-black text-slate-700 uppercase tracking-widest ml-1">Select Platforms</label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
                  {platformList.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => togglePlatform(p.id)}
                      className={`flex flex-col items-center justify-center gap-2 p-4 rounded-2xl border-2 transition-all group ${options.platforms.includes(p.id) ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white border-slate-100 text-slate-400 hover:border-indigo-200 hover:text-indigo-600'}`}
                    >
                      <p.icon size={20} className={options.platforms.includes(p.id) ? 'text-white' : 'text-slate-300 group-hover:text-indigo-600'} />
                      <span className="text-[8px] font-black uppercase tracking-widest">{p.id}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button onClick={() => setMode('choose')} className="flex-1 py-5 bg-slate-100 text-slate-500 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all hover:bg-slate-200 active:scale-95">Back</button>
                <button 
                  onClick={() => mode === 'manual' ? onManual(options.name, options.niche, options.platforms) : onGenerateAI(options)} 
                  disabled={isLoading} 
                  className={`flex-[2] py-5 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95 ${mode === 'ai' ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-indigo-100' : 'bg-slate-900 text-white hover:bg-indigo-600'}`}
                >
                  {isLoading ? <Loader2 className="animate-spin" /> : mode === 'ai' ? <><Sparkles size={16} /> Generate AI Plan (20 Coins)</> : <>Start Free Plan</>}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const LandingPage = ({ onAuth, registeredUsers }: { onAuth: (user: UserType) => void, registeredUsers: UserType[] }) => {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  return (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden">
      <nav className="fixed top-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-b border-slate-100 z-[100] px-8 py-5 flex justify-between items-center"><div className="flex items-center gap-3 font-black text-2xl tracking-tight"><div className="w-10 h-10 bg-indigo-600 text-white rounded-xl flex items-center justify-center shadow-lg"><Zap size={20} fill="currentColor" /></div>Creator<span className="text-indigo-600">AI</span></div><button onClick={() => setIsAuthOpen(true)} className="px-8 py-3 bg-slate-900 text-white text-xs font-black uppercase tracking-widest rounded-xl">Get Started</button></nav>
      <section className="pt-48 pb-20 px-8 text-center max-w-5xl mx-auto"><h1 className="text-6xl md:text-8xl font-black tracking-tighter leading-none text-slate-900">Viral Strategy <span className="text-indigo-600">Manual</span> or <span className="text-slate-400 italic">AI</span></h1><p className="mt-10 text-xl text-slate-500 font-medium leading-relaxed">The only console built for professional content creators. Plan manually for free or use our Viral Engine for instant roadmaps.</p><div className="mt-12 flex justify-center gap-6"><button onClick={() => setIsAuthOpen(true)} className="px-12 py-6 bg-indigo-600 text-white font-black text-lg rounded-2xl shadow-2xl hover:scale-105 transition-all">Launch Console</button></div></section>
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} onAuth={onAuth} registeredUsers={registeredUsers} />
    </div>
  );
}
