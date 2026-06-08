/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { BLUEPRINT_TOPICS, BlueprintTopic } from '../data/blueprintDocs';
import { Card, LuxuryButton, PremiumBadge } from './Aesthetics';
import { 
  FileText, Copy, Check, Search, BookOpen, Layers, ShieldCheck, Database, Sliders, ChevronDown 
} from 'lucide-react';

interface BlueprintPortalProps {
  onChangeProfile: (profile: 'admin' | 'employee' | 'client' | 'blueprint') => void;
}

export default function BlueprintPortal({ onChangeProfile }: BlueprintPortalProps) {
  const [activeTopicId, setActiveTopicId] = useState<number>(1);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [searchDoc, setSearchDoc] = useState('');

  const activeTopic = BLUEPRINT_TOPICS.find(t => t.id === activeTopicId) || BLUEPRINT_TOPICS[0];

  const handleCopy = (topic: BlueprintTopic) => {
    navigator.clipboard.writeText(topic.markdownContent);
    setCopiedId(topic.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#FBFBFA] flex flex-col font-sans text-gray-900 select-none animate-fade" id="blueprint-platform-dossier">
      
      {/* Top specifications header */}
      <header className="bg-[#121212] text-[#FBFBFA] p-6 border-b border-[#2C2C2C] flex justify-between items-center flex-shrink-0">
        <div>
          <span className="text-[10px] font-mono tracking-widest text-[#D4AF37] uppercase">Dossiê Técnico • Entregáveis do Sistema</span>
          <h2 className="font-serif text-xl tracking-wide font-light">CA.RO Maison Blueprint Specification</h2>
        </div>
        <button 
          onClick={() => onChangeProfile('admin')}
          className="bg-[#D4AF37] text-black hover:bg-[#AA881E] text-xs font-mono py-2 px-4 rounded-lg cursor-pointer font-bold tracking-wider uppercase transition"
        >
          Retornar ao App Operacional Web
        </button>
      </header>

      {/* Main split work dashboard spec sheets */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Topics menu selector */}
        <aside className="w-80 bg-white border-r border-[#E9E6E0] flex flex-col h-full overflow-hidden flex-shrink-0">
          <div className="p-4 border-b border-[#E9E6E0]">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-[#7C7873]" />
              <input
                type="text"
                placeholder="Buscar entregável (1 a 20)..."
                value={searchDoc}
                onChange={e => setSearchDoc(e.target.value)}
                className="w-full bg-[#FAF9F5] border border-stone-200 pl-9 pr-4 py-2 rounded-lg text-xs font-mono focus:border-[#D4AF37] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-1.5 bg-[#FAF9F5]">
            {BLUEPRINT_TOPICS
              .filter(t => t.title.toLowerCase().includes(searchDoc.toLowerCase()) || String(t.id).includes(searchDoc))
              .map(topic => {
                const isSelected = activeTopicId === topic.id;
                return (
                  <button
                    key={topic.id}
                    onClick={() => setActiveTopicId(topic.id)}
                    className={`w-full text-left p-3 rounded-lg flex items-start text-xs border transition ${
                      isSelected 
                        ? 'bg-[#121212] border-[#121212] text-white shadow' 
                        : 'bg-white border-stone-200 text-gray-800 hover:border-[#D4AF37]'
                    }`}
                  >
                    <span className="font-mono font-bold mr-3 text-[10px] w-5 h-5 flex items-center justify-center rounded bg-stone-100 text-stone-600 flex-shrink-0">
                      {topic.id}
                    </span>
                    <div className="overflow-hidden flex-1">
                      <p className="font-semibold truncate leading-tight">{topic.title}</p>
                      <span className={`text-[9px] font-mono block mt-1 ${isSelected ? 'text-[#D4AF37]': 'text-stone-500'}`}>
                        {topic.category}
                      </span>
                    </div>
                  </button>
                );
              })}
          </div>
        </aside>

        {/* Right detailed information display sheets */}
        <main className="flex-1 bg-white p-8 overflow-y-auto flex flex-col justify-between">
          <div className="space-y-6 max-w-4xl" id="topic-md-renderer">
            <div className="flex justify-between items-start border-b border-[#E9E6E0] pb-5">
              <div>
                <PremiumBadge label={activeTopic.category} type="VIP" />
                <h3 className="font-serif text-2xl font-semibold mt-2 text-gray-950">
                  {activeTopic.id}. {activeTopic.title}
                </h3>
              </div>
              <LuxuryButton 
                variant="outline" 
                onClick={() => handleCopy(activeTopic)}
                className="flex items-center space-x-1.5 font-bold border-stone-400"
              >
                {copiedId === activeTopic.id ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-green-700" /> <span className="text-green-700">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> <span>Copiar Entregável</span>
                  </>
                )}
              </LuxuryButton>
            </div>

            {/* Render markdown content in a very clean styled layout sheets */}
            <div className="prose prose-stone max-w-none text-xs leading-relaxed space-y-4 font-mono select-text bg-[#FAF9F5] p-6 rounded-xl border border-stone-200 shadow-inner whitespace-pre-wrap text-gray-800 p-8 h-[550px] overflow-y-auto">
              {activeTopic.markdownContent}
            </div>
          </div>

          <div className="pt-6 border-t border-[#E9E6E0] text-[10px] font-mono text-[#7C7873] text-center select-none flex justify-between items-center">
            <span>CA.RO MAISON INC • PLATAFORMA DE GESTÃO DE LUXO</span>
            <span>TODOS OS 20 ENTREGÁVEIS REGISTRADOS EM REGULAMENTO INTERNO</span>
          </div>
        </main>
      </div>
    </div>
  );
}
