
import React, { useState, useEffect } from 'react';
import { CalendarPost, PostStatus, Platform } from '../types';
import { X, RefreshCw, Copy, Check, Image as ImageIcon, Hash, ChevronDown, MessageSquare, FileText, Zap, Save, ArrowRight, Globe, Plus } from 'lucide-react';
import { regeneratePostField } from '../services/geminiService';

interface PostEditorModalProps {
  post: CalendarPost;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (updatedPost: CalendarPost) => void;
  calendarNiche: string;
}

const statusOptions: { label: PostStatus; color: string; dot: string }[] = [
  { label: 'Draft', color: 'text-slate-400', dot: 'bg-slate-400' },
  { label: 'Review', color: 'text-orange-500', dot: 'bg-orange-500' },
  { label: 'Scheduled', color: 'text-indigo-600', dot: 'bg-indigo-600' },
  { label: 'Posted', color: 'text-emerald-600', dot: 'bg-emerald-600' },
];

const platformOptions: Platform[] = ['YouTube', 'Instagram', 'LinkedIn', 'TikTok', 'Twitter', 'Facebook'];

export const PostEditorModal: React.FC<PostEditorModalProps> = ({ post, isOpen, onClose, onUpdate, calendarNiche }) => {
  const [editedPost, setEditedPost] = useState<CalendarPost>(post);
  const [isRegenerating, setIsRegenerating] = useState<string | null>(null);
  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [isPlatformOpen, setIsPlatformOpen] = useState(false);
  const [copiedTags, setCopiedTags] = useState(false);
  const [tempUrl, setTempUrl] = useState('');

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setEditedPost(post);
      setTempUrl(post.thumbnail_url || '');
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => { document.body.style.overflow = 'unset'; };
  }, [post, isOpen]);

  if (!isOpen) return null;

  const handleRegenerate = async (field: keyof CalendarPost) => {
    setIsRegenerating(field);
    const context = `Platform: ${editedPost.platform}, Context: ${calendarNiche}`;
    const newValue = await regeneratePostField(String(editedPost[field]), field, context);
    setEditedPost({ ...editedPost, [field]: newValue });
    setIsRegenerating(null);
  };

  const handleSave = () => {
    onUpdate(editedPost);
    onClose();
  };

  const handleSyncAsset = () => {
    if (tempUrl.trim()) {
      setEditedPost({ ...editedPost, thumbnail_url: tempUrl.trim() });
    }
  };

  const copyAllHashtags = () => {
    if (editedPost.hashtags.length === 0) return;
    const tags = editedPost.hashtags.map(t => t.startsWith('#') ? t : `#${t}`).join(' ');
    navigator.clipboard.writeText(tags);
    setCopiedTags(true);
    setTimeout(() => setCopiedTags(false), 2000);
  };

  const currentStatus = statusOptions.find(s => s.label === editedPost.status) || statusOptions[0];

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 md:p-10 animate-fade-in overflow-hidden">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md" onClick={onClose} />
      
      {/* Modal Container */}
      <div className="relative bg-white w-full max-w-5xl h-full max-h-[850px] rounded-[40px] shadow-[0_40px_100px_-15px_rgba(0,0,0,0.3)] overflow-hidden flex flex-col animate-modal-pop border border-slate-100">
        
        {/* Header */}
        <div className="px-6 py-5 md:px-10 md:py-8 flex justify-between items-center bg-white shrink-0 z-30">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-[#515ada] text-white rounded-[18px] flex items-center justify-center shadow-lg shadow-indigo-100/50">
              <Zap size={22} fill="currentColor" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl md:text-2xl font-black text-[#1d2744] tracking-tight leading-none">Post Editor</h2>
                <div className="relative">
                  <button 
                    onClick={() => setIsPlatformOpen(!isPlatformOpen)}
                    className="text-[9px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl bg-slate-50 text-[#515ada] flex items-center gap-2 border border-slate-100 hover:bg-slate-100 transition-all"
                  >
                    {editedPost.platform} <ChevronDown size={12} className={isPlatformOpen ? 'rotate-180 transition-transform' : 'transition-transform'} />
                  </button>
                  {isPlatformOpen && (
                    <div className="absolute top-full left-0 mt-2 bg-white border border-slate-100 shadow-2xl rounded-2xl p-2 z-[100] w-40 animate-modal-pop">
                      {platformOptions.map(p => (
                        <button key={p} onClick={() => { setEditedPost({...editedPost, platform: p}); setIsPlatformOpen(false); }} className="w-full px-4 py-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:bg-indigo-50 hover:text-indigo-600 rounded-lg text-left">{p}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-1.5 flex items-center gap-1.5">
                <Globe size={11} className="text-[#515ada]" /> {calendarNiche} Strategy Node
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <button onClick={handleSave} className="hidden sm:flex px-7 py-3.5 bg-[#515ada] hover:bg-[#434ac2] text-white rounded-[18px] font-black text-[11px] uppercase tracking-widest shadow-xl shadow-indigo-100 transition-all items-center gap-2 active:scale-95">
              <Save size={16} /> Save Changes
            </button>
            <button onClick={onClose} className="p-3.5 bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-2xl transition-all border border-slate-100 active:scale-90">
               <X size={20} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto custom-scrollbar px-6 py-4 md:px-12 md:py-6">
          <div className="max-w-4xl mx-auto space-y-10 md:space-y-12">
            
            {/* Viral Title */}
            <div className="space-y-3">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Viral Title</label>
              <div className="relative">
                <textarea 
                  rows={2}
                  value={editedPost.title}
                  onChange={(e) => setEditedPost({...editedPost, title: e.target.value})}
                  className="w-full bg-[#f8fafc] border border-[#f1f5f9] p-6 md:p-8 rounded-[28px] outline-none font-bold text-[#1d2744] text-lg md:text-xl focus:bg-white focus:border-indigo-600/10 transition-all shadow-inner resize-none"
                  placeholder="Enter headline..."
                />
                <div className="absolute right-6 bottom-4 text-[9px] font-black text-slate-300 uppercase tracking-widest">
                  {editedPost.title.length} / 500
                </div>
              </div>
            </div>

            {/* Script & Caption Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2 text-slate-400 uppercase text-[10px] font-black tracking-[0.2em]">
                    <FileText size={16} className="text-slate-300" /> Scrit / Flow
                  </div>
                  <button onClick={() => handleRegenerate('short_script')} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-300 hover:text-indigo-600 transition-colors">
                    <RefreshCw size={14} className={isRegenerating === 'short_script' ? 'animate-spin' : ''} />
                  </button>
                </div>
                <textarea 
                  rows={6}
                  value={editedPost.short_script}
                  onChange={(e) => setEditedPost({...editedPost, short_script: e.target.value})}
                  className="w-full bg-white border border-slate-100 rounded-[32px] p-6 md:p-8 outline-none text-slate-700 text-sm font-bold leading-relaxed resize-none focus:border-indigo-600/20 transition-all shadow-sm placeholder:text-slate-300"
                  placeholder="Outline content flow..."
                />
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2 text-slate-400 uppercase text-[10px] font-black tracking-[0.2em]">
                    <MessageSquare size={16} className="text-slate-300" /> Social Caption
                  </div>
                  <button onClick={() => handleRegenerate('caption')} className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-300 hover:text-indigo-600 transition-colors">
                    <RefreshCw size={14} className={isRegenerating === 'caption' ? 'animate-spin' : ''} />
                  </button>
                </div>
                <div className="relative">
                  <textarea 
                    rows={6}
                    value={editedPost.caption}
                    onChange={(e) => setEditedPost({...editedPost, caption: e.target.value})}
                    className="w-full bg-white border border-slate-100 rounded-[32px] p-6 md:p-8 outline-none text-slate-600 text-sm font-medium leading-relaxed resize-none focus:border-indigo-600/20 transition-all shadow-sm placeholder:text-slate-300"
                    placeholder="Write your caption..."
                  />
                  <div className="absolute right-6 bottom-6 text-[9px] font-black text-slate-300 uppercase tracking-widest">
                    {editedPost.caption.length} / 150
                  </div>
                </div>
              </div>
            </div>

            {/* Asset Node & Keyword Vault */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-10">
              {/* Asset Node (Dark Card) */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-400 uppercase text-[10px] font-black tracking-[0.2em] px-1">
                  <ImageIcon size={16} className="text-slate-300" /> Asset Node
                </div>
                <div className="bg-[#1e2330] rounded-[32px] p-8 md:p-10 shadow-2xl relative overflow-hidden border border-white/5">
                  <div className="flex justify-between items-center mb-6">
                    <label className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Asset URL</label>
                    <button onClick={() => setTempUrl('')} className="text-[9px] font-black text-white/40 uppercase tracking-widest hover:text-white transition-colors">+ Add Link</button>
                  </div>
                  <input 
                    type="text" 
                    value={tempUrl}
                    onChange={(e) => setTempUrl(e.target.value)}
                    className="w-full bg-[#121620] border border-white/10 rounded-xl p-4.5 text-white text-xs font-bold outline-none mb-6 focus:border-indigo-500 transition-all shadow-inner"
                    placeholder="https://yourlink.com/image.png"
                  />
                  <button 
                    onClick={handleSyncAsset}
                    className="w-full py-4.5 bg-[#515ada] hover:bg-[#434ac2] text-white rounded-xl font-black text-[11px] uppercase tracking-widest shadow-xl transition-all flex items-center justify-center gap-2 active:scale-95"
                  >
                    Link File
                  </button>
                </div>
              </div>

              {/* Keyword Vault */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-slate-400 uppercase text-[10px] font-black tracking-[0.2em] px-1">
                  <Hash size={16} className="text-slate-300 rotate-12" /> Keyword Vault
                </div>
                <div className="bg-[#f8fafc] border border-slate-100 rounded-[32px] p-8 md:p-10 min-h-[220px] flex flex-col shadow-inner">
                  <div className="flex items-center gap-3 mb-6">
                    <span className="text-slate-300"><Plus size={16} /></span>
                    <input 
                      onKeyDown={(e) => { 
                        if (e.key === 'Enter') {
                          const val = e.currentTarget.value.trim().replace('#', '');
                          if (val) setEditedPost({...editedPost, hashtags: [...editedPost.hashtags, val]});
                          e.currentTarget.value = '';
                        }
                      }}
                      placeholder="Add Tag..."
                      className="bg-transparent border-none p-0 text-sm font-bold text-slate-900 outline-none focus:ring-0 placeholder:text-slate-300"
                    />
                  </div>
                  <div className="flex flex-wrap gap-2.5 flex-1 content-start">
                    {editedPost.hashtags.map((tag, i) => (
                      <div key={i} className="flex items-center gap-2 bg-white text-slate-600 px-4 py-2.5 rounded-xl text-[10px] font-bold border border-slate-200 shadow-sm hover:border-indigo-200 transition-all">
                        <span className="text-slate-400 font-medium">#</span>{tag}
                        <button onClick={() => setEditedPost({...editedPost, hashtags: editedPost.hashtags.filter((_, idx) => idx !== i)})} className="text-slate-300 hover:text-rose-500 p-0.5"><X size={12} /></button>
                      </div>
                    ))}
                    {editedPost.hashtags.length === 0 && (
                      <>
                        <div className="bg-white text-slate-400 px-4 py-2.5 rounded-xl text-[10px] font-bold border border-slate-100 shadow-sm opacity-50"># Content</div>
                        <div className="bg-white text-slate-400 px-4 py-2.5 rounded-xl text-[10px] font-bold border border-slate-100 shadow-sm opacity-50"># Marketing</div>
                      </>
                    )}
                  </div>
                  <div className="pt-8 flex justify-end">
                    <button 
                      onClick={copyAllHashtags}
                      className={`px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all flex items-center gap-2 ${copiedTags ? 'bg-emerald-500 text-white shadow-emerald-100' : 'bg-[#1d2744] text-white hover:bg-[#515ada] shadow-lg'}`}
                    >
                      {copiedTags ? <Check size={14} /> : <Copy size={14} />} {copiedTags ? 'Copied' : 'Copy Hub'}
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="h-10 shrink-0" />
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-6 md:px-10 md:py-8 border-t border-slate-100 bg-white flex flex-col sm:flex-row justify-between items-center shrink-0 gap-6 z-20">
           <div className="relative w-full sm:w-auto">
             <button 
               onClick={() => setIsStatusOpen(!isStatusOpen)} 
               className={`w-full sm:w-auto flex items-center justify-between gap-10 bg-slate-50 border border-slate-200 px-6 py-3.5 rounded-2xl transition-all hover:bg-white hover:shadow-xl active:scale-95`}
             >
                <div className="flex items-center gap-3">
                  <div className={`w-2 h-2 rounded-full ${currentStatus.dot} shadow-sm`}></div>
                  <span className={`text-[10px] font-black uppercase tracking-widest ${currentStatus.color}`}>{currentStatus.label}</span>
                </div>
                <ChevronDown size={18} className={`transition-transform duration-300 text-slate-300 ${isStatusOpen ? 'rotate-180' : ''}`} />
             </button>
             
             {isStatusOpen && (
               <div className="absolute bottom-full left-0 mb-3 w-full sm:w-60 bg-white border border-slate-100 rounded-2xl shadow-2xl p-2 z-[200] animate-modal-pop">
                  {statusOptions.map((opt) => (
                    <button 
                      key={opt.label} 
                      onClick={() => { setEditedPost({...editedPost, status: opt.label}); setIsStatusOpen(false); }} 
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left hover:bg-slate-50 transition-colors ${editedPost.status === opt.label ? 'bg-indigo-50 text-indigo-700 font-bold' : 'text-slate-500'}`}
                    >
                      <div className={`w-2 h-2 rounded-full ${opt.dot}`}></div>
                      <span className="text-[10px] font-black uppercase tracking-widest">{opt.label}</span>
                    </button>
                  ))}
               </div>
             )}
           </div>
           
           <div className="flex items-center gap-10 w-full sm:w-auto">
              <button onClick={onClose} className="flex-1 sm:flex-none text-slate-400 font-black text-[11px] uppercase tracking-widest hover:text-slate-900 transition-colors">Discard</button>
              <button 
                onClick={handleSave} 
                className="flex-[2] sm:flex-none px-12 py-5 bg-[#1d2744] text-white rounded-[20px] font-black text-xs uppercase tracking-widest shadow-2xl active:scale-95 hover:bg-[#515ada] transition-all flex items-center justify-center gap-4 group"
              >
                Sync Strategy <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              </button>
           </div>
        </div>
      </div>
    </div>
  );
};
