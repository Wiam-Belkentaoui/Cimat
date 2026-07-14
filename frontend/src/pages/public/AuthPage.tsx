import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Globe, Truck, Building2, ArrowRight, Shield, CheckCircle, Loader2 } from 'lucide-react';
import { useAuthStore, DEMO_USERS } from '../../stores/auth.store';
import toast from 'react-hot-toast';

export default function AuthPage() {
  const navigate = useNavigate();
  const { setUser } = useAuthStore();
  const [loading, setLoading] = useState<string | null>(null);

  const handleDemoLogin = async (role: 'transporter' | 'admin' | 'guard') => {
    setLoading(role);
    await new Promise(res => setTimeout(res, 1200));
    const demo = DEMO_USERS[role];
    setUser(demo.user, demo.token);
    toast.success(`Connecté en tant que ${demo.user.name}`);
    if (role === 'transporter') navigate('/dashboard');
    else navigate('/admin');
    setLoading(null);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: 'var(--bg-base)' }}
    >
      {/* Background */}
      <div className="absolute inset-0 animated-gradient" />
      <div className="absolute inset-0"
        style={{ backgroundImage: 'radial-gradient(circle at 30% 50%, rgba(249,115,22,0.08) 0%, transparent 50%), radial-gradient(circle at 70% 30%, rgba(14,165,233,0.08) 0%, transparent 50%)' }}
      />
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage: 'linear-gradient(var(--border-default) 1px, transparent 1px), linear-gradient(90deg, var(--border-default) 1px, transparent 1px)', backgroundSize: '60px 60px' }}
      />

      <div className="relative z-10 w-full max-w-md px-4">
        {/* Back link */}
        <motion.a href="/" className="inline-flex items-center gap-2 mb-8 text-sm"
          style={{ color: 'var(--text-muted)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
        >
          ← Retour à l'accueil
        </motion.a>

        {/* Card */}
        <motion.div
          className="rounded-2xl overflow-hidden"
          style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-default)', boxShadow: 'var(--shadow-elevated)' }}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {/* Header */}
          <div className="p-8 pb-6 text-center" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
            <div className="flex justify-center mb-4">
              <svg width="48" height="48" viewBox="0 0 120 120" fill="none">
                <circle cx="60" cy="40" r="28" stroke="#2B6CB0" strokeWidth="8" fill="none" strokeDasharray="140 44"/>
                <path d="M48 52 L60 28 L72 52" fill="#F97316"/>
                <path d="M54 52 L60 36 L66 52" fill="#EA580C"/>
              </svg>
            </div>
            <h1 className="text-2xl font-black">Espace Sécurisé CIMAT</h1>
            <p className="text-sm mt-2" style={{ color: 'var(--text-secondary)' }}>
              Authentification via Google OAuth 2.0 — aucun mot de passe stocké
            </p>
          </div>

          {/* Google OAuth Button (production) */}
          <div className="p-8 space-y-4">
            <button
              className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl font-semibold transition-all"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-default)', color: 'var(--text-primary)' }}
              onClick={() => toast('🔧 Google OAuth configuré en production. Utilisez les accès démo ci-dessous.', { duration: 4000 })}
            >
              <Globe size={20} style={{ color: '#4285F4' }} />
              Continuer avec Google
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px" style={{ background: 'var(--border-subtle)' }} />
              <span className="text-xs font-medium" style={{ color: 'var(--text-muted)' }}>Accès démo</span>
              <div className="flex-1 h-px" style={{ background: 'var(--border-subtle)' }} />
            </div>

            {/* Demo accounts */}
            {[
              { role: 'transporter' as const, label: 'Transport Express S.A.', sub: 'Transporteur Approuvé', icon: Truck, color: '#F97316' },
              { role: 'admin' as const, label: 'Admin — Khadija Benali', sub: 'Super Administrateur', icon: Shield, color: '#0EA5E9' },
              { role: 'guard' as const, label: 'Garde — Hassan Moussaoui', sub: 'Poste de Garde', icon: Building2, color: '#22C55E' },
            ].map((demo) => (
              <motion.button
                key={demo.role}
                onClick={() => handleDemoLogin(demo.role)}
                disabled={loading !== null}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-left"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}
                whileHover={{ borderColor: demo.color, scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
              >
                <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${demo.color}18` }}
                >
                  {loading === demo.role ? (
                    <Loader2 size={18} style={{ color: demo.color }} className="animate-spin" />
                  ) : (
                    <demo.icon size={18} style={{ color: demo.color }} />
                  )}
                </div>
                <div className="flex-1">
                  <div className="font-semibold text-sm" style={{ color: 'var(--text-primary)' }}>{demo.label}</div>
                  <div className="text-xs" style={{ color: 'var(--text-muted)' }}>{demo.sub}</div>
                </div>
                <ArrowRight size={16} style={{ color: 'var(--text-muted)' }} />
              </motion.button>
            ))}
          </div>

          {/* Footer */}
          <div className="px-8 pb-6 text-center">
            <div className="flex items-center justify-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
              <Shield size={12} />
              <span>Connexion sécurisée SSL · RGPD Conforme · ISO 27001</span>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
