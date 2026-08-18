import React, { useState } from 'react';
import { Bot, Sparkles, Wine, Send, RefreshCw, X, Check, HeartPulse, Flame } from 'lucide-react';
import { MenuItem } from '../types';

interface AISommelierModalProps {
  menuItem: MenuItem | null;
  onClose: () => void;
}

export const AISommelierModal: React.FC<AISommelierModalProps> = ({
  menuItem,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [dietary, setDietary] = useState('Gluten-Free, Keto preferred');
  const [occasion, setOccasion] = useState('Celebratory Anniversary Dinner');
  const [conversation, setConversation] = useState<{ role: 'user' | 'assistant'; text: string }[]>([
    {
      role: 'assistant',
      text: menuItem
        ? `Greetings. I am your Master Sommelier & Gastronomy Advisor for **${menuItem.name}**. How may I curate your pairing or answer questions regarding flavor balance, terroir, or dietary adjustments tonight?`
        : `Welcome to Lumina Dining. I am your Master Sommelier. Which dish or flavor profile can I assist you with pairing tonight?`,
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const quickPrompts = [
    'What vintage wine pairs best with this dish?',
    'Is this dish suitable for strict Keto / low-carb?',
    'Tell me the terroir and story of the key ingredients',
    'Can chef substitute ingredients for dairy intolerance?',
    'Suggest an artisanal non-alcoholic pairing',
  ];

  const handleSend = async (userText: string) => {
    if (!userText.trim()) return;

    const newConvo = [...conversation, { role: 'user' as const, text: userText }];
    setConversation(newConvo);
    setQuery('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/gemini/sommelier', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          menuItemName: menuItem?.name || 'Chef Tasting Menu',
          userQuery: userText,
          dietaryRestrictions: dietary,
          occasion: occasion,
          guestCount: 2,
        }),
      });

      const data = await res.json();
      if (data.success && data.advice) {
        setConversation([...newConvo, { role: 'assistant', text: data.advice }]);
      } else {
        setConversation([
          ...newConvo,
          {
            role: 'assistant',
            text:
              data.advice ||
              'Our Sommelier recommends a crisp mineral-driven white or a structured full-bodied red to complement the richness of this plate.',
          },
        ]);
      }
    } catch (err) {
      setConversation([
        ...newConvo,
        {
          role: 'assistant',
          text: `For ${menuItem?.name || 'this dish'}, our Sommelier advises pairing with our vintage selection to balance the savory umami and delicate fat textures.`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="ai-sommelier-modal" className="fixed inset-0 z-50 bg-[#0A0A0B]/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in">
      <div className="w-full max-w-2xl bg-[#111114] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 px-6 bg-gradient-to-r from-cyan-950/40 via-[#111114] to-[#0A0A0B] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">AI Master Sommelier & Advisor</h3>
                <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 text-[10px] font-mono font-semibold uppercase border border-cyan-500/20">
                  Gemini 3.7
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-0.5">
                {menuItem ? `Consulting for: ${menuItem.name}` : 'Curating your luxury dining experience'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-[#16161A] text-zinc-400 hover:text-white hover:bg-zinc-800 border border-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dietary Context Bar */}
        <div className="px-6 py-2 bg-[#0A0A0B]/80 border-b border-white/10 flex flex-wrap items-center gap-3 text-xs">
          <span className="text-zinc-500 font-mono font-medium">PROFILE:</span>
          <input
            type="text"
            value={dietary}
            onChange={(e) => setDietary(e.target.value)}
            placeholder="Dietary preferences..."
            className="px-2.5 py-1 rounded-lg bg-[#16161A] border border-white/10 text-zinc-300 text-xs font-mono focus:outline-none focus:border-cyan-500"
          />
          <input
            type="text"
            value={occasion}
            onChange={(e) => setOccasion(e.target.value)}
            placeholder="Occasion..."
            className="px-2.5 py-1 rounded-lg bg-[#16161A] border border-white/10 text-zinc-300 text-xs font-mono focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Conversation Stream */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {conversation.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0 mt-1">
                  <Wine className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[82%] p-4 rounded-xl text-xs leading-relaxed ${
                  msg.role === 'user'
                    ? 'bg-gradient-to-r from-cyan-500 to-teal-400 text-zinc-950 font-medium rounded-tr-none shadow-md shadow-cyan-500/10'
                    : 'bg-[#0A0A0B] border border-white/10 text-zinc-200 rounded-tl-none space-y-2'
                }`}
              >
                {msg.text.split('\n').map((line, idx) => {
                  if (line.startsWith('### ') || line.startsWith('## ')) {
                    return (
                      <h4 key={idx} className="font-bold text-cyan-400 text-sm mt-2 font-mono">
                        {line.replace(/^#+\s/, '')}
                      </h4>
                    );
                  }
                  if (line.startsWith('* ') || line.startsWith('- ')) {
                    return (
                      <div key={idx} className="flex items-start gap-2 pl-1">
                        <span className="text-cyan-400 font-bold">•</span>
                        <span>{line.replace(/^[-*]\s/, '')}</span>
                      </div>
                    );
                  }
                  return <p key={idx}>{line}</p>;
                })}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex items-center gap-3 text-cyan-400 text-xs font-mono">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center animate-spin">
                <RefreshCw className="w-4 h-4" />
              </div>
              <span>Sommelier is consulting tasting archives...</span>
            </div>
          )}
        </div>

        {/* Quick Suggestions Chips */}
        <div className="p-3 px-6 bg-[#0A0A0B]/60 border-t border-white/10 flex items-center gap-2 overflow-x-auto no-scrollbar">
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              disabled={isLoading}
              className="px-3 py-1.5 rounded-lg bg-[#16161A] hover:bg-zinc-800 text-zinc-300 hover:text-cyan-300 text-[11px] font-mono whitespace-nowrap border border-white/10 hover:border-cyan-500/40 transition-colors"
            >
              {p}
            </button>
          ))}
        </div>

        {/* Message Input Box */}
        <div className="p-4 px-6 bg-[#0A0A0B] border-t border-white/10 flex items-center gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend(query)}
            placeholder="Ask anything about wine pairings, dietary adjustments, or flavors..."
            className="flex-1 px-4 py-3 rounded-xl bg-[#16161A] border border-white/10 text-white text-xs placeholder:text-zinc-500 focus:outline-none focus:border-cyan-500"
          />
          <button
            onClick={() => handleSend(query)}
            disabled={isLoading || !query.trim()}
            className="p-3 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-400 hover:from-cyan-400 hover:to-teal-300 text-zinc-950 font-bold disabled:opacity-40 transition-all shadow-lg shadow-cyan-500/20"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
