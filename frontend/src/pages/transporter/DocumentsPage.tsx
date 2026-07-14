import React, { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useDropzone } from 'react-dropzone';
import { FileText, Upload, Trash2, Eye, Download, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';

interface Doc {
  id: string;
  name: string;
  type: string;
  size: string;
  status: 'VALID' | 'PENDING' | 'EXPIRED';
  uploadedAt: string;
}

const MOCK_DOCS: Doc[] = [
  { id: '1', name: 'CMR_Transport_2026.pdf', type: 'CMR', size: '245 KB', status: 'VALID', uploadedAt: '2026-07-01' },
  { id: '2', name: 'KBIS_Express_2026.pdf', type: 'KBIS', size: '128 KB', status: 'VALID', uploadedAt: '2026-06-15' },
  { id: '3', name: 'Carte_Grise_1234A50.pdf', type: 'Carte Grise', size: '89 KB', status: 'PENDING', uploadedAt: '2026-07-05' },
  { id: '4', name: 'Assurance_Camion_2025.pdf', type: 'Assurance', size: '312 KB', status: 'EXPIRED', uploadedAt: '2025-12-31' },
];

const statusIcon = (s: Doc['status']) => ({
  VALID: <CheckCircle2 size={14} className="text-green-500" />,
  PENDING: <Clock size={14} className="text-yellow-500" />,
  EXPIRED: <AlertTriangle size={14} className="text-red-500" />,
}[s]);

const statusStyle = (s: Doc['status']) => ({
  VALID: 'bg-green-500/15 text-green-500',
  PENDING: 'bg-yellow-500/15 text-yellow-500',
  EXPIRED: 'bg-red-500/15 text-red-500',
}[s]);

const statusLabel = (s: Doc['status']) => ({ VALID: 'Valide', PENDING: 'En vérification', EXPIRED: 'Expiré' }[s]);

export default function DocumentsPage() {
  const [docs, setDocs] = useState<Doc[]>(MOCK_DOCS);

  const onDrop = useCallback((accepted: File[]) => {
    accepted.forEach(file => {
      const newDoc: Doc = {
        id: Date.now().toString(),
        name: file.name,
        type: 'Document',
        size: `${Math.round(file.size / 1024)} KB`,
        status: 'PENDING',
        uploadedAt: new Date().toISOString().split('T')[0],
      };
      setDocs(prev => [newDoc, ...prev]);
      toast.success(`${file.name} téléversé !`);
    });
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'application/pdf': ['.pdf'], 'image/*': ['.jpg', '.jpeg', '.png'] },
    maxSize: 10 * 1024 * 1024,
  });

  const handleDelete = (id: string) => {
    setDocs(prev => prev.filter(d => d.id !== id));
    toast.success('Document supprimé');
  };

  return (
    <div className="min-h-screen p-6 font-inter" style={{ background: 'var(--bg-base)' }}>
      <div className="mb-8">
        <h1 className="text-3xl font-black" style={{ color: 'var(--text-primary)' }}>Mes Documents</h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>CMR, KBIS, Carte Grise, Assurance</p>
      </div>

      {/* Dropzone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border-2 border-dashed p-8 text-center mb-6 transition-all"
        style={{
          borderColor: isDragActive ? '#6366F1' : 'var(--border-default)',
          background: isDragActive ? '#6366F108' : 'var(--bg-elevated)',
        }}
      >
        <div {...getRootProps()} className="cursor-pointer">
          <input {...getInputProps()} />
        <div className="w-14 h-14 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: '#6366F115' }}>
          <Upload size={24} style={{ color: '#6366F1' }} />
        </div>
        <p className="font-semibold mb-1" style={{ color: 'var(--text-primary)' }}>
          {isDragActive ? 'Déposez ici...' : 'Glissez vos fichiers ou cliquez pour sélectionner'}
        </p>
        <p className="text-xs" style={{ color: 'var(--text-muted)' }}>PDF, JPG, PNG — Max 10 MB</p>
        </div>
      </motion.div>

      {/* Documents list */}
      <div className="space-y-3">
        {docs.map((doc, i) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.06 }}
            className="rounded-2xl border p-4 flex items-center gap-4"
            style={{ background: 'var(--bg-elevated)', borderColor: 'var(--border-default)' }}
          >
            <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: '#6366F115' }}>
              <FileText size={18} style={{ color: '#6366F1' }} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate" style={{ color: 'var(--text-primary)' }}>{doc.name}</p>
              <div className="flex items-center gap-3 mt-0.5 text-xs" style={{ color: 'var(--text-muted)' }}>
                <span>{doc.type}</span>
                <span>·</span>
                <span>{doc.size}</span>
                <span>·</span>
                <span>{doc.uploadedAt}</span>
              </div>
            </div>
            <span className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${statusStyle(doc.status)}`}>
              {statusIcon(doc.status)} {statusLabel(doc.status)}
            </span>
            <div className="flex items-center gap-1">
              <button
                onClick={() => toast('Aperçu non disponible en mode démo')}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10"
              >
                <Eye size={14} style={{ color: 'var(--text-muted)' }} />
              </button>
              <button
                onClick={() => toast('Téléchargement non disponible en mode démo')}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/10"
              >
                <Download size={14} style={{ color: 'var(--text-muted)' }} />
              </button>
              <button
                onClick={() => handleDelete(doc.id)}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-red-500/10"
              >
                <Trash2 size={14} className="text-red-400" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
