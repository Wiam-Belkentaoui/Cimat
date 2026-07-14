import React, { useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { Globe, FileText, Image, Type, Save, Eye, Plus, Trash2, GripVertical, Edit3, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface Block {
  id: string;
  type: 'hero' | 'text' | 'feature' | 'cta';
  title: string;
  content: string;
  visible: boolean;
}

const DEFAULT_BLOCKS: Block[] = [
  { id: 'hero', type: 'hero', title: 'Section Hero (Accueil)', content: 'CIMAT Atlas — La plateforme logistique intelligente pour le transport de ciment.', visible: true },
  { id: 'features', type: 'feature', title: 'Section Fonctionnalités', content: 'Réservation IA · Suivi en temps réel · QR Code Gate · Maintenance prédictive', visible: true },
  { id: 'about', type: 'text', title: 'Section À propos', content: 'CIMAT El Ksiba est le leader du secteur cimentier au Maroc avec plus de 40 ans d\'expertise.', visible: true },
  { id: 'cta', type: 'cta', title: 'Appel à l\'action', content: 'Rejoignez notre réseau de transporteurs agréés CIMAT. Inscription gratuite.', visible: true },
];

const blockIcon = (type: Block['type']) => ({
  hero: <Globe size={14} />,
  text: <Type size={14} />,
  feature: <FileText size={14} />,
  cta: <Image size={14} />,
}[type]);

const blockColor = (type: Block['type']) => ({
  hero: '#6366F1',
  text: '#0EA5E9',
  feature: '#22C55E',
  cta: '#F97316',
}[type]);

export default function CmsPage() {
  const [blocks, setBlocks] = useState<Block[]>(DEFAULT_BLOCKS);
  const [editing, setEditing] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const updateBlock = (id: string, changes: Partial<Block>) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, ...changes } : b));
    setSaved(false);
  };

  const toggleVisibility = (id: string) => {
    setBlocks(prev => prev.map(b => b.id === id ? { ...b, visible: !b.visible } : b));
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    toast.success('Modifications sauvegardées !');
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-slate-900 font-outfit mb-2">CMS No-Code</h1>
          <p className="text-[14px] text-slate-500 font-medium">Modifiez le contenu de la page d'accueil sans code</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => toast('Aperçu disponible en production')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm border border-slate-200 text-slate-600 hover:bg-slate-50 transition-all">
            <Eye size={15} /> Aperçu
          </button>
          <motion.button
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}
            onClick={handleSave}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-white shadow-md"
            style={{ background: saved ? 'linear-gradient(135deg, #22C55E, #16A34A)' : 'linear-gradient(135deg, #1F3B57, #2E5C8A)' }}>
            {saved ? <CheckCircle2 size={15} /> : <Save size={15} />}
            {saved ? 'Sauvegardé !' : 'Sauvegarder'}
          </motion.button>
        </div>
      </div>

      {/* Page structure */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Block list */}
        <div className="lg:col-span-1 space-y-3">
          <p className="text-xs font-black uppercase tracking-widest text-slate-400 px-1 mb-3">Blocs de contenu</p>
          {blocks.map((block, i) => (
            <motion.button
              key={block.id}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={() => setEditing(block.id)}
              className={`w-full flex items-center gap-3 p-3 rounded-2xl border text-left transition-all ${
                editing === block.id
                  ? 'border-indigo-300 bg-indigo-50'
                  : 'border-slate-200 bg-white hover:bg-slate-50'
              }`}
            >
              <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                style={{ background: `${blockColor(block.type)}18`, color: blockColor(block.type) }}>
                {blockIcon(block.type)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-slate-800 truncate">{block.title}</p>
                <p className="text-[10px] text-slate-400 truncate">{block.content.substring(0, 40)}...</p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={e => { e.stopPropagation(); toggleVisibility(block.id); }}
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${block.visible ? 'bg-green-100 text-green-600' : 'bg-slate-100 text-slate-400'}`}
                >
                  {block.visible ? 'ON' : 'OFF'}
                </button>
              </div>
            </motion.button>
          ))}
        </div>

        {/* Editor */}
        <div className="lg:col-span-2">
          {editing ? (() => {
            const block = blocks.find(b => b.id === editing)!;
            return (
              <motion.div
                key={editing}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6"
              >
                <div className="flex items-center gap-3 mb-5">
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                    style={{ background: `${blockColor(block.type)}18`, color: blockColor(block.type) }}>
                    {blockIcon(block.type)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{block.title}</h3>
                    <p className="text-xs text-slate-400 capitalize">{block.type} block</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Titre du bloc</label>
                    <input
                      type="text"
                      value={block.title}
                      onChange={e => updateBlock(block.id, { title: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-indigo-300 bg-slate-50"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">Contenu</label>
                    <textarea
                      rows={5}
                      value={block.content}
                      onChange={e => updateBlock(block.id, { content: e.target.value })}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-indigo-300 bg-slate-50 resize-none"
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <div>
                      <p className="text-sm font-bold text-slate-700">Visibilité</p>
                      <p className="text-xs text-slate-400">Afficher ce bloc sur la landing page</p>
                    </div>
                    <button
                      onClick={() => toggleVisibility(block.id)}
                      className={`w-12 h-6 rounded-full transition-all relative ${block.visible ? 'bg-indigo-500' : 'bg-slate-200'}`}
                    >
                      <div className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${block.visible ? 'right-0.5' : 'left-0.5'}`} />
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex gap-2 pt-4 border-t border-slate-100">
                  <button onClick={() => setEditing(null)}
                    className="flex-1 py-2.5 rounded-xl text-sm font-semibold border border-slate-200 text-slate-500">
                    Fermer
                  </button>
                  <button onClick={handleSave}
                    className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white"
                    style={{ background: 'linear-gradient(135deg, #1F3B57, #2E5C8A)' }}>
                    Sauvegarder
                  </button>
                </div>
              </motion.div>
            );
          })() : (
            <div className="bg-white rounded-3xl border border-slate-200 h-64 flex items-center justify-center text-slate-400 text-sm">
              <div className="text-center">
                <Edit3 size={32} className="mx-auto mb-3 text-slate-200" />
                Sélectionnez un bloc pour l'éditer
              </div>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
