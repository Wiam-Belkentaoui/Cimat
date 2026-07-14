import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import {
  QrCode, CheckCircle2, XCircle, Camera, Truck, User, MapPin, Clock,
  RefreshCw, Shield, AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';

type ScanResult = {
  appointmentId: string;
  driver: string;
  truck: string;
  dock: string;
  time: string;
  transporter: string;
  status: 'CONFIRMED' | 'INVALID' | 'ALREADY_CHECKED';
};

const MOCK_VALID: ScanResult = {
  appointmentId: 'APT-2026-0047',
  driver: 'Mohamed Benhaddou',
  truck: '1234-A-50',
  dock: 'Quai A',
  time: '08:30',
  transporter: 'Transport Express S.A.',
  status: 'CONFIRMED',
};

const recentScans = [
  { id: 'APT-0041', truck: '9876-C-30', dock: 'Quai B', time: '07:02', result: 'OK' },
  { id: 'APT-0039', truck: '5432-D-15', dock: 'Quai D', time: '06:45', result: 'OK' },
  { id: 'APT-XXXX', truck: '0000-Z-00', dock: '—', time: '06:30', result: 'REFUSÉ' },
];

export default function GateCheckin() {
  const [scanState, setScanState] = useState<'IDLE' | 'SCANNING' | 'SUCCESS' | 'INVALID'>('IDLE');
  const [result, setResult] = useState<ScanResult | null>(null);
  const [manual, setManual] = useState('');

  const startScan = async () => {
    setScanState('SCANNING');
    await new Promise(r => setTimeout(r, 2000));
    setScanState('SUCCESS');
    setResult(MOCK_VALID);
    toast.success('QR validé — Accès autorisé');
  };

  const handleManual = () => {
    if (!manual.trim()) return;
    if (manual.toUpperCase().startsWith('APT')) {
      setScanState('SUCCESS');
      setResult(MOCK_VALID);
      toast.success('Accès autorisé');
    } else {
      setScanState('INVALID');
      toast.error('QR code invalide');
    }
  };

  const reset = () => { setScanState('IDLE'); setResult(null); setManual(''); };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-black text-slate-900 font-outfit mb-2">Gate Check-in</h1>
        <p className="text-[14px] text-slate-500 font-medium">Validez l'accès des camions au site</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Scanner */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 flex items-center justify-center">
              <QrCode size={18} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 text-sm">Scanner QR Code</h2>
              <p className="text-xs text-slate-400">Pointez la caméra sur le QR du transporteur</p>
            </div>
          </div>

          {/* Camera preview */}
          <div className="aspect-video relative flex items-center justify-center bg-slate-900">
            {scanState === 'IDLE' && (
              <div className="text-center">
                <Camera size={48} className="text-white/20 mx-auto mb-2" />
                <p className="text-white/30 text-sm">Caméra inactive</p>
              </div>
            )}
            {scanState === 'SCANNING' && (
              <div className="flex flex-col items-center">
                <div className="relative w-44 h-44">
                  <div className="absolute inset-0 border-2 border-indigo-400 rounded-xl" />
                  <motion.div
                    className="absolute left-2 right-2 h-0.5 bg-indigo-400"
                    style={{ boxShadow: '0 0 12px #6366F1' }}
                    animate={{ top: ['0%', '100%', '0%'] }}
                    transition={{ duration: 1.8, repeat: Infinity, ease: 'linear' }}
                  />
                </div>
                <p className="text-white/60 text-sm mt-3 animate-pulse">Scan en cours...</p>
              </div>
            )}
            {scanState === 'SUCCESS' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-green-800/40">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 300 }}>
                  <CheckCircle2 size={64} className="text-green-400" />
                </motion.div>
                <p className="text-white font-bold mt-2 text-lg">ACCÈS AUTORISÉ</p>
              </motion.div>
            )}
            {scanState === 'INVALID' && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/40">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                  <XCircle size={64} className="text-red-400" />
                </motion.div>
                <p className="text-white font-bold mt-2 text-lg">ACCÈS REFUSÉ</p>
              </motion.div>
            )}
          </div>

          <div className="p-4 space-y-3">
            {scanState === 'IDLE' && (
              <>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  onClick={startScan}
                  className="w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2"
                  style={{ background: 'linear-gradient(135deg, #4F46E5, #7C3AED)' }}>
                  <Camera size={18} /> Activer le scanner
                </motion.button>
                <div className="flex gap-2">
                  <input type="text" placeholder="Code manuel (ex: APT-2026-0047)"
                    value={manual} onChange={e => setManual(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleManual()}
                    className="flex-1 px-3 py-2.5 rounded-xl text-sm border border-slate-200 outline-none focus:ring-2 focus:ring-indigo-500 bg-slate-50"
                  />
                  <button onClick={handleManual}
                    className="px-4 py-2.5 rounded-xl font-bold text-sm text-white bg-indigo-600">OK</button>
                </div>
              </>
            )}
            {(scanState === 'SUCCESS' || scanState === 'INVALID') && (
              <button onClick={reset}
                className="w-full py-3 rounded-xl font-bold text-sm border border-slate-200 text-slate-600 flex items-center justify-center gap-2">
                <RefreshCw size={15} /> Nouveau scan
              </button>
            )}
          </div>
        </div>

        {/* Right panel */}
        <div className="space-y-4">
          {/* Result details */}
          <AnimatePresence>
            {result && scanState === 'SUCCESS' && (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="bg-white rounded-3xl border border-slate-200 p-5">
                <div className="flex items-center gap-2 mb-4">
                  <Shield size={16} className="text-green-600" />
                  <span className="font-bold text-slate-900 text-sm">Résultat de vérification</span>
                </div>
                <div className="space-y-3">
                  {[
                    { icon: QrCode, label: 'N° RDV', value: result.appointmentId },
                    { icon: User, label: 'Chauffeur', value: result.driver },
                    { icon: Truck, label: 'Camion', value: result.truck },
                    { icon: MapPin, label: 'Quai assigné', value: result.dock },
                    { icon: Clock, label: 'Heure prévue', value: result.time },
                  ].map(item => (
                    <div key={item.label} className="flex items-center gap-3 py-1 border-b border-slate-50 last:border-0">
                      <item.icon size={14} className="text-indigo-500 flex-shrink-0" />
                      <span className="text-xs text-slate-400 flex-1">{item.label}</span>
                      <span className="text-sm font-semibold text-slate-800">{item.value}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 rounded-xl p-3 bg-green-50 text-center text-sm font-bold text-green-700">
                  ✓ Rendez-vous confirmé — Autoriser l'entrée
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Recent scans */}
          <div className="bg-white rounded-3xl border border-slate-200 p-5">
            <h2 className="font-bold text-slate-900 text-sm mb-4 flex items-center gap-2">
              <Clock size={16} className="text-slate-400" /> Scans récents
            </h2>
            <div className="space-y-2">
              {recentScans.map((s, i) => (
                <div key={i} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                  <div className={`w-2 h-2 rounded-full flex-shrink-0 ${s.result === 'OK' ? 'bg-green-500' : 'bg-red-500'}`} />
                  <span className="text-xs font-mono text-slate-500">{s.id}</span>
                  <span className="text-xs text-slate-400 flex-1">{s.truck} · {s.dock}</span>
                  <span className="text-xs text-slate-400">{s.time}</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.result === 'OK' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-600'}`}>{s.result}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
