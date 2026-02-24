import { Hook } from '../lib/supabase';
import { Edit2, Trash2, Calendar, Tag } from 'lucide-react';

interface HookCardProps {
  hook: Hook;
  onEdit: (hook: Hook) => void;
  onDelete: (id: string) => void;
}

export function HookCard({ hook, onEdit, onDelete }: HookCardProps) {
  const preview = hook.content.length > 150 
    ? hook.content.slice(0, 150) + '...' 
    : hook.content;

  return (
    <div className="bg-[#1A1A1A] border border-[#2A2A2A] p-5 hover:border-[#2E5CFF] transition-all group">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <h3 className="text-[#FAFAFA] font-semibold text-lg leading-tight">
          {hook.title}
        </h3>
        <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={() => onEdit(hook)}
            className="p-2 text-xs bg-transparent border border-[#4A4A4A] text-[#A0A0A0] hover:border-[#2E5CFF] hover:text-[#2E5CFF] transition-all"
            title="Edit"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => onDelete(hook.id)}
            className="p-2 text-xs bg-transparent border border-[#4A4A4A] text-[#A0A0A0] hover:border-red-500 hover:text-red-500 transition-all"
            title="Delete"
          >
            <Trash2 size={14} />
          </button>
        </div>
      </div>

      {/* Content Preview */}
      <p className="text-[#A0A0A0] text-sm leading-relaxed mb-4 whitespace-pre-wrap">
        {preview}
      </p>

      {/* Meta Info */}
      <div className="flex flex-wrap items-center gap-4 text-[10px] uppercase tracking-wider font-bold">
        <span className="px-2 py-1 bg-[#2E5CFF]/10 text-[#2E5CFF] border border-[#2E5CFF]/20">
          {hook.category}
        </span>
        
        {hook.tags && hook.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {hook.tags.map((tag, idx) => (
              <span key={idx} className="flex items-center gap-1 text-[#4A4A4A]">
                <Tag size={10} />
                {tag.trim()}
              </span>
            ))}
          </div>
        )}
        
        <span className="ml-auto flex items-center gap-1 text-[#4A4A4A]">
          <Calendar size={10} />
          {new Date(hook.created_at).toLocaleDateString()}
        </span>
      </div>
    </div>
  );
}
