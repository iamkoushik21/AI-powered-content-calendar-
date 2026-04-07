
import React from 'react';
import { CalendarPost, Platform } from '../types';
import { Youtube, Instagram, Linkedin, Twitter, Video, CalendarClock, MoreHorizontal, Facebook, ArrowRight } from 'lucide-react';

interface PostCardProps {
  post: CalendarPost;
  viewMode: 'month' | 'list' | 'kanban';
  onClick: () => void;
}

const getPlatformConfig = (platform: Platform) => {
  switch (platform) {
    case 'YouTube': return { icon: <Youtube size={14} />, bg: 'bg-red-500', text: 'text-red-500', label: 'YouTube' };
    case 'Instagram': return { icon: <Instagram size={14} />, bg: 'bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-500', text: 'text-pink-500', label: 'Instagram' };
    case 'LinkedIn': return { icon: <Linkedin size={14} />, bg: 'bg-blue-600', text: 'text-blue-600', label: 'LinkedIn' };
    case 'Facebook': return { icon: <Facebook size={14} />, bg: 'bg-blue-700', text: 'text-blue-700', label: 'Facebook' };
    case 'TikTok': return { icon: <Video size={14} />, bg: 'bg-slate-900', text: 'text-slate-900', label: 'TikTok' };
    case 'Twitter': return { icon: <Twitter size={14} />, bg: 'bg-sky-500', text: 'text-sky-500', label: 'Twitter' };
    default: return { icon: null, bg: 'bg-slate-400', text: 'text-slate-400', label: platform };
  }
};

export const PostCard: React.FC<PostCardProps> = ({ post, viewMode, onClick }) => {
  const config = getPlatformConfig(post.platform);

  if (viewMode === 'month') {
    return (
      <div 
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        className="group relative flex items-center gap-1 md:gap-2 p-1 md:p-1.5 bg-slate-50 hover:bg-indigo-600 rounded-lg md:rounded-xl transition-all cursor-pointer border border-slate-100 hover:border-indigo-500 shadow-sm active:scale-95"
      >
        <div className={`w-4 h-4 md:w-6 md:h-6 rounded-md flex items-center justify-center shrink-0 text-white ${config.bg} shadow-sm group-hover:bg-white group-hover:text-indigo-600 transition-colors`}>
          <span className="scale-[0.7] md:scale-100">{config.icon}</span>
        </div>
        <span className="flex-1 truncate text-[8px] md:text-[10px] font-black uppercase tracking-tight text-slate-800 group-hover:text-white transition-colors">
          {post.title}
        </span>
      </div>
    );
  }

  if (viewMode === 'kanban') {
    return (
      <div 
        onClick={onClick}
        className="bg-white p-4 md:p-6 rounded-[24px] md:rounded-[32px] border border-slate-200 shadow-sm hover:shadow-xl hover:-translate-y-1 cursor-pointer transition-all mb-4 group relative overflow-hidden"
      >
        <div className={`absolute top-0 left-0 w-full h-1 ${config.bg}`}></div>
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-center gap-2">
            <div className={`w-6 h-6 md:w-8 md:h-8 rounded-lg md:rounded-xl flex items-center justify-center text-white ${config.bg} shadow-md`}>
              {config.icon}
            </div>
            <span className={`text-[8px] md:text-[9px] font-black uppercase tracking-widest ${config.text}`}>{config.label}</span>
          </div>
          <button className="text-slate-300 hover:text-slate-600 p-1"><MoreHorizontal size={16} /></button>
        </div>
        <h4 className="text-xs md:text-base font-black text-slate-900 mb-4 line-clamp-2 leading-tight group-hover:text-indigo-600 transition-colors">{post.title}</h4>
        <div className="flex justify-between items-center pt-3 border-t border-slate-50">
           <div className="flex items-center gap-1.5 text-[8px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest">
             <CalendarClock size={12} className="text-slate-300 md:w-[14px]" /> {post.post_time}
           </div>
           <div className="p-1 md:p-1.5 bg-slate-50 text-slate-400 rounded-lg group-hover:bg-indigo-50 group-hover:text-indigo-600 transition-colors">
             <ArrowRight size={14} />
           </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={onClick}
      className="group flex items-center gap-3 md:gap-6 bg-white p-4 md:p-6 hover:bg-indigo-50/20 transition-all cursor-pointer border-b border-slate-50 last:border-0 relative"
    >
      <div className="w-10 md:w-16 flex flex-col items-center border-r border-slate-50 pr-3 md:pr-6 shrink-0">
        <span className="text-[7px] md:text-[9px] font-black text-slate-400 uppercase tracking-widest">{new Date(post.date).toLocaleDateString('en-US', { weekday: 'short' })}</span>
        <span className="text-lg md:text-2xl font-black text-slate-900 tracking-tighter leading-none mt-1">{new Date(post.date).getDate()}</span>
      </div>
      <div className={`w-8 h-8 md:w-12 md:h-12 rounded-xl flex items-center justify-center shrink-0 text-white ${config.bg} shadow-lg shadow-indigo-100 group-hover:scale-110 transition-transform`}>
        {config.icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className={`text-[7px] md:text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border ${config.text} border-current opacity-60`}>{config.label}</span>
          <span className="text-[7px] md:text-[8px] font-black text-slate-300 uppercase tracking-widest">• {post.post_time}</span>
        </div>
        <h4 className="text-xs md:text-lg font-black text-slate-900 truncate group-hover:text-indigo-600 transition-colors tracking-tight">{post.title}</h4>
      </div>
      <div className="hidden sm:flex shrink-0">
        <div className={`text-[8px] md:text-[9px] px-3 py-1.5 rounded-full font-black uppercase tracking-widest ${
          post.status === 'Posted' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' :
          post.status === 'Scheduled' ? 'bg-indigo-50 text-indigo-600 border border-indigo-100' :
          'bg-slate-100 text-slate-500 border border-slate-200'
        }`}>
            {post.status}
        </div>
      </div>
    </div>
  );
};
