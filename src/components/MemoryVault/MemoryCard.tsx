import React from "react";
import { Ghost, Eye, Loader2, Sparkles, Edit2, Trash2, Bookmark, Tag as TagIcon, Link as LinkIcon, Coffee, Flame, TrendingUp, Ban, User, Briefcase, MapPin, Award, Compass, Clock, BookOpen, Users, Target, Activity, Heart, Quote, Brain, Feather, Shield, History as HistoryIcon } from "lucide-react";
import { Tooltip } from "../Tooltip";
import { Memory, memoryService } from "../../services/memoryService";
import { getMoodById } from "../../constants";
import { parseHabitText, parseProfileMemory, parseBulletList } from '../../utils/memoryParsing';
import SharedMemoryRenderer from "./SharedMemoryRenderer";

export interface MemoryCardProps {
  memo: Memory;
  info: any;
  cat: any;
  editingId: string | null;
  confirmDeleteId: string | null;
  editingContent: string;
  editingSubCategory: string;
  editingTags: string;
  setEditingContent: (val: string) => void;
  setEditingSubCategory: (val: string) => void;
  setEditingTags: (val: string) => void;
  handleToggleForget: (id: string) => void;
  handleStartEdit: (memo: Memory) => void;
  handleDelete: (id: string) => void;
  setConfirmDeleteId: (id: string | null) => void;
  handleUpdate: () => void;
  setEditingId: (id: string | null) => void;
  onNavigateToEntity?: (id: string, type: "person" | "memory", label: string) => void;
  isHighlighted?: boolean;
  setMemories?: React.Dispatch<React.SetStateAction<Memory[]>>;
}

export default function MemoryCard({
  memo,
  info,
  cat,
  editingId,
  confirmDeleteId,
  editingContent,
  editingSubCategory,
  editingTags,
  setEditingContent,
  setEditingSubCategory,
  setEditingTags,
  handleToggleForget,
  handleStartEdit,
  handleDelete,
  setConfirmDeleteId,
  handleUpdate,
  setEditingId,
  onNavigateToEntity,
  isHighlighted,
  setMemories
}: MemoryCardProps) {
  return (
    <div 
      id={`memo-card-${memo.id}`}
      className={`group relative p-4 rounded-xl transition-all duration-700 ${
        isHighlighted 
          ? "bg-natural-sage/15 ring-1 ring-natural-sage shadow-md scale-[1.01] duration-300" 
          : memo.isForgotten 
            ? "bg-natural-sub/10 opacity-70" 
            : "hover:bg-natural-sub/5"
      }`}
    >
      <div className={`absolute left-0 top-2 bottom-2 w-1 ${info.color.replace('text', 'bg')}/20 rounded-full group-hover:${info.color.replace('text', 'bg')}/40 transition-colors`} />
      <div className="flex justify-between items-center mb-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Aesthetic Category Pill Badge with Standard Icon */}
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${info.bg} ${info.color} border ${info.border}`}>
            <span className="shrink-0">{cat?.icon || info?.icon}</span>
            <span>{cat?.label || info?.label}</span>
            {memo.subCategory && <span className="opacity-60 text-[8px]">/ {memo.subCategory}</span>}
          </div>

          <span className="text-[8px] text-natural-muted/60 font-bold uppercase tracking-wider">
            {new Date(memo.createdAt).toLocaleDateString()}
          </span>

          {memo.tags && memo.tags.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {memo.tags.map((t: string, idx: number) => (
                <span key={`tag-${idx}-${t}`} className="text-[7.5px] px-1.5 py-0.5 bg-natural-sage/10 text-natural-sage rounded font-bold uppercase tracking-widest">
                  #{t}
                </span>
              ))}
            </div>
          )}

          {memo.isForgotten && (
            <span className="flex items-center gap-1 text-[8px] uppercase font-bold text-natural-clay bg-natural-clay/10 px-1.5 py-0.5 rounded">
              <Ghost size={8} /> Forgotten
            </span>
          )}
        </div>
        <div className="flex items-center gap-1">
          <Tooltip content={memo.isForgotten ? "Pathfinder will no longer use this for context" : "Pathfinder will use this for context"}>
            <button 
              onClick={() => handleToggleForget(memo.id)}
              className={`p-1.5 rounded-lg transition-all ${memo.isForgotten ? "text-natural-clay bg-natural-clay/5" : "text-natural-muted hover:text-natural-sage hover:bg-natural-sage/5"}`}
            >
              {memo.isForgotten ? <Eye size={12} /> : <Ghost size={12} />}
            </button>
          </Tooltip>
          <Tooltip content="Refine this knowledge anchor">
            <button 
              onClick={() => handleStartEdit(memo)}
              className="p-1.5 text-natural-muted hover:text-natural-sage hover:bg-natural-sage/5 rounded-lg transition-all"
            >
              <Edit2 size={12} />
            </button>
          </Tooltip>
          {confirmDeleteId === memo.id ? (
            <button 
              onClick={() => {
                handleDelete(memo.id);
                setConfirmDeleteId(null);
              }}
              onMouseLeave={() => setConfirmDeleteId(null)}
              className="p-1.5 text-white bg-red-500 rounded-lg transition-all"
            >
              <Trash2 size={12} />
            </button>
          ) : (
            <Tooltip content="Remove permanently">
              <button 
                onClick={() => setConfirmDeleteId(memo.id)}
                className="p-1.5 text-natural-muted hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
              >
                <Trash2 size={12} />
              </button>
            </Tooltip>
          )}
        </div>
      </div>

      {editingId === memo.id ? (
        <div className="space-y-3">
          <textarea
            value={editingContent}
            onChange={(e) => setEditingContent(e.target.value)}
            className={`w-full text-sm p-4 bg-white border ${info.border} rounded-xl focus:outline-none focus:border-natural-sage transition-all h-32 text-natural-text resize-none shadow-inner`}
            autoFocus
          />
          <div className="grid grid-cols-2 gap-3">
            <div className="relative">
              <Bookmark size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-natural-muted" />
              <input
                type="text"
                placeholder="Sub-category"
                value={editingSubCategory}
                onChange={(e) => setEditingSubCategory(e.target.value)}
                className="w-full text-[9px] pl-8 pr-2 py-1.5 bg-natural-sub/20 border border-natural-border rounded-lg focus:outline-none focus:border-natural-sage transition-all text-natural-text"
              />
            </div>
            <div className="relative">
              <TagIcon size={10} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-natural-muted" />
              <input
                type="text"
                placeholder="Tags"
                value={editingTags}
                onChange={(e) => setEditingTags(e.target.value)}
                className="w-full text-[9px] pl-8 pr-2 py-1.5 bg-natural-sub/20 border border-natural-border rounded-lg focus:outline-none focus:border-natural-sage transition-all text-natural-text"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 text-[9px] uppercase font-bold tracking-widest">
            <button onClick={() => setEditingId(null)} className="px-3 py-1.5 bg-natural-sub text-natural-muted rounded-lg hover:bg-natural-earth">Cancel</button>
            <button onClick={handleUpdate} className="px-3 py-1.5 bg-natural-heading text-white rounded-lg hover:brightness-110">Save Changes</button>
          </div>
        </div>
      ) : (
        <SharedMemoryRenderer 
          memo={memo} 
          onDeleteBullet={(bulletRaw) => {
            const lines = memo.content.split("\n");
            const filteredLines = lines.filter(l => l.trim() !== bulletRaw.trim());
            const updatedContent = filteredLines.join("\n").trim();
            
            if (updatedContent === "") {
              handleDelete(memo.id);
            } else {
              const updatedTags = memo.tags || [];
              memoryService.upsertMemory(memo.id, updatedContent, memo.category, memo.imageUrl, updatedTags, memo.subCategory);
              if (setMemories) {
                setMemories((prev: Memory[]) => prev.map(m => m.id === memo.id ? { ...m, content: updatedContent } : m));
              }
            }
          }}
        />
      )}
    </div>
  );
}
