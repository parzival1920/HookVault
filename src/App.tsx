import { useState, useEffect, useMemo, FormEvent } from 'react';
import { Hook, supabase } from './lib/supabase';
import * as hooksService from './services/hooksService';
import { HookCard } from './components/HookCard';
import { Search, Plus, X, Loader2, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  // Form state
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Hook');
  const [tagsInput, setTagsInput] = useState('');
  
  // Edit state
  const [editingHook, setEditingHook] = useState<Hook | null>(null);
  
  // List state
  const [hooks, setHooks] = useState<Hook[]>([]);
  
  // Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  
  // UI state
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isConfigured = !!supabase;

  // Load hooks on mount
  useEffect(() => {
    if (isConfigured) {
      loadHooks();
    } else {
      setLoading(false);
    }
  }, [isConfigured]);

  const loadHooks = async () => {
    try {
      setLoading(true);
      const data = await hooksService.getAllHooks();
      setHooks(data);
      setError('');
    } catch (err) {
      setError('Failed to load hooks. Please check your Supabase configuration.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredHooks = useMemo(() => {
    let filtered = [...hooks];

    // Filter by category
    if (filterCategory) {
      filtered = filtered.filter(h => h.category === filterCategory);
    }

    // Filter by search query
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(h => 
        h.title.toLowerCase().includes(query) ||
        h.content.toLowerCase().includes(query) ||
        h.tags.some(t => t.toLowerCase().includes(query))
      );
    }

    return filtered;
  }, [hooks, searchQuery, filterCategory]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    setSaving(true);
    setError('');

    try {
      const tags = tagsInput
        .split(',')
        .map(t => t.trim())
        .filter(Boolean);

      if (editingHook) {
        // Update existing
        await hooksService.updateHook({
          id: editingHook.id,
          title: title.trim(),
          content: content.trim(),
          category,
          tags
        });
      } else {
        // Create new
        await hooksService.createHook({
          title: title.trim(),
          content: content.trim(),
          category,
          tags
        });
      }

      // Reload hooks
      await loadHooks();

      // Clear form
      resetForm();

    } catch (err) {
      setError('Failed to save hook. Ensure your database table is set up correctly.');
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (hook: Hook) => {
    setEditingHook(hook);
    setTitle(hook.title);
    setContent(hook.content);
    setCategory(hook.category);
    setTagsInput(hook.tags.join(', '));
    
    // Scroll to form
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    resetForm();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this hook?')) return;

    try {
      await hooksService.deleteHook(id);
      await loadHooks();
    } catch (err) {
      setError('Failed to delete hook');
      console.error(err);
    }
  };

  const resetForm = () => {
    setTitle('');
    setContent('');
    setCategory('Hook');
    setTagsInput('');
    setEditingHook(null);
  };

  if (!isConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#0A0A0A]">
        <div className="max-w-md w-full bg-[#1A1A1A] border border-[#2A2A2A] p-8 text-center">
          <AlertCircle className="mx-auto mb-4 text-[#2E5CFF]" size={48} />
          <h1 className="text-2xl font-bold mb-4">Configuration Required</h1>
          <p className="text-[#A0A0A0] mb-6">
            Please set <code className="bg-[#141414] px-1 text-[#FAFAFA]">VITE_SUPABASE_URL</code> and <code className="bg-[#141414] px-1 text-[#FAFAFA]">VITE_SUPABASE_ANON_KEY</code> in your environment variables to use HookVault.
          </p>
          <div className="text-left text-sm bg-[#141414] p-4 border border-[#2A2A2A] text-[#A0A0A0]">
            <p className="font-bold mb-2 text-[#FAFAFA]">Setup Steps:</p>
            <ol className="list-decimal ml-4 space-y-1">
              <li>Create a Supabase project</li>
              <li>Run the SQL provided in the SOP</li>
              <li>Copy API credentials to .env</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] py-12 px-6">
      {/* Hero Section */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-16"
      >
        <h1 className="font-serif italic text-7xl font-black text-[#FAFAFA] mb-4 tracking-tighter">
          HookVault
        </h1>
        <p className="text-[#A0A0A0] text-lg max-w-md mx-auto mb-8 font-medium">
          Your personal library for hooks, scripts, and creative content.
        </p>
        <div className="w-24 h-1 bg-[#2E5CFF] mx-auto" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 max-w-7xl mx-auto">
        {/* Left Panel (Form) */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-5"
        >
          <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-8 sticky top-8">
            <h2 className="text-[#FAFAFA] text-2xl font-bold mb-8 flex items-center gap-3">
              {editingHook ? 'Edit Hook' : 'Add New Hook'}
              {editingHook && <span className="text-xs font-normal text-[#4A4A4A] uppercase tracking-widest">Editing mode</span>}
            </h2>

            {error && (
              <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 text-red-500 text-sm flex items-center gap-3">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-6">
              {/* Title Input */}
              <div>
                <label className="block text-[#A0A0A0] text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="The Hook that went viral..."
                  className="w-full px-5 py-4 bg-[#141414] border border-[#2A2A2A] text-[#FAFAFA] placeholder-[#4A4A4A] focus:outline-none focus:border-[#2E5CFF] transition-colors"
                />
              </div>

              {/* Content Textarea */}
              <div>
                <label className="block text-[#A0A0A0] text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                  Content
                </label>
                <textarea
                  required
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your creative script here..."
                  rows={8}
                  className="w-full px-5 py-4 bg-[#141414] border border-[#2A2A2A] text-[#FAFAFA] placeholder-[#4A4A4A] resize-none focus:outline-none focus:border-[#2E5CFF] transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Category Dropdown */}
                <div>
                  <label className="block text-[#A0A0A0] text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                    Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-5 py-4 bg-[#141414] border border-[#2A2A2A] text-[#FAFAFA] cursor-pointer focus:outline-none focus:border-[#2E5CFF] appearance-none transition-colors"
                  >
                    <option>Hook</option>
                    <option>Script</option>
                    <option>Rewrite</option>
                    <option>Caption</option>
                    <option>Other</option>
                  </select>
                </div>

                {/* Tags Input */}
                <div>
                  <label className="block text-[#A0A0A0] text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                    Tags
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    placeholder="viral, tiktok, ads"
                    className="w-full px-5 py-4 bg-[#141414] border border-[#2A2A2A] text-[#FAFAFA] placeholder-[#4A4A4A] focus:outline-none focus:border-[#2E5CFF] transition-colors"
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={saving || !title.trim() || !content.trim()}
                  className={`
                    flex-1 py-4 text-xs font-bold uppercase tracking-[0.2em] transition-all flex items-center justify-center gap-2
                    ${saving || !title.trim() || !content.trim()
                      ? 'bg-[#2A2A2A] text-[#4A4A4A] cursor-not-allowed'
                      : 'bg-[#2E5CFF] text-white hover:bg-[#1E4CDF] shadow-lg shadow-[#2E5CFF]/20'
                    }
                  `}
                >
                  {saving ? <Loader2 className="animate-spin" size={16} /> : (editingHook ? 'UPDATE' : 'SAVE')}
                </button>
                
                {editingHook && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="px-8 py-4 bg-transparent border border-[#4A4A4A] text-[#A0A0A0] text-xs font-bold uppercase tracking-[0.2em] hover:border-[#2E5CFF] hover:text-[#2E5CFF] transition-all"
                  >
                    CANCEL
                  </button>
                )}
              </div>
            </form>
          </div>
        </motion.div>

        {/* Right Panel (Hooks List) */}
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-7 space-y-8"
        >
          {/* Search and Filters */}
          <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-6 space-y-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#4A4A4A]" size={18} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, content, or tags..."
                className="w-full pl-12 pr-4 py-4 bg-[#141414] border border-[#2A2A2A] text-[#FAFAFA] placeholder-[#4A4A4A] text-sm focus:outline-none focus:border-[#2E5CFF] transition-colors"
              />
            </div>
            
            <div className="flex flex-wrap gap-3">
              {['', 'Hook', 'Script', 'Rewrite', 'Caption', 'Other'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`
                    px-4 py-2 text-[10px] font-bold uppercase tracking-widest border transition-all
                    ${filterCategory === cat 
                      ? 'bg-[#2E5CFF] border-[#2E5CFF] text-white' 
                      : 'bg-[#141414] border-[#2A2A2A] text-[#4A4A4A] hover:border-[#4A4A4A] hover:text-[#A0A0A0]'
                    }
                  `}
                >
                  {cat === '' ? 'ALL' : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Hooks List */}
          <div className="space-y-4">
            {loading ? (
              <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-20 text-center">
                <Loader2 className="animate-spin mx-auto text-[#2E5CFF] mb-4" size={32} />
                <p className="text-[#4A4A4A] uppercase tracking-widest text-xs font-bold">Loading Vault...</p>
              </div>
            ) : filteredHooks.length === 0 ? (
              <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-20 text-center">
                <Plus className="mx-auto text-[#2A2A2A] mb-4" size={48} />
                <p className="text-[#4A4A4A] uppercase tracking-widest text-xs font-bold">No hooks found in this sector</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                <AnimatePresence mode="popLayout">
                  {filteredHooks.map((hook, index) => (
                    <motion.div
                      key={hook.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: index * 0.05 }}
                      layout
                    >
                      <HookCard
                        hook={hook}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                      />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Footer Decoration */}
      <div className="mt-24 text-center">
        <div className="inline-flex items-center gap-4 text-[#2A2A2A] font-serif italic text-xl">
          <div className="h-px w-12 bg-[#2A2A2A]" />
          Crafted for Creators
          <div className="h-px w-12 bg-[#2A2A2A]" />
        </div>
      </div>
    </div>
  );
}
