import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, X, Send } from 'lucide-react';

interface Msg { role: 'user' | 'assistant'; text: string; }

interface AIAssistantProps {
  company: string;
  getContext: () => Record<string, any>;
  onAction: (action: any) => string | void;
}

export default function AIAssistant({ company, getContext, onAction }: AIAssistantProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [msgs, setMsgs] = useState<Msg[]>([
    { role: 'assistant', text: 'Olá! Sou o Assistente CA.RO. Posso cadastrar clientes, lançar no financeiro, buscar, abrir telas e tirar suas dúvidas do sistema. O que você precisa?' },
  ]);
  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight }); }, [msgs, open, loading]);

  const send = async () => {
    const text = input.trim();
    if (!text || loading) return;
    const history = msgs.slice(-6);
    setMsgs(m => [...m, { role: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const token = localStorage.getItem('caro_token') || '';
      const r = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'content-type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify({ mode: 'assistant', company, context: getContext(), history, text }),
      });
      const d = await r.json();
      if (!r.ok) { setMsgs(m => [...m, { role: 'assistant', text: d.error || 'IA indisponível no momento.' }]); return; }
      let note = '';
      if (d.action && d.action.type && d.action.type !== 'none') note = (onAction(d.action) as string) || '';
      setMsgs(m => [...m, { role: 'assistant', text: (d.reply || 'Pronto.') + (note ? `\n${note}` : '') }]);
    } catch {
      setMsgs(m => [...m, { role: 'assistant', text: 'Não consegui falar com a IA agora.' }]);
    } finally { setLoading(false); }
  };

  return (
    <>
      <button
        onClick={() => setOpen(o => !o)}
        className="fixed bottom-5 right-5 z-[60] w-14 h-14 rounded-full text-black shadow-2xl flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer"
        style={{ background: 'linear-gradient(135deg,#e7d4a3,#c5a059 55%,#9c7a36)', boxShadow: '0 8px 30px -6px rgba(197,160,89,0.7)' }}
        title="Assistente CA.RO"
        aria-label="Assistente CA.RO"
      >
        {open ? <X className="w-6 h-6" /> : <Sparkles className="w-6 h-6" />}
      </button>

      {open && (
        <div className="fixed bottom-24 right-3 sm:right-5 z-[60] w-[94vw] max-w-sm h-[64vh] max-h-[540px] bg-[#0f0f0f] border border-[#c5a059]/30 rounded-2xl shadow-2xl flex flex-col overflow-hidden">
          <header className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-gradient-to-r from-[#c5a059]/10 to-transparent">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-[#c5a059]/15 border border-[#c5a059]/30"><Sparkles className="w-4 h-4 text-[#c5a059]" /></div>
              <div>
                <p className="text-sm font-semibold text-white leading-none">Assistente CA.RO</p>
                <p className="text-[9px] font-mono uppercase tracking-wider text-[#c5a059] mt-0.5">Tecnologia Cortex™</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="text-stone-400 hover:text-white cursor-pointer"><X className="w-4 h-4" /></button>
          </header>

          <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-2.5">
            {msgs.map((m, i) => (
              <div key={i} className={`max-w-[88%] px-3 py-2 rounded-xl text-xs leading-relaxed whitespace-pre-wrap ${m.role === 'user' ? 'ml-auto bg-[#c5a059] text-black' : 'mr-auto bg-[#1a1a1a] text-stone-200 border border-white/5'}`}>
                {m.text}
              </div>
            ))}
            {loading && <div className="mr-auto bg-[#1a1a1a] text-stone-400 border border-white/5 px-3 py-2 rounded-xl text-xs">digitando…</div>}
          </div>

          <div className="p-3 border-t border-white/5 flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') send(); }}
              placeholder="Ex: cadastrar cliente João… / lançar despesa aluguel 1500 / quanto recebi esse mês?"
              className="flex-1 bg-[#1a1a1a] border border-white/10 rounded-lg text-xs py-2.5 px-3 text-white focus:outline-none focus:border-[#c5a059]"
            />
            <button onClick={send} disabled={loading} className="bg-[#c5a059] text-black rounded-lg px-3 flex items-center justify-center hover:bg-[#d4b06a] transition cursor-pointer disabled:opacity-60">
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
