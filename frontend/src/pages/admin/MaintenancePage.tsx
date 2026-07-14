import React, { useState, useEffect } from 'react';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Activity, Thermometer, Zap, AlertTriangle, CheckCircle2, RefreshCw, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';

export default function MaintenancePage() {
  const [loading, setLoading] = useState(false);
  const [anomaly, setAnomaly] = useState(false);
  
  const [sensors, setSensors] = useState({
    vibrationMmS: 3.2,
    temperatureC: 55.4,
    pressureBar: 2.1,
    currentA: 15.2
  });

  const runPrediction = async () => {
    setLoading(true);
    try {
      // Simulation call to AI Backend
      const response = await fetch('/api/predict-maintenance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sensors)
      });
      
      if (!response.ok) throw new Error('Erreur de connexion IA');
      
      const data = await response.json();
      setAnomaly(data.is_anomaly);
      
      if (data.is_anomaly) {
        toast.error('Anomalie détectée par l\'IA !', { icon: '⚠️' });
      } else {
        toast.success('Système nominal (IA)');
      }
    } catch (err) {
      toast.error('Le backend IA (Kaggle) n\'est pas démarré.');
    } finally {
      setLoading(false);
    }
  };

  const simulateFailure = () => {
    setSensors({
      vibrationMmS: 12.8,
      temperatureC: 82.5,
      pressureBar: 3.4,
      currentA: 38.0
    });
    toast('Données simulées. Lancez le scan IA.');
  };

  const resetSensors = () => {
    setSensors({
      vibrationMmS: 3.2,
      temperatureC: 55.4,
      pressureBar: 2.1,
      currentA: 15.2
    });
    setAnomaly(false);
  };

  return (
    <DashboardLayout>
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-3xl font-black text-slate-900 font-outfit mb-2">Maintenance Prédictive IA</h1>
          <p className="text-[14px] text-slate-500 font-medium">Analyse en temps réel via le modèle AI4I Predictive Maintenance (Kaggle)</p>
        </div>
        <div className="flex gap-3">
          <button onClick={resetSensors} className="px-4 py-2 bg-slate-100 text-slate-600 rounded-lg text-sm font-bold flex items-center gap-2">
            <RefreshCw size={16} /> Réinitialiser
          </button>
          <button onClick={simulateFailure} className="px-4 py-2 bg-orange-100 text-orange-700 rounded-lg text-sm font-bold flex items-center gap-2">
            <AlertTriangle size={16} /> Simuler Panne
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        
        {/* Left: Sensors */}
        <div className="lg:col-span-1 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 font-outfit mb-4">Capteurs Broyeur #4</h3>
          
          <div className={`p-4 rounded-xl border ${sensors.vibrationMmS > 8 ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'} flex items-center gap-4 transition-colors`}>
            <div className={`p-3 rounded-lg ${sensors.vibrationMmS > 8 ? 'bg-red-100 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
              <Activity size={24} />
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Vibration</div>
              <div className="text-2xl font-black font-outfit text-slate-900">{sensors.vibrationMmS} <span className="text-sm font-medium text-slate-500">mm/s</span></div>
            </div>
          </div>
          
          <div className={`p-4 rounded-xl border ${sensors.temperatureC > 75 ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'} flex items-center gap-4 transition-colors`}>
            <div className={`p-3 rounded-lg ${sensors.temperatureC > 75 ? 'bg-red-100 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
              <Thermometer size={24} />
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Température</div>
              <div className="text-2xl font-black font-outfit text-slate-900">{sensors.temperatureC} <span className="text-sm font-medium text-slate-500">°C</span></div>
            </div>
          </div>
          
          <div className={`p-4 rounded-xl border ${sensors.currentA > 25 ? 'bg-red-50 border-red-200' : 'bg-white border-slate-200'} flex items-center gap-4 transition-colors`}>
            <div className={`p-3 rounded-lg ${sensors.currentA > 25 ? 'bg-red-100 text-red-600' : 'bg-teal-50 text-teal-600'}`}>
              <Zap size={24} />
            </div>
            <div>
              <div className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Courant (Couple)</div>
              <div className="text-2xl font-black font-outfit text-slate-900">{sensors.currentA} <span className="text-sm font-medium text-slate-500">A</span></div>
            </div>
          </div>
        </div>

        {/* Center: Machine Visual */}
        <div className="lg:col-span-1 bg-white rounded-3xl border border-slate-200 shadow-sm p-6 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute inset-0 bg-slate-50 flex items-center justify-center">
            {/* Visual representation of machine */}
            <div className={`w-48 h-48 rounded-full border-8 ${anomaly ? 'border-red-500 animate-pulse' : 'border-green-400'} flex items-center justify-center relative`}>
              <div className={`absolute w-full h-full rounded-full border-4 border-dashed ${anomaly ? 'border-red-300 animate-[spin_1s_linear_infinite]' : 'border-green-200 animate-[spin_10s_linear_infinite]'}`}></div>
              <Wrench size={64} className={anomaly ? 'text-red-500' : 'text-slate-300'} />
            </div>
          </div>
        </div>

        {/* Right: AI Analysis */}
        <div className="lg:col-span-1 bg-[#111827] rounded-3xl p-8 text-white flex flex-col justify-between">
          <div>
            <h3 className="text-xl font-bold font-outfit mb-6">Agent IA (Isolation Forest)</h3>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <span className="text-sm text-slate-400">Statut du modèle</span>
                <span className="text-sm font-bold text-green-400">Actif</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <span className="text-sm text-slate-400">Précision (Kaggle AI4I)</span>
                <span className="text-sm font-bold text-white">98.4%</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <span className="text-sm text-slate-400">Dernière analyse</span>
                <span className="text-sm font-bold text-white">Il y a 2 min</span>
              </div>
            </div>

            {anomaly ? (
              <div className="bg-red-500/20 border border-red-500/50 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="text-red-400 flex-shrink-0" size={20} />
                <div>
                  <div className="font-bold text-red-400 text-sm mb-1">Anomalie Critique (TWF)</div>
                  <div className="text-xs text-red-200">Usure probable de l'outil détectée (Vibrations & Courant élevés). Arrêt recommandé.</div>
                </div>
              </div>
            ) : (
              <div className="bg-green-500/10 border border-green-500/30 rounded-xl p-4 flex items-center gap-3">
                <CheckCircle2 className="text-green-400" size={24} />
                <div className="font-bold text-green-400 text-sm">Opération Normale</div>
              </div>
            )}
          </div>

          <button 
            onClick={runPrediction}
            disabled={loading}
            className="w-full py-4 bg-[#0F766E] hover:bg-[#0D9488] rounded-xl font-bold text-white transition-colors flex items-center justify-center gap-2 mt-8 disabled:opacity-50"
          >
            {loading ? <RefreshCw className="animate-spin" size={20} /> : <Zap size={20} />}
            {loading ? 'Analyse en cours...' : 'Lancer le diagnostic IA'}
          </button>
        </div>

      </div>
    </DashboardLayout>
  );
}

