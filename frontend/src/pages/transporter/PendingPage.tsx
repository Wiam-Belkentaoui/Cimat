import React from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle2, Mail, Phone, ArrowRight, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/auth.store';
import toast from 'react-hot-toast';

export default function PendingPage() {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();

  const steps = [
    { label: 'Inscription soumise', done: true },
    { label: 'Vérification des documents', done: false, active: true },
    { label: 'Validation par un administrateur', done: false },
    { label: 'Accès accordé', done: false },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-6 font-inter" style={{ background: 'var(--bg-base)' }}>
      <motion.div
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {/* Status card */}
        <div className="rounded-3xl border overflow-hidden mb-4"
          style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}>

          {/* Top banner */}
          <div className="p-6 text-center border-b" style={{ background: '#F59E0B10', borderColor: '#F59E0B30' }}>
            <motion.div
              animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity, repeatDelay: 3 }}
              className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
              style={{ background: '#F59E0B20' }}
            >
              <Clock size={32} style={{ color: '#F59E0B' }} />
            </motion.div>
            <h1 className="text-xl font-black mb-1" style={{ color: 'var(--text-primary)' }}>
              Compte en cours de validation
            </h1>
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
              Votre demande d'accès a bien été reçue. Un administrateur CIMAT va examiner votre dossier.
            </p>
          </div>

          {/* Progress steps */}
          <div className="p-6">
            <div className="space-y-4">
              {steps.map((step, i) => (
                <div key={step.label} className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 ${
                    step.done ? 'bg-green-500' :
                    step.active ? 'border-2 border-yellow-500 bg-yellow-500/10' :
                    'border-2 border-white/20'
                  }`}>
                    {step.done ? <CheckCircle2 size={14} className="text-white" /> :
                     step.active ? <motion.div animate={{ opacity: [1,0.3,1] }} transition={{ duration: 1.5, repeat: Infinity }} className="w-2.5 h-2.5 rounded-full bg-yellow-500" /> :
                     <span className="text-[10px] font-bold" style={{ color: 'var(--text-muted)' }}>{i + 1}</span>}
                  </div>
                  <span className={`text-sm font-medium ${step.done ? 'line-through' : ''}`}
                    style={{ color: step.done ? 'var(--text-muted)' : step.active ? '#F59E0B' : 'var(--text-secondary)' }}>
                    {step.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Info box */}
            <div className="mt-5 rounded-xl p-3 flex items-start gap-2" style={{ background: '#3B82F610', borderLeft: '3px solid #3B82F6' }}>
              <AlertCircle size={16} className="text-blue-400 flex-shrink-0 mt-0.5" />
              <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                Le délai de validation est généralement de <strong>24 à 48h</strong> ouvrés. Vous recevrez un e-mail dès que votre compte sera approuvé.
              </p>
            </div>

            {/* Contact */}
            <div className="mt-4 space-y-2">
              <p className="text-xs font-bold" style={{ color: 'var(--text-muted)' }}>BESOIN D'AIDE ?</p>
              <a href="mailto:logistique@cimat.ma" className="flex items-center gap-2 text-sm hover:text-blue-400 transition-colors" style={{ color: 'var(--text-secondary)' }}>
                <Mail size={14} /> logistique@cimat.ma
              </a>
              <a href="tel:+212523000000" className="flex items-center gap-2 text-sm hover:text-blue-400 transition-colors" style={{ color: 'var(--text-secondary)' }}>
                <Phone size={14} /> +212 5 23 00 00 00
              </a>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => { logout(); navigate('/auth'); toast.success('Déconnecté'); }}
            className="flex-1 py-3 rounded-xl font-semibold text-sm border transition-all"
            style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}
          >
            Se déconnecter
          </button>
          <button
            onClick={() => toast('Vous recevrez une notification par e-mail')}
            className="flex-1 py-3 rounded-xl font-semibold text-sm text-white flex items-center justify-center gap-2"
            style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
          >
            Vérifier le statut <ArrowRight size={14} />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
