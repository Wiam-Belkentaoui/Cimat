import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QrCode, Camera, CheckCircle2, XCircle, RefreshCw, Truck, Clock, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';

const MOCK_QR_RESULT = {
  appointmentId: 'APT-2026-0047',
  driver: 'Mohamed Benhaddou',
  truck: '1234-A-50',
  dock: 'Quai A',
  scheduledTime: '08:30',
  status: 'CONFIRMED',
};

type ScanState = 'IDLE' | 'SCANNING' | 'SUCCESS' | 'ERROR';

export default function ScanPage() {
  const [scanState, setScanState] = useState<ScanState>('IDLE');
  const [result, setResult] = useState<typeof MOCK_QR_RESULT | null>(null);
  const [manualCode, setManualCode] = useState('');

  const startScan = async () => {
    setScanState('SCANNING');
    await new Promise(r => setTimeout(r, 2500));
    // Mock: always finds a valid QR code
    setScanState('SUCCESS');
    setResult(MOCK_QR_RESULT);
    toast.success('QR code scanné avec succès !');
  };

  const handleManual = () => {
    if (!manualCode.trim()) { toast.error('Entrez un code'); return; }
    if (manualCode.toUpperCase().startsWith('APT')) {
      setScanState('SUCCESS');
      setResult(MOCK_QR_RESULT);
      toast.success('Code validé !');
    } else {
      setScanState('ERROR');
      toast.error('Code invalide ou inconnu');
    }
  };

  const reset = () => { setScanState('IDLE'); setResult(null); setManualCode(''); };

  return (
    <div className="min-h-screen p-6 font-inter" style={{ background: 'var(--bg-base)' }}>
      <div className="mb-8">
        <h1 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>Scan QR Code</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>Validez votre entrée sur le site CIMAT</p>
      </div>

      <div className="max-w-sm mx-auto">
        {/* Scanner area */}
        <motion.div
          className="rounded-3xl border overflow-hidden mb-6"
          style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="aspect-square relative flex items-center justify-center" style={{ background: '#0F172A' }}>
            {scanState === 'IDLE' && (
              <div className="text-center">
                <div className="w-24 h-24 rounded-2xl mx-auto mb-4 flex items-center justify-center border-2 border-dashed border-white/20">
                  <QrCode size={40} className="text-white/40" />
                </div>
                <p className="text-white/50 text-sm">Appuyez sur "Scanner"</p>
              </div>
            )}

            {scanState === 'SCANNING' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                {/* Animated scanning frame */}
                <div className="relative w-48 h-48">
                  <div className="absolute inset-0 border-2 border-indigo-400 rounded-2xl" />
                  <motion.div
                    className="absolute left-0 right-0 h-0.5 bg-indigo-400 shadow-lg"
                    style={{ boxShadow: '0 0 12px #6366F1' }}
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                  />
                  {/* Corners */}
                  {[['top-0 left-0', 'rounded-tl-xl'], ['top-0 right-0', 'rounded-tr-xl'], ['bottom-0 left-0', 'rounded-bl-xl'], ['bottom-0 right-0', 'rounded-br-xl']].map(([pos, rad], i) => (
                    <div key={i} className={`absolute w-6 h-6 border-2 border-indigo-400 ${pos} ${rad}`} />
                  ))}
                </div>
                <p className="text-white/70 text-sm mt-4 animate-pulse">Scan en cours...</p>
              </div>
            )}

            {scanState === 'SUCCESS' && (
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center bg-green-900/40"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              >
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200 }}>
                  <CheckCircle2 size={64} className="text-green-400" />
                </motion.div>
                <p className="text-white font-bold mt-2">Accès Autorisé</p>
              </motion.div>
            )}

            {scanState === 'ERROR' && (
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/40"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              >
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' }}>
                  <XCircle size={64} className="text-red-400" />
                </motion.div>
                <p className="text-white font-bold mt-2">Code Invalide</p>
              </motion.div>
            )}
          </div>

          {/* Controls */}
          <div className="p-4 space-y-3">
            {scanState === 'IDLE' && (
              <>
                <motion.button
                  whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  onClick={startScan}
                  className="w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #6366F1, #8B5CF6)' }}
                >
                  <Camera size={18} /> Scanner avec la caméra
                </motion.button>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Entrer code manuellement..."
                    value={manualCode}
                    onChange={e => setManualCode(e.target.value)}
                    className="flex-1 px-3 py-2.5 rounded-xl text-sm border outline-none"
                    style={{ background: 'var(--bg-base)', borderColor: 'var(--border-default)', color: 'var(--text-primary)' }}
                    onKeyDown={e => e.key === 'Enter' && handleManual()}
                  />
                  <button
                    onClick={handleManual}
                    className="px-4 py-2.5 rounded-xl font-bold text-sm text-white"
                    style={{ background: '#0EA5E9' }}
                  >
                    OK
                  </button>
                </div>
              </>
            )}
            {(scanState === 'SUCCESS' || scanState === 'ERROR') && (
              <button onClick={reset} className="w-full py-3 rounded-xl font-bold text-sm border flex items-center justify-center gap-2"
                style={{ borderColor: 'var(--border-default)', color: 'var(--text-secondary)' }}>
                <RefreshCw size={16} /> Nouveau scan
              </button>
            )}
          </div>
        </motion.div>

        {/* Result card */}
        <AnimatePresence>
          {result && scanState === 'SUCCESS' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="rounded-2xl border p-5 space-y-3"
              style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
            >
              <h3 className="font-black text-base" style={{ color: 'var(--text-primary)' }}>Détails du rendez-vous</h3>
              {[
                { icon: QrCode, label: 'N° RDV', value: result.appointmentId },
                { icon: Truck, label: 'Camion', value: result.truck },
                { icon: MapPin, label: 'Quai', value: result.dock },
                { icon: Clock, label: 'Heure prévue', value: result.scheduledTime },
              ].map(item => (
                <div key={item.label} className="flex items-center gap-3">
                  <item.icon size={15} style={{ color: '#6366F1' }} />
                  <span className="text-xs font-medium flex-1" style={{ color: 'var(--text-muted)' }}>{item.label}</span>
                  <span className="text-sm font-bold" style={{ color: 'var(--text-primary)' }}>{item.value}</span>
                </div>
              ))}
              <div className="rounded-xl p-3 text-center font-bold text-sm text-green-500" style={{ background: '#22C55E18' }}>
                ✓ Accès autorisé — Bienvenue sur le site CIMAT
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
