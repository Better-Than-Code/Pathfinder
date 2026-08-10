import React, { useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Search, Filter, Tag as TagIcon } from "lucide-react";
import { Memory } from "../../services/memoryService";

interface CategoryDef {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
}

interface MemoryFilterBarProps {
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  filterCategory: string;
  setFilterCategory: (val: Memory["category"] | "all") => void;
  filterTag: string | null;
  setFilterTag: (val: string | null) => void;
  categories: CategoryDef[];
  allTags: string[];
}

export default function MemoryFilterBar({
  searchTerm,
  setSearchTerm,
  filterCategory,
  setFilterCategory,
  filterTag,
  setFilterTag,
  categories,
  allTags
}: MemoryFilterBarProps) {
  const catScrollRef = useRef<HTMLDivElement>(null);
  const tagScrollRef = useRef<HTMLDivElement>(null);
  
  const [showLeftCat, setShowLeftCat] = useState(false);
  const [showRightCat, setShowRightCat] = useState(false);
  const [showLeftTag, setShowLeftTag] = useState(false);
  const [showRightTag, setShowRightTag] = useState(false);

  const checkCatScroll = () => {
    if (catScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = catScrollRef.current;
      setShowLeftCat(scrollLeft > 10);
      setShowRightCat(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const checkTagScroll = () => {
    if (tagScrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = tagScrollRef.current;
      setShowLeftTag(scrollLeft > 10);
      setShowRightTag(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    setTimeout(() => {
      checkCatScroll();
      checkTagScroll();
    }, 100);

    const handleResize = () => {
      checkCatScroll();
      checkTagScroll();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [categories, allTags]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative group">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-natural-muted group-focus-within:text-natural-sage transition-colors" size={16} />
        <input
          type="text"
          placeholder="Search memories..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-12 pr-4 py-3 bg-white border border-natural-border rounded-2xl focus:outline-none focus:border-natural-sage transition-all text-sm shadow-sm"
        />
      </div>

      <div className="relative group">
        <AnimatePresence>
          {showLeftCat && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute left-0 top-0 bottom-0 w-12 z-10 pointer-events-none rounded-l-lg bg-gradient-to-r from-white via-white/40 to-transparent md:w-16"
            />
          )}
        </AnimatePresence>
        <div 
          ref={catScrollRef}
          onScroll={checkCatScroll}
          className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth pb-1"
        >
          <button
            onClick={() => setFilterCategory("all")}
            className={`px-3 py-1.5 rounded-lg text-[9px] uppercase font-black tracking-[0.1em] transition-all flex items-center gap-1.5 whitespace-nowrap flex-none ${
              filterCategory === "all" ? "bg-natural-heading text-white" : "bg-natural-sub text-natural-muted hover:bg-natural-earth"
            }`}
          >
            <Filter size={10} /> All
          </button>
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilterCategory(cat.id as any)}
              className={`px-3 py-1.5 rounded-lg text-[9px] uppercase font-black tracking-[0.1em] transition-all flex items-center gap-1.5 whitespace-nowrap flex-none ${
                filterCategory === cat.id ? "bg-natural-sage text-white" : "bg-natural-sub text-natural-muted hover:bg-natural-earth"
              }`}
            >
              {cat.icon} {cat.label}
            </button>
          ))}
        </div>
        <AnimatePresence>
          {showRightCat && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute right-0 top-0 bottom-0 w-12 z-10 pointer-events-none rounded-r-lg bg-gradient-to-l from-white via-white/40 to-transparent md:w-16"
            />
          )}
        </AnimatePresence>
      </div>

      {allTags.length > 0 && (
        <div className="pt-2 border-t border-natural-border/30">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[8px] uppercase tracking-widest font-black text-natural-muted flex items-center gap-1"><TagIcon size={8}/> Tags</span>
          </div>
          <div className="relative">
            <AnimatePresence>
              {showLeftTag && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute left-0 top-0 bottom-0 w-12 z-10 pointer-events-none bg-gradient-to-r from-white via-white/40 to-transparent md:w-16"
                />
              )}
            </AnimatePresence>
            <div 
              ref={tagScrollRef}
              onScroll={checkTagScroll}
              className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth pb-1"
            >
              <button
                onClick={() => setFilterTag(null)}
                className={`px-2 py-1 rounded-md text-[8px] uppercase font-bold tracking-widest transition-all whitespace-nowrap flex-none ${
                  !filterTag ? "bg-natural-sage/20 text-natural-sage" : "text-natural-muted hover:bg-natural-sub"
                }`}
              >
                Any
              </button>
              {allTags.map((tag, tIdx) => (
                <button
                  key={`tag-${tag}-${tIdx}`}
                  onClick={() => setFilterTag(filterTag === tag ? null : tag)}
                  className={`px-2 py-1 rounded-md text-[8px] uppercase font-bold tracking-widest transition-all whitespace-nowrap flex-none ${
                    filterTag === tag ? "bg-natural-sage text-white" : "bg-natural-sage/10 text-natural-sage hover:bg-natural-sage/20"
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
            <AnimatePresence>
              {showRightTag && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute right-0 top-0 bottom-0 w-12 z-10 pointer-events-none bg-gradient-to-l from-white via-white/40 to-transparent md:w-16"
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      )}
    </div>
  );
}
