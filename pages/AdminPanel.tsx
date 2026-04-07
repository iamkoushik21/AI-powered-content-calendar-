
import React, { useState, useMemo } from 'react';
import { PendingRefill, User } from '../types';
import { 
  Check, X, Clock, Coins, User as UserIcon, 
  ExternalLink, ShieldCheck, Users, BarChart3, 
  Mail, Plus, Send, AlertTriangle, IndianRupee, 
  Filter, Calendar as CalendarIcon, Search, ArrowUpRight,
  Zap, Settings, Shield, Hash, Copy
} from 'lucide-react';

interface AdminPanelProps {
  allRefills: PendingRefill[];
  onApprove: (refillId: string) => void;
  onReject: (refillId: string) => void;
  stats: {
    totalUsers: number;
    circulation: number;
    generations: number;
  };
  onManualRefill: (email: string, amount: number) => boolean;
  users: User[];
}

export const AdminPanel: React.FC<AdminPanelProps> = ({ 
  allRefills, onApprove, onReject, stats, onManualRefill, users 
}) => {
  const [activeTab, setActiveTab] = useState<'verifications' | 'users' | 'financials'>('verifications');
  const [filter, setFilter] = useState<'pending' | 'all'>('pending');
  const [userSearch, setUserSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Manual Credit Injection State
  const [refillEmail, setRefillEmail] = useState('');
  const [refillAmount, setRefillAmount] = useState<number>(100);
  const [refillStatus, setRefillStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({ type: null, message: '' });

  const displayedRefills = allRefills.filter(r => filter === 'all' || r.status === 'pending');
  
  const filteredUsers = useMemo(() => {
    return users.filter(u => 
      u.name.toLowerCase().includes(userSearch.toLowerCase()) || 
      u.email.toLowerCase().includes(userSearch.toLowerCase())
    );
  }, [users, userSearch]);

  const financials = useMemo(() => {
    const verified = allRefills.filter(r => r.status === 'verified');
    const filtered = dateFilter 
      ? verified.filter(r => r.timestamp.startsWith(dateFilter))
      : verified;
    
    const totalRevenue = filtered.reduce((acc, r) => acc + r.amount, 0);
    return {
      totalRevenue,
      transactions: filtered,
      count: filtered.length,
      avgValue: filtered.length > 0 ? totalRevenue / filtered.length : 0
    };
  }, [allRefills, dateFilter]);

  const handleGrantCredits = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refillEmail || refillAmount <= 0) return;

    const success = onManualRefill(refillEmail, refillAmount);
    if (success) {
      setRefillStatus({ type: 'success', message: `GRANTED: ${refillAmount} coins to ${refillEmail}` });
      setRefillEmail('');
      setTimeout(() => setRefillStatus({ type: null, message: '' }), 3000);
    } else {
      setRefillStatus({ type: null, message: '' }); 
      setRefillStatus({ type: 'error', message: `ERROR: User ${refillEmail} not found.` });
      setTimeout(() => setRefillStatus({ type: null, message: '' }), 4000);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-20">
      {/* Premium Command Header */}
      <div className="bg-slate-950 p-8 md:p-12 rounded-[40px] text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[150px] rounded-full -mr-20 -mt-20"></div>
        <div className="relative z-10">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 mb-12">
            <div>
              <div className="flex items-center gap-3 mb-3">
                <div className="bg-indigo-600/20 text-indigo-400 p-2 rounded-xl border border-indigo-500/30">
                  <Shield size={20} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-[0.3em] text-indigo-400">Master Console</span>
              </div>
              <h1 className="text-4xl md:text-5xl font-black tracking-tighter">Admin Authority</h1>
              <p className="text-slate-400 mt-2 font-medium max-w-md">Real-time infrastructure management and economic oversight.</p>
            </div>
            
            <div className="flex bg-white/5 p-1.5 rounded-2xl border border-white/10 backdrop-blur-md self-start">
              <button 
                onClick={() => setActiveTab('verifications')}
                className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'verifications' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                Refills {allRefills.filter(r => r.status === 'pending').length > 0 && `(${allRefills.filter(r => r.status === 'pending').length})`}
              </button>
              <button 
                onClick={() => setActiveTab('users')}
                className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'users' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                Users
              </button>
              <button 
                onClick={() => setActiveTab('financials')}
                className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'financials' ? 'bg-indigo-600 text-white shadow-lg' : 'text-slate-400 hover:text-white'}`}
              >
                Revenue
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {[
              { label: 'Total Creators', val: stats.totalUsers, icon: <Users size={16} /> },
              { label: 'Coin Circulation', val: stats.circulation.toLocaleString(), icon: <Coins size={16} /> },
              { label: 'Gross Revenue', val: `₹${financials.totalRevenue.toLocaleString()}`, icon: <IndianRupee size={16} />, color: 'text-emerald-400' },
              { label: 'Global Outputs', val: stats.generations, icon: <Zap size={16} /> }
            ].map((stat, i) => (
              <div key={i} className="bg-white/5 border border-white/10 p-5 rounded-[24px] hover:bg-white/10 transition-all group">
                <div className="flex items-center gap-2 mb-2 text-slate-500 group-hover:text-indigo-400 transition-colors">
                  {stat.icon}
                  <span className="text-[9px] font-black uppercase tracking-widest">{stat.label}</span>
                </div>
                <h3 className={`text-2xl md:text-3xl font-black ${stat.color || 'text-white'}`}>{stat.val}</h3>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Experience Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left/Main Column: Data Views */}
        <div className="lg:col-span-8 space-y-8">
          
          {activeTab === 'verifications' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between px-4">
                <div className="flex items-center gap-3">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight">Manual Verification</h2>
                  <span className="bg-amber-100 text-amber-600 text-[10px] font-black px-2 py-1 rounded-lg border border-amber-200">{allRefills.filter(r => r.status === 'pending').length} Req</span>
                </div>
                <select 
                  value={filter} 
                  onChange={(e) => setFilter(e.target.value as any)}
                  className="bg-white border border-slate-200 text-[10px] font-black uppercase tracking-widest p-3 rounded-xl outline-none shadow-sm cursor-pointer hover:border-indigo-300 transition-colors"
                >
                  <option value="pending">Show Pending</option>
                  <option value="all">View All History</option>
                </select>
              </div>
              
              <div className="space-y-6">
                {displayedRefills.length === 0 ? (
                  <div className="bg-white p-20 rounded-[40px] border-2 border-dashed border-slate-200 text-center shadow-inner">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6 text-slate-200">
                      <Clock size={40} />
                    </div>
                    <p className="text-slate-400 font-black uppercase tracking-widest text-sm">Clear Queue: No active requests</p>
                  </div>
                ) : (
                  displayedRefills.map(refill => (
                    <div key={refill.id} className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-sm transition-all hover:shadow-xl hover:border-indigo-100 p-8 flex flex-col gap-6">
                      <div className="flex justify-between items-center border-b border-slate-50 pb-4">
                        <div className="flex items-center gap-3">
                          <div className="p-2.5 bg-slate-900 text-white rounded-xl"><UserIcon size={20} /></div>
                          <div>
                            <h3 className="text-xl font-black text-slate-900 tracking-tight">{refill.userName}</h3>
                            <p className="text-xs font-bold text-slate-400">{refill.userEmail}</p>
                          </div>
                        </div>
                        <span className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${
                          refill.status === 'pending' ? 'bg-amber-50 text-amber-600 border border-amber-100' :
                          refill.status === 'verified' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 
                          'bg-red-50 text-red-600 border border-red-100'
                        }`}>
                          {refill.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                         <div className="space-y-4">
                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Transaction UTR Number</p>
                            <div className="flex items-center gap-4 bg-slate-50 p-6 rounded-2xl border border-slate-100 group">
                               <Hash className="text-indigo-400" size={20} />
                               <span className="text-xl font-mono font-black text-slate-900 break-all">{refill.transactionId}</span>
                               <button 
                                 onClick={() => copyToClipboard(refill.transactionId)}
                                 className="ml-auto p-2 hover:bg-white hover:text-indigo-600 rounded-lg transition-all"
                               >
                                 {copiedId === refill.transactionId ? <Check size={18} /> : <Copy size={18} />}
                               </button>
                            </div>
                         </div>
                         <div className="grid grid-cols-2 gap-4">
                            <div className="p-6 bg-emerald-50/30 rounded-2xl border border-emerald-100 text-center">
                               <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">Paid</p>
                               <p className="text-2xl font-black text-emerald-700">₹{refill.amount}</p>
                            </div>
                            <div className="p-6 bg-indigo-50/30 rounded-2xl border border-indigo-100 text-center">
                               <p className="text-[10px] font-black text-indigo-600 uppercase tracking-widest mb-1">Credits</p>
                               <p className="text-2xl font-black text-indigo-700">{refill.coins}</p>
                            </div>
                         </div>
                      </div>

                      {refill.status === 'pending' && (
                        <div className="flex gap-4 pt-4 border-t border-slate-50">
                          <button onClick={() => onApprove(refill.id)} className="flex-1 bg-indigo-600 text-white py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] flex items-center justify-center gap-2 transition-all hover:bg-indigo-700 active:scale-95 shadow-lg shadow-indigo-100">
                            <Check size={16} /> Approve Refill
                          </button>
                          <button onClick={() => onReject(refill.id)} className="flex-1 bg-white text-rose-500 py-4 rounded-2xl font-black uppercase tracking-widest text-[10px] border-2 border-rose-50 hover:bg-rose-50 transition-all">
                            <X size={16} /> Reject
                          </button>
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-4">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Creator Directory</h2>
                <div className="relative group">
                  <input 
                    type="text" 
                    placeholder="Search name, ID or email..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    className="bg-white border-2 border-slate-100 px-6 py-3.5 pl-12 rounded-2xl text-xs font-bold outline-none focus:bg-white focus:border-indigo-600/30 focus:ring-8 focus:ring-indigo-600/5 transition-all w-full sm:w-80 shadow-sm"
                  />
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors" />
                </div>
              </div>

              <div className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100">
                        <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Creator Profile</th>
                        <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Contact Info</th>
                        <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Credit Balance</th>
                        <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Access Level</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {filteredUsers.map(u => (
                        <tr key={u.id} className="hover:bg-slate-50 transition-colors group">
                          <td className="px-8 py-6">
                            <div className="flex items-center gap-4">
                              <img src={u.avatar} className="w-12 h-12 rounded-2xl border-4 border-slate-50 shadow-sm" alt="" />
                              <span className="font-black text-slate-900 text-lg tracking-tight">{u.name}</span>
                            </div>
                          </td>
                          <td className="px-8 py-6">
                            <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200/50">{u.email}</span>
                          </td>
                          <td className="px-8 py-6 text-center">
                            <div className={`inline-flex items-center gap-2 text-sm font-black px-4 py-2 rounded-xl shadow-sm ${u.coins > 1000 ? 'bg-amber-50 text-amber-700 border border-amber-200' : 'bg-slate-50 text-slate-700 border border-slate-200'}`}>
                              <Coins size={16} className={u.coins > 1000 ? 'text-amber-500' : 'text-slate-400'} /> {u.coins.toLocaleString()}
                            </div>
                          </td>
                          <td className="px-8 py-6 text-right">
                             <span className={`text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-xl shadow-sm ${u.role === 'admin' ? 'bg-slate-900 text-white' : 'bg-white border-2 border-slate-100 text-slate-400'}`}>
                               {u.role === 'admin' ? 'Superuser' : 'Creator'}
                             </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'financials' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-4">
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Economic Activity</h2>
                <div className="flex items-center gap-3 bg-white p-2 rounded-2xl shadow-sm border border-slate-200">
                   <Filter size={16} className="text-slate-400 ml-2" />
                   <input 
                    type="date" 
                    value={dateFilter}
                    onChange={(e) => setDateFilter(e.target.value)}
                    className="bg-transparent px-4 py-2 rounded-xl text-[10px] font-black uppercase outline-none"
                   />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-sm flex items-center justify-between transition-all hover:shadow-xl hover:translate-y-[-4px]">
                    <div>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Verified Revenue</p>
                       <h3 className="text-5xl font-black text-emerald-600">₹{financials.totalRevenue.toLocaleString()}</h3>
                       <div className="flex items-center gap-2 mt-4 text-emerald-600 font-bold text-[10px] uppercase tracking-wider">
                          <div className="w-5 h-5 bg-emerald-100 rounded-full flex items-center justify-center"><ArrowUpRight size={12} /></div>
                          Total {financials.count} Processed
                       </div>
                    </div>
                    <div className="w-20 h-20 bg-emerald-50 text-emerald-600 rounded-[28px] flex items-center justify-center shadow-inner"><IndianRupee size={40} /></div>
                 </div>

                 <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-sm flex items-center justify-between transition-all hover:shadow-xl hover:translate-y-[-4px]">
                    <div>
                       <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Avg. Engagement Price</p>
                       <h3 className="text-5xl font-black text-indigo-600">₹{Math.round(financials.avgValue).toLocaleString()}</h3>
                       <div className="flex items-center gap-2 mt-4 text-indigo-600 font-bold text-[10px] uppercase tracking-wider">
                          Per successful transaction
                       </div>
                    </div>
                    <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-[28px] flex items-center justify-center shadow-inner"><BarChart3 size={40} /></div>
                 </div>
              </div>

              <div className="bg-white rounded-[32px] border border-slate-200 overflow-hidden shadow-lg">
                <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                   <h3 className="font-black text-slate-900 uppercase text-xs tracking-widest">Master Transaction Ledger</h3>
                   {dateFilter && <button onClick={() => setDateFilter('')} className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-200 uppercase">Reset Filters</button>}
                </div>
                <div className="overflow-x-auto">
                   <table className="w-full text-left">
                      <thead>
                        <tr className="bg-white border-b border-slate-100">
                          <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Transaction UTR</th>
                          <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Creator Account</th>
                          <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Verification Date</th>
                          <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Settled Amount</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                        {financials.transactions.map(t => (
                          <tr key={t.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-8 py-6 font-mono text-[10px] text-indigo-600 font-bold bg-slate-50/30 break-all max-w-[140px]">{t.transactionId}</td>
                            <td className="px-8 py-6 font-black text-slate-900 tracking-tight">{t.userName}</td>
                            <td className="px-8 py-6 text-xs font-bold text-slate-500">{new Date(t.timestamp).toLocaleDateString()}</td>
                            <td className="px-8 py-6 text-right font-black text-emerald-600 text-lg">₹{t.amount}</td>
                          </tr>
                        ))}
                      </tbody>
                   </table>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Action Sidebar */}
        <div className="lg:col-span-4 space-y-8 lg:sticky lg:top-8">
          
          <div className="bg-white p-10 rounded-[40px] border border-slate-200 shadow-xl space-y-10 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-32 h-32 bg-indigo-500/5 blur-[60px] rounded-full"></div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-4 mb-8">
                 <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-100"><Plus size={24} /></div>
                 <div>
                    <h3 className="font-black text-slate-900 text-xl tracking-tight leading-none mb-1">Direct Refill</h3>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Authorized Override</p>
                 </div>
              </div>

              <form onSubmit={handleGrantCredits} className="space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Identify User (Email)</label>
                    <div className="relative group">
                       <input 
                          type="email" 
                          required
                          placeholder="account@domain.com"
                          value={refillEmail}
                          onChange={(e) => setRefillEmail(e.target.value)}
                          className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl outline-none font-bold text-slate-900 text-sm focus:bg-white focus:border-indigo-600/30 focus:ring-8 focus:ring-indigo-600/5 transition-all pl-14 shadow-inner"
                       />
                       <Mail size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" />
                    </div>
                 </div>

                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] ml-2">Coinage Allocation</label>
                    <div className="relative group">
                       <input 
                          type="number" 
                          required
                          value={refillAmount}
                          onChange={(e) => setRefillAmount(parseInt(e.target.value) || 0)}
                          className="w-full bg-slate-50 border-2 border-slate-100 p-5 rounded-2xl outline-none font-bold text-slate-900 text-lg focus:bg-white focus:border-indigo-600/30 focus:ring-8 focus:ring-indigo-600/5 transition-all pl-14 shadow-inner"
                       />
                       <Coins size={18} className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-indigo-600 transition-colors" />
                    </div>
                 </div>

                 {refillStatus.type && (
                   <div className={`p-5 rounded-2xl flex items-start gap-3 animate-modal-pop border-2 ${refillStatus.type === 'success' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' : 'bg-rose-50 text-rose-700 border-rose-100'}`}>
                      {refillStatus.type === 'success' ? <Check size={18} className="shrink-0" /> : <AlertTriangle size={18} className="shrink-0" />}
                      <p className="text-xs font-black uppercase tracking-wide leading-relaxed">{refillStatus.message}</p>
                   </div>
                 )}

                 <button 
                   type="submit"
                   className="w-full py-6 bg-slate-900 text-white rounded-3xl font-black text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3 hover:bg-indigo-600 transition-all shadow-2xl shadow-slate-200 active:scale-95 group"
                 >
                   <Send size={16} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" /> Execute Grant
                 </button>
              </form>
            </div>
          </div>

          <div className="bg-indigo-600 p-8 rounded-[40px] text-white shadow-2xl shadow-indigo-100 relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 to-indigo-700 opacity-50 group-hover:opacity-100 transition-opacity"></div>
            <div className="relative z-10">
               <div className="p-3 bg-white/20 rounded-2xl w-fit mb-6"><Settings size={24} /></div>
               <h4 className="text-xl font-black mb-2 tracking-tight">System Status</h4>
               <p className="text-indigo-100 text-xs font-bold leading-relaxed mb-6 opacity-80">Manual verification is performed via Transaction IDs. Verify the ID against the merchant dashboard.</p>
               <div className="flex items-center gap-4">
                  <div className="flex-1">
                     <span className="text-[9px] font-black uppercase tracking-widest opacity-60 block mb-1">Queue Status</span>
                     <div className="w-full h-1.5 bg-white/20 rounded-full overflow-hidden">
                        <div className="bg-white h-full" style={{ width: allRefills.filter(r => r.status === 'pending').length > 0 ? '40%' : '5%' }}></div>
                     </div>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-widest">{allRefills.filter(r => r.status === 'pending').length > 0 ? 'Busy' : 'Idle'}</span>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
