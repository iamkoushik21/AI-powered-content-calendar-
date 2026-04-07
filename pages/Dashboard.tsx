
import React from 'react';
import { Calendar } from '../types';
import { PlusCircle, Calendar as CalIcon, Users, CheckCircle, Zap, Trash2, Wallet } from 'lucide-react';

interface DashboardProps {
  calendars: Calendar[];
  onCreateClick: () => void;
  onSelectCalendar: (id: string) => void;
  onDeleteCalendar: (id: string) => void;
  userCoins: number;
  maxCoins: number;
}

const generateActivityData = (calendars: Calendar[]) => {
  const days = 14 * 7;
  const now = new Date();
  const data = [];
  const postCounts: Record<string, number> = {};
  calendars.forEach(cal => {
    cal.posts.forEach(post => {
      postCounts[post.date] = (postCounts[post.date] || 0) + 1;
    });
  });

  for (let i = days; i >= 0; i--) {
    const d = new Date();
    d.setDate(now.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const count = postCounts[dateStr] || 0;
    data.push({ date: dateStr, level: count > 0 ? (count > 4 ? 4 : Math.ceil(count/2)) : 0, count });
  }
  return data;
};

export const Dashboard: React.FC<DashboardProps> = ({ calendars, onCreateClick, onSelectCalendar, onDeleteCalendar, userCoins, maxCoins }) => {
  const totalPosts = calendars.reduce((acc, cal) => acc + cal.posts.length, 0);
  const activityData = generateActivityData(calendars);
  
  // Calculate real credit percentage based on capacity
  const creditPercentage = Math.min(Math.round((userCoins / maxCoins) * 100), 100);

  return (
    <div className="space-y-12 animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-5xl font-black text-slate-900 tracking-tight">Overview</h1>
          <p className="text-slate-500 mt-1 font-medium text-lg">Your strategy command center is ready.</p>
        </div>
        <button onClick={onCreateClick} className="w-full md:w-auto px-10 py-5 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl flex items-center justify-center gap-2 shadow-xl shadow-indigo-100 transition-all active:scale-95">
          <PlusCircle size={22} /> New Strategy
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl transition-transform group-hover:rotate-6"><CalIcon size={28} /></div>
            <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full border border-indigo-100 uppercase tracking-widest">Strategy</span>
          </div>
          <h3 className="text-6xl font-black text-slate-900">{calendars.length}</h3>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-2">Active Calendars</p>
        </div>
        
        <div className="bg-white p-8 rounded-[32px] border border-slate-200 shadow-sm hover:shadow-md transition-shadow group">
          <div className="flex justify-between items-start mb-6">
            <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl transition-transform group-hover:scale-110"><CheckCircle size={28} /></div>
            <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100 uppercase tracking-widest">AI Output</span>
          </div>
          <h3 className="text-6xl font-black text-slate-900">{totalPosts}</h3>
          <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mt-2">Generated Posts</p>
        </div>

        {/* REFINED CREDIT STATUS CARD */}
        <div className="bg-slate-900 p-8 rounded-[40px] text-white shadow-2xl shadow-indigo-100/20 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/10 blur-3xl rounded-full -mr-10 -mt-10"></div>
          
          <div className="flex justify-between items-start mb-6 relative z-10">
            <div className="p-3 bg-white/5 rounded-2xl text-white group-hover:bg-indigo-600/20 transition-colors"><Wallet size={28} /></div>
            <span className="text-[10px] font-black bg-indigo-600 px-4 py-2 rounded-full uppercase tracking-widest shadow-lg shadow-indigo-600/20">Premium Power</span>
          </div>
          
          <div className="flex flex-col relative z-10">
            <div className="flex items-baseline gap-2">
              <h3 className="text-7xl font-black tracking-tighter">{creditPercentage}%</h3>
              <span className="text-xs font-black opacity-40 uppercase tracking-[0.2em]">Credits</span>
            </div>
            {/* REMOVED 500/1000 FRACTION AS REQUESTED */}
            <p className="text-sm font-black text-indigo-400 uppercase tracking-widest mt-2 flex items-center gap-2">
              <Zap size={14} fill="currentColor" /> {userCoins.toLocaleString()} Coins Available
            </p>
          </div>
          
          <div className="w-full bg-white/5 rounded-full h-3.5 overflow-hidden mt-8 relative z-10 border border-white/5">
            <div 
              className="bg-gradient-to-r from-indigo-600 to-indigo-400 h-full transition-all duration-1000 ease-out rounded-full shadow-[0_0_15px_rgba(99,102,241,0.5)]" 
              style={{ width: `${creditPercentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 bg-white p-10 rounded-[40px] border border-slate-200 shadow-sm">
          <h2 className="text-2xl font-black text-slate-900 mb-8 tracking-tight">Strategy Heatmap</h2>
          <div className="flex flex-wrap gap-2">
            {activityData.map((item, i) => (
              <div 
                key={i}
                title={`${item.count} posts on ${item.date}`}
                className={`w-4 h-4 rounded-md transition-all hover:scale-125 hover:z-10 ${
                  item.level === 0 ? 'bg-slate-100' :
                  item.level === 1 ? 'bg-indigo-100' :
                  item.level === 2 ? 'bg-indigo-300' :
                  item.level === 3 ? 'bg-indigo-500' :
                  'bg-indigo-700'
                }`}
              />
            ))}
          </div>
          <div className="flex justify-between mt-8 text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">
            <span>Initial Phase</span>
            <span>Scale Ready</span>
          </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Recent Plans</h2>
          <div className="space-y-4">
            {calendars.length === 0 ? (
                <div className="bg-slate-50 p-12 rounded-[32px] border-2 border-dashed border-slate-200 text-center flex flex-col items-center justify-center">
                  <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">Empty Portfolio</p>
                  <button onClick={onCreateClick} className="mt-4 text-indigo-600 font-black text-sm uppercase tracking-widest underline underline-offset-8 decoration-2">Draft One Now</button>
                </div>
            ) : (
              <div className="space-y-4">
                {calendars.slice(0, 5).map(cal => (
                  <div 
                    key={cal.id} 
                    onClick={() => onSelectCalendar(cal.id)}
                    className="group bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-indigo-400 hover:shadow-lg cursor-pointer transition-all flex justify-between items-center"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-indigo-600 group-hover:text-white transition-all shadow-sm">
                        <Zap size={20} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 text-base leading-none mb-1">{cal.name}</h3>
                        <p className="text-[10px] text-slate-400 font-black uppercase tracking-widest">{cal.posts.length} Strategy Items</p>
                      </div>
                    </div>
                    <button onClick={(e) => { e.stopPropagation(); onDeleteCalendar(cal.id); }} className="p-2 text-slate-300 hover:text-rose-500 transition-colors">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
