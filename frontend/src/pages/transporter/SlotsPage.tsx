import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CalendarCheck, Clock, MapPin, ChevronRight, Plus, X, Check, Truck, User } from 'lucide-react';
import toast from 'react-hot-toast';

const DOCKS = ['Quai A', 'Quai B', 'Quai C', 'Quai D'];
const TIME_SLOTS = ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '13:00', '14:00', '15:00', '16:00'];

interface Slot {
  id: number;
  dock: string;
  date: string;
  time: string;
  status: 'CONFIRMED' | 'PENDING' | 'CANCELLED';
  driver: string;
  truck: string;
}

const MOCK_SLOTS: Slot[] = [
  { id: 1, dock: 'Quai A', date: '2026-07-08', time: '08:00', status: 'CONFIRMED', driver: 'M. Benhaddou', truck: '1234-A-50' },
  { id: 2, dock: 'Quai C', date: '2026-07-10', time: '14:00', status: 'PENDING', driver: 'K. Alami', truck: '5678-B-20' },
  { id: 3, dock: 'Quai B', date: '2026-07-11', time: '10:00', status: 'CONFIRMED', driver: 'M. Benhaddou', truck: '1234-A-50' },
];

const statusStyle = (s: string) => ({
  CONFIRMED: 'bg-green-500/15 text-green-500',
  PENDING: 'bg-yellow-500/15 text-yellow-500',
  CANCELLED: 'bg-red-500/15 text-red-500',
}[s] ?? 'bg-gray-500/15 text-gray-500');

const statusLabel = (s: string) => ({ CONFIRMED: 'Confirmé', PENDING: 'En attente', CANCELLED: 'Annulé' }[s] ?? s);

export default function SlotsPage() {
  const [slots, setSlots] = useState<Slot[]>(MOCK_SLOTS);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ dock: '', date: '', time: '', driver: '', truck: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.dock || !form.date || !form.time) { toast.error('Remplissez tous les champs'); return; }
    setLoading(true);
    await new Promise(r => setTimeout(r, 1000));
    const newSlot: Slot = { id: Date.now(), ...form, status: 'PENDING' };
    setSlots(prev => [newSlot, ...prev]);
    toast.success('Demande de créneau soumise !');
    setShowModal(false);
    setForm({ dock: '', date: '', time: '', driver: '', truck: '' });
    setLoading(false);
  };

  return (
    <div className="min-h-screen p-6 font-inter" style={{ background: 'var(--bg-base)' }}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>Mes Créneaux</h1>
          <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Gérez vos rendez-vous et réservations de quai</p>
        </div>
        <motion.button
          whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
          onClick={() => setShowModal(true)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm text-white shadow-md"
          style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
        >
          <Plus size={16} /> Nouveau créneau
        </motion.button>
      </div>

      {/* Slot cards */}
      <div className="space-y-3">
        {slots.length === 0 && (
          <div className="text-center py-16 rounded-2xl border" style={{ borderColor: 'var(--border-default)', color: 'var(--text-muted)' }}>
            Aucun créneau trouvé. Réservez votre premier rendez-vous !
          </div>
        )}
        {slots.map((slot, i) => (
          <motion.div
            key={slot.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.07 }}
            className="rounded-2xl border p-4 flex items-center gap-4"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#6366F118' }}>
              <MapPin size={20} style={{ color: '#6366F1' }} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold text-base" style={{ color: 'var(--text-primary)' }}>{slot.dock}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusStyle(slot.status)}`}>{statusLabel(slot.status)}</span>
              </div>
              <div className="flex items-center gap-4 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span className="flex items-center gap-1"><Clock size={11} />{new Date(slot.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })} à {slot.time}</span>
                {slot.driver && <span className="flex items-center gap-1"><User size={11} />{slot.driver}</span>}
                {slot.truck && <span className="flex items-center gap-1"><Truck size={11} />{slot.truck}</span>}
              </div>
            </div>
            <ChevronRight size={16} style={{ color: 'var(--text-muted)' }} />
          </motion.div>
        ))}
      </div>

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
            style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(8px)' }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.div
              className="w-full max-w-md rounded-3xl p-6 border"
              style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
              initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-black" style={{ color: 'var(--text-primary)' }}>
                  <CalendarCheck size={20} className="inline mr-2 text-indigo-500" />
                  Réserver un créneau
                </h2>
                <button onClick={() => setShowModal(false)} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white/10">
                  <X size={16} style={{ color: 'var(--text-muted)' }} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                {[
                  { label: 'Quai', name: 'dock', type: 'select', options: DOCKS },
                  { label: 'Date', name: 'date', type: 'date' },
                  { label: 'Heure', name: 'time', type: 'select', options: TIME_SLOTS },
                  { label: 'Chauffeur', name: 'driver', type: 'text', placeholder: 'Nom du chauffeur' },
                  { label: 'Immatriculation', name: 'truck', type: 'text', placeholder: 'Ex: 1234-A-50' },
                ].map(f => (
                  <div key={f.name}>
                    <label className="block text-xs font-bold mb-1.5" style={{ color: 'var(--text-secondary)' }}>{f.label}</label>
                    {f.type === 'select' ? (
                      <select
                        value={(form as any)[f.name]}
                        onChange={e => setForm(p => ({ ...p, [f.name]: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-indigo-500"
                        style={{ background: 'var(--bg-base)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                      >
                        <option value="">Sélectionner...</option>
                        {f.options!.map(o => <option key={o} value={o}>{o}</option>)}
                      </select>
                    ) : (
                      <input
                        type={f.type}
                        placeholder={f.placeholder}
                        value={(form as any)[f.name]}
                        onChange={e => setForm(p => ({ ...p, [f.name]: e.target.value }))}
                        className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none focus:ring-2 focus:ring-indigo-500"
                        style={{ background: 'var(--bg-base)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                      />
                    )}
                  </div>
                ))}
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)}
                    className="flex-1 py-2.5 rounded-xl font-semibold text-sm border"
                    style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}>Annuler</button>
                  <button type="submit" disabled={loading}
                    className="flex-1 py-2.5 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}>
                    {loading ? <span className="animate-spin">⏳</span> : <><Check size={14} /> Confirmer</>}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
