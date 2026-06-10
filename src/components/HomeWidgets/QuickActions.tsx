import React from "react";
import { Brain, MessageSquare, Database } from "lucide-react";

interface QuickActionsProps {
  onNavigate: (tab: "vault" | "chat") => void;
}

export default function QuickActions({ onNavigate }: QuickActionsProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div 
        onClick={() => onNavigate("chat")}
        className="p-8 card-natural hover:border-natural-sage/30 transition-all cursor-pointer group"
      >
        <div className="flex justify-between items-start mb-6">
          <div className="p-3 bg-natural-sub text-natural-muted rounded-xl group-hover:bg-natural-sage group-hover:text-white transition-colors">
            <Brain size={24} />
          </div>
        </div>
        <h4 className="text-2xl serif mb-2">Structure a Choice</h4>
        <p className="text-natural-muted text-sm">Use the Decision Lab inside the Mentor Hub to weigh your options.</p>
      </div>
      <div 
        onClick={() => onNavigate("chat")}
        className="p-8 card-natural hover:border-natural-sage/30 transition-all cursor-pointer group"
      >
        <div className="flex justify-between items-start mb-6">
          <div className="p-3 bg-natural-sub text-natural-muted rounded-xl group-hover:bg-natural-sage group-hover:text-white transition-colors">
            <MessageSquare size={24} />
          </div>
        </div>
        <h4 className="text-2xl serif mb-2">Start Session</h4>
        <p className="text-natural-muted text-sm">Open an unstructured session for immediate guidance.</p>
      </div>
      <div 
        onClick={() => onNavigate("vault")}
        className="p-8 card-natural hover:border-natural-sage/30 transition-all cursor-pointer group"
      >
        <div className="flex justify-between items-start mb-6">
          <div className="p-3 bg-natural-sub text-natural-muted rounded-xl group-hover:bg-natural-sage group-hover:text-white transition-colors">
            <Database size={24} />
          </div>
        </div>
        <h4 className="text-2xl serif mb-2">Ground Mentor</h4>
        <p className="text-natural-muted text-sm">Teach Pathfinder about your values and history.</p>
      </div>
    </div>
  );
}
