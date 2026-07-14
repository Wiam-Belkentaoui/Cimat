import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare, Mail, User, Building, Clock, CheckCircle, XCircle } from 'lucide-react';
import api from '../../lib/api';

interface SupportMessage {
  id: number;
  name: string;
  email: string;
  company: string;
  message: string;
  status: string;
  createdAt: string;
}

export default function SupportMessagesPage() {
  const [messages, setMessages] = useState<SupportMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMessages();
  }, []);

  const fetchMessages = async () => {
    try {
      const response = await api.get('/support-messages');
      setMessages(response.data);
    } catch (error) {
      console.error('Error fetching support messages', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id: number, status: string) => {
    try {
      await api.patch(`/support-messages/${id}/status`, { status });
      setMessages(messages.map(m => m.id === id ? { ...m, status } : m));
    } catch (error) {
      console.error('Error updating status', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>Messages IA (Support)</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
            Gérez les demandes collectées par l'assistant IA sur la page d'accueil.
          </p>
        </div>
        <div className="px-4 py-2 rounded-xl text-sm font-medium"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)', color: 'var(--text-secondary)' }}>
          {messages.length} messages au total
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2" style={{ borderColor: 'var(--color-primary)' }}></div>
        </div>
      ) : messages.length === 0 ? (
        <div className="text-center py-20 rounded-2xl" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)' }}>
          <MessageSquare className="mx-auto mb-4" size={48} style={{ color: 'var(--border-strong)' }} />
          <h3 className="text-lg font-medium" style={{ color: 'var(--text-primary)' }}>Aucun message</h3>
          <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>L'assistant IA n'a collecté aucune demande pour le moment.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {messages.map((msg, idx) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="p-5 rounded-2xl flex flex-col gap-4"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)' }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{ background: 'rgba(249,115,22,0.1)', color: 'var(--color-primary)' }}>
                    <User size={20} />
                  </div>
                  <div>
                    <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>{msg.name}</h3>
                    <div className="flex items-center gap-3 text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      <div className="flex items-center gap-1"><Building size={12} /> {msg.company || 'N/A'}</div>
                      <div className="flex items-center gap-1"><Mail size={12} /> {msg.email}</div>
                      <div className="flex items-center gap-1"><Clock size={12} /> {new Date(msg.createdAt).toLocaleString()}</div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                    msg.status === 'PENDING' ? 'bg-yellow-500/10 text-yellow-500' :
                    msg.status === 'RESOLVED' ? 'bg-green-500/10 text-green-500' :
                    'bg-gray-500/10 text-gray-500'
                  }`}>
                    {msg.status}
                  </span>
                </div>
              </div>

              <div className="p-4 rounded-xl text-sm leading-relaxed"
                style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}>
                {msg.message}
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
                {msg.status === 'PENDING' && (
                  <button
                    onClick={() => updateStatus(msg.id, 'RESOLVED')}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium text-white transition-colors"
                    style={{ background: 'var(--color-success)' }}
                  >
                    <CheckCircle size={16} /> Marquer comme résolu
                  </button>
                )}
                {msg.status === 'RESOLVED' && (
                  <button
                    onClick={() => updateStatus(msg.id, 'PENDING')}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
                    style={{ background: 'var(--bg-elevated)', color: 'var(--text-secondary)', border: '1px solid var(--border-default)' }}
                  >
                    <XCircle size={16} /> Réouvrir
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
