import React, { useState } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Send, Bot, User, MessageSquarePlus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function RagAssistant() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Bonjour ! Je suis l\'Assistant IA de CIMAT Atlas. Comment puis-je vous aider avec nos opérations, la logistique ou la maintenance ?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      // Simulation call to AI Backend Chat endpoint
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userMsg })
      });
      
      if (!response.ok) throw new Error('Erreur API');
      
      const data = await response.json();
      setMessages(prev => [...prev, { role: 'assistant', content: data.reply }]);
    } catch (err) {
      toast.error('Le backend IA n\'est pas connecté. Simulation de réponse.');
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: 'Désolé, le serveur IA est actuellement hors ligne. Veuillez vérifier que le service Python est en cours d\'exécution sur le port 8000.' 
        }]);
      }, 1000);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="h-[calc(100vh-8rem)] flex gap-6">
        
        {/* Chat History Sidebar */}
        <div className="w-64 bg-white border border-slate-200 rounded-3xl p-4 flex flex-col">
          <button className="w-full py-3 bg-[#0F766E] hover:bg-[#0D9488] text-white rounded-xl font-bold text-sm flex items-center justify-center gap-2 mb-6 transition-colors">
            <MessageSquarePlus size={18} /> Nouveau Chat
          </button>
          
          <div className="flex-1 overflow-y-auto space-y-2">
            <div className="p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
              <div className="text-sm font-bold text-slate-800 truncate">Analyse de la production</div>
              <div className="text-xs text-slate-400 mt-1">Aujourd'hui, 09:42</div>
            </div>
            <div className="p-3 bg-white rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
              <div className="text-sm font-bold text-slate-800 truncate">Rapport de maintenance</div>
              <div className="text-xs text-slate-400 mt-1">Hier, 16:15</div>
            </div>
          </div>
        </div>

        {/* Chat Area */}
        <div className="flex-1 bg-white border border-slate-200 rounded-3xl flex flex-col overflow-hidden shadow-sm">
          
          {/* Header */}
          <div className="p-6 border-b border-slate-100 bg-white">
            <h2 className="text-xl font-bold text-slate-900 font-outfit">Assistant IA CIMAT</h2>
            <p className="text-xs text-slate-500">Propulsé par RAG (Retrieval-Augmented Generation)</p>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50">
            {messages.map((msg, i) => (
              <div key={i} className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${msg.role === 'user' ? 'bg-[#0F766E] text-white' : 'bg-slate-200 text-slate-600'}`}>
                  {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                </div>
                <div className={`max-w-[70%] p-4 rounded-2xl ${msg.role === 'user' ? 'bg-[#0F766E] text-white rounded-tr-none' : 'bg-white border border-slate-200 text-slate-700 rounded-tl-none shadow-sm'}`}>
                  <p className="text-sm leading-relaxed">{msg.content}</p>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center">
                  <Bot size={20} />
                </div>
                <div className="p-4 bg-white border border-slate-200 rounded-2xl rounded-tl-none flex gap-1 items-center">
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.4s' }}></div>
                </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-6 bg-white border-t border-slate-100">
            <form onSubmit={sendMessage} className="relative">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Posez une question sur les opérations ou la logistique..."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-6 pr-16 text-sm text-slate-700 focus:outline-none focus:border-[#0F766E] focus:ring-1 focus:ring-[#0F766E]"
              />
              <button 
                type="submit"
                disabled={!input.trim() || loading}
                className="absolute right-2 top-2 bottom-2 w-12 bg-[#0F766E] hover:bg-[#0D9488] text-white rounded-xl flex items-center justify-center transition-colors disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
          
        </div>
      </div>
    </DashboardLayout>
  );
}

