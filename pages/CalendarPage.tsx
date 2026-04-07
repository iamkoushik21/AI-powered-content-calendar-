
import React, { useState } from 'react';
import { Calendar, CalendarPost, Platform } from '../types';
import { ArrowLeft, LayoutGrid, List, Kanban, Sparkles, Loader2, Plus, Calendar as CalendarIcon, Settings, ChevronLeft, ChevronRight, Wand2 } from 'lucide-react';
import { PostCard } from '../components/PostCard';
import { PostEditorModal } from '../components/PostEditorModal';

interface CalendarPageProps {
  calendar: Calendar;
  onBack: () => void;
  onUpdateCalendar: (updated: Calendar) => void;
  onExtendCalendar: () => void;
  isExtending: boolean;
  coinBalance: number;
}

export const CalendarPage: React.FC<CalendarPageProps> = ({ 
  calendar, 
  onBack, 
  onUpdateCalendar, 
  onExtendCalendar, 
  isExtending,
  coinBalance 
}) => {
  const [viewMode, setViewMode] = useState<'month' | 'list' | 'kanban'>('month');
  const [selectedPost, setSelectedPost] = useState<CalendarPost | null>(null);

  const getPostsByDate = (dateStr: string) => {
    return calendar.posts.filter(p => p.date === dateStr);
  };

  const handleCreateManualPost = (date: string) => {
    const newPost: CalendarPost = {
      id: Math.random().toString(36).substr(2, 9),
      date: date,
      platform: calendar.platform_preference[0] || 'YouTube',
      title: 'New Content Idea',
      short_script: '',
      caption: '',
      hashtags: [],
      thumbnail_prompt: '',
      post_time: '10:00 AM',
      status: 'Draft'
    };
    
    onUpdateCalendar({
      ...calendar,
      posts: [...calendar.posts, newPost]
    });
    setSelectedPost(newPost);
  };

  const handlePostUpdate = (updatedPost: CalendarPost) => {
    const updatedPosts = calendar.posts.map(p => p.id === updatedPost.id ? updatedPost : p);
    onUpdateCalendar({ ...calendar, posts: updatedPosts });
  };

  const EXTEND_COST = 20;
  const isBalanceLow = coinBalance < EXTEND_COST;

  return (
    <div className="h-full flex flex-col animate-fade-in space-y-4 md:space-y-6 pb-4">
      {/* 
        WORKSPACES HEADER 
      */}
      <div className="bg-white p-4 md:p-6 rounded-[24px] md:rounded-[40px] border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
        <div className="flex items-center gap-3 md:gap-5 min-w-0">
          <button 
            onClick={onBack} 
            className="p-3 md:p-4 bg-slate-50 border border-slate-100 hover:bg-indigo-600 hover:text-white rounded-2xl transition-all shadow-sm active:scale-95 shrink-0"
          >
            <ArrowLeft size={18} className="md:w-5" strokeWidth={3} />
          </button>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-lg md:text-2xl font-black text-slate-900 tracking-tighter truncate leading-tight">
                {calendar.name}
              </h1>
              <span className="bg-emerald-500 text-white text-[7px] md:text-[9px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest shadow-md shrink-0">Manual + AI</span>
            </div>
            <p className="text-[9px] md:text-[10px] font-black text-slate-400 uppercase tracking-widest truncate mt-0.5">
              Target: {calendar.niche} • {calendar.posts.length} Strategy Nodes
            </p>
          </div>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3">
          {/* VIEW TOGGLE */}
          <div className="flex w-full sm:w-auto bg-slate-100 p-1 rounded-2xl border border-slate-200">
            {[
              { id: 'month', icon: LayoutGrid, label: 'Grid' },
              { id: 'list', icon: List, label: 'Feed' },
              { id: 'kanban', icon: Kanban, label: 'Flow' }
            ].map((view) => (
              <button 
                key={view.id}
                onClick={() => setViewMode(view.id as any)}
                className={`flex-1 flex items-center justify-center gap-2 px-3 md:px-5 py-2.5 rounded-xl transition-all text-[9px] md:text-[10px] font-black uppercase tracking-widest ${viewMode === view.id ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500 hover:text-slate-800'}`}
              >
                <view.icon size={14} className="md:w-4" /> <span>{view.label}</span>
              </button>
            ))}
          </div>

          {/* AI POWER UP - PREMIUM ACTION */}
          <button 
            onClick={onExtendCalendar}
            disabled={isExtending}
            className={`w-full sm:w-auto px-6 py-3.5 rounded-2xl font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 disabled:opacity-50 group border ${
              isBalanceLow && !isExtending ? 'bg-slate-100 text-slate-300 border-slate-200' : 'bg-indigo-600 text-white border-indigo-500 hover:bg-indigo-700 shadow-indigo-200'
            }`}
          >
            {isExtending ? <Loader2 size={16} className="animate-spin" /> : <Wand2 size={16} className="group-hover:rotate-12 transition-transform" />}
            <div className="flex flex-col items-start leading-none text-left">
              <span className="text-[10px] md:text-xs">AI Power-Up</span>
              {!isExtending && <span className="text-[7px] opacity-60">7 Days • {EXTEND_COST} Coins</span>}
            </div>
          </button>
        </div>
      </div>

      {/* CONTENT CANVAS */}
      <div className="flex-1 min-h-[500px] overflow-hidden bg-white rounded-[32px] md:rounded-[48px] border border-slate-200 shadow-sm relative flex flex-col">
        
        {viewMode === 'list' && (
          <div className="flex-1 overflow-y-auto custom-scrollbar divide-y divide-slate-50">
            {calendar.posts.length === 0 ? (
               <div className="flex flex-col items-center justify-center h-full p-20 text-center space-y-4">
                  <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                    <List size={32} />
                  </div>
                  <p className="text-sm font-black text-slate-400 uppercase tracking-widest">No strategies found. Tap "Grid" to start planning manually.</p>
               </div>
            ) : (
              calendar.posts.sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime()).map(post => (
                <PostCard key={post.id} post={post} viewMode="list" onClick={() => setSelectedPost(post)} />
              ))
            )}
          </div>
        )}

        {viewMode === 'month' && (
          <div className="flex flex-col h-full overflow-hidden">
            <div className="overflow-x-auto flex-1 custom-scrollbar -webkit-overflow-scrolling-touch">
              <div className="min-w-[800px] md:min-w-0 h-full flex flex-col">
                {/* STICKY HEADER */}
                <div className="grid grid-cols-7 bg-slate-50/90 backdrop-blur-md border-b border-slate-200 sticky top-0 z-20">
                  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                    <div key={day} className="py-4 text-[10px] font-black text-center text-slate-400 uppercase tracking-[0.3em]">
                      {day}
                    </div>
                  ))}
                </div>
                
                {/* CALENDAR TILES */}
                <div className="grid grid-cols-7 flex-1 bg-slate-100 gap-px">
                  {Array.from({ length: 35 }).map((_, i) => {
                    const today = new Date();
                    const cellDate = new Date(today);
                    cellDate.setDate(today.getDate() + i);
                    const dateStr = cellDate.toISOString().split('T')[0];
                    const posts = getPostsByDate(dateStr);
                    const isToday = i === 0;

                    return (
                      <div key={i} className={`bg-white min-h-[140px] md:min-h-[160px] p-2 md:p-3 hover:bg-slate-50/50 transition-all group flex flex-col relative ${isToday ? 'bg-indigo-50/10' : ''}`}>
                        <div className="flex justify-between items-start mb-2">
                           <span className={`text-[10px] md:text-xs font-black w-6 h-6 md:w-7 md:h-7 flex items-center justify-center rounded-lg transition-all ${isToday ? "bg-indigo-600 text-white shadow-lg" : "text-slate-300 group-hover:text-slate-900"}`}>
                             {cellDate.getDate()}
                           </span>
                           {/* MANUAL ADD BUTTON ALWAYS VISIBLE ON HOVER */}
                           <button 
                             onClick={() => handleCreateManualPost(dateStr)}
                             className="opacity-0 group-hover:opacity-100 p-1.5 bg-slate-900 text-white rounded-lg transition-all hover:scale-110 active:scale-90 shadow-md"
                             title="Manual Add Node"
                           >
                             <Plus size={14} />
                           </button>
                        </div>
                        
                        <div className="flex-1 space-y-1.5 overflow-hidden">
                          {posts.map(post => (
                            <PostCard key={post.id} post={post} viewMode="month" onClick={() => setSelectedPost(post)} />
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {viewMode === 'kanban' && (
          <div className="flex-1 overflow-x-auto p-4 md:p-10 custom-scrollbar bg-slate-50/30">
            <div className="flex gap-4 md:gap-8 h-full min-w-max">
              {['Draft', 'Review', 'Scheduled', 'Posted'].map((status, idx) => {
                const columnPosts = calendar.posts.filter(p => p.status === status);
                return (
                  <div key={status} className="w-72 md:w-80 flex flex-col h-full">
                    <div className="flex items-center justify-between mb-6 px-2">
                      <div className="flex items-center gap-2.5">
                        <div className={`w-2.5 h-2.5 rounded-full ${
                          idx === 0 ? 'bg-slate-400' : 
                          idx === 1 ? 'bg-orange-400' : 
                          idx === 2 ? 'bg-indigo-600' : 'bg-emerald-500'
                        } shadow-sm`}></div>
                        <h3 className="text-[10px] md:text-xs font-black text-slate-900 uppercase tracking-widest">{status}</h3>
                      </div>
                      <span className="text-[9px] font-black text-slate-400 bg-white border border-slate-100 px-2 py-1 rounded-lg">
                        {columnPosts.length}
                      </span>
                    </div>
                    
                    <div className="flex-1 overflow-y-auto no-scrollbar space-y-4 pb-10">
                      {columnPosts.map(post => (
                        <PostCard key={post.id} post={post} viewMode="kanban" onClick={() => setSelectedPost(post)} />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {selectedPost && (
        <PostEditorModal 
          post={selectedPost} 
          isOpen={!!selectedPost} 
          onClose={() => setSelectedPost(null)} 
          onUpdate={handlePostUpdate}
          calendarNiche={calendar.niche}
        />
      )}
    </div>
  );
};
