'use client';
import { useState, useEffect } from 'react';
import { Upload, Plus, Eye, Edit, Trash, Lock, Activity, Cpu, HardDrive } from 'lucide-react';

export default function Dashboard() {
  const [permissions, setPermissions] = useState<any>(null);
  const [file, setFile] = useState<File | null>(null);
  const [rpcStatus, setRpcStatus] = useState("");
  const [isUploading, setIsUploading] = useState(false);

  const check = async () => {
    try {
      const pRes = await fetch('/api/permissions');
      const pData = await pRes.json();
      setPermissions(pData.find((g: any) => g.name === 'işletme')?.metadata || {});
      const lRes = await fetch('/api/logs');
      const lData = await lRes.json();
      const last = lData.find((l: any) => l.action_type === 'RPC_SUCCESS_NOTIFY');
      if (last) setRpcStatus(last.details.file);
    } catch (e) {}
  };

  useEffect(() => { check(); const i = setInterval(check, 5000); return () => clearInterval(i); }, []);

  const handleUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: formData });
    if (res.ok) {
      alert("ANALIZ BASLATILDI\nMuhammed Enes Barış / MYSIS v2.0");
      setIsUploading(false);
    }
  };

  if (!permissions) return <div className="min-h-screen bg-black text-white flex items-center justify-center font-black animate-pulse">CORE LOADING...</div>;

  return (
    <div className="min-h-screen bg-slate-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.3),rgba(255,255,255,0))] text-white p-10 flex flex-col items-center justify-center font-sans overflow-hidden relative">
      {/* Background Orbs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-500/20 rounded-full blur-[120px]" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px]" />

      <div className="w-full max-w-4xl bg-white/[0.02] backdrop-blur-3xl p-16 rounded-[3rem] border border-white/10 shadow-2xl relative z-10 transition-all">
        <div className="absolute top-10 right-12 opacity-5 text-indigo-200"><HardDrive size={120} /></div>
        <h1 className="text-5xl font-black mb-12 italic text-center uppercase tracking-tighter flex items-center justify-center gap-5 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-indigo-500">
          <Cpu className="w-14 h-14 text-blue-400" /> DASHBOARD
        </h1>
        <div className="grid grid-cols-2 gap-5 mb-10">
          {['can_create', 'can_read', 'can_update', 'can_delete'].map(key => (
            <div key={key} className={`p-6 rounded-3xl border border-white/5 font-black flex items-center justify-center gap-3 transition-all duration-500 ${permissions[key] ? 'text-emerald-400 bg-emerald-500/10 shadow-[0_0_30px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/30' : 'text-slate-500 bg-white/5 opacity-50'}`}>
              {key === 'can_create' && <Plus size={22}/>}
              {key === 'can_read' && <Eye size={22}/>}
              {key === 'can_update' && <Edit size={22}/>}
              {key === 'can_delete' && <Trash size={22}/>}
              {key.replace('can_', '').toUpperCase()} {!permissions[key] && <Lock size={18} className="ml-2 opacity-50"/>}
            </div>
          ))}
        </div>
        {permissions.dosya_yukleme ? (
          <div className="space-y-6">
            <div className="relative group perspective">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-[2.5rem] blur opacity-25 group-hover:opacity-40 transition duration-500"></div>
              <div className="relative border border-white/10 rounded-[2.5rem] p-16 text-center hover:border-blue-500/50 transition-all cursor-pointer bg-black/40 backdrop-blur-md">
                <input type="file" id="f" className="hidden" accept=".txt,.png,.jpg,.jpeg,.pdf,.doc,.docx,.xls,.xlsx" onChange={(e) => setFile(e.target.files?.[0] || null)} />
                <label htmlFor="f" className="cursor-pointer flex flex-col items-center">
                  <div className="p-6 bg-white/5 rounded-full mb-6 group-hover:scale-110 group-hover:bg-blue-500/20 transition-all duration-300">
                    <Upload className="text-indigo-300 group-hover:text-blue-400 transition-all" size={48} />
                  </div>
                  <p className="text-xl font-bold uppercase tracking-widest text-slate-300 group-hover:text-white transition-colors">{file ? file.name : "Dosya Yüklemek İçin Tıklayın"}</p>
                </label>
              </div>
            </div>
            <button onClick={handleUpload} disabled={isUploading} className="w-full py-6 mt-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 rounded-3xl font-black text-xl uppercase tracking-widest active:scale-[0.98] transition-all shadow-[0_0_40px_rgba(79,70,229,0.3)]">
              {isUploading ? "PROCESS INITIATED..." : "ANALİZİ BAŞLAT"}
            </button>
          </div>
        ) : (
          <div className="p-12 mt-8 bg-rose-500/10 border border-rose-500/20 rounded-[2.5rem] text-center flex flex-col items-center justify-center">
            <Lock className="text-rose-500 mb-4" size={40} />
            <h3 className="text-rose-400 font-black uppercase text-xl tracking-widest">Yükleme Yetkisi Reddedildi</h3>
          </div>
        )}
        {rpcStatus && (
          <div className="mt-12 p-5 bg-indigo-500/10 border border-indigo-500/20 rounded-2xl flex items-center justify-center gap-4 animate-in slide-in-from-bottom-4 fade-in duration-500 backdrop-blur-sm">
            <Activity className="text-indigo-400 animate-pulse" />
            <span className="text-indigo-300 font-bold uppercase tracking-wider text-sm">RPC CONFIRMATION: {rpcStatus} SUCCESS</span>
          </div>
        )}
      </div>
      <div className="mt-12 opacity-40 font-bold tracking-[1em] uppercase text-xs text-center z-10 text-slate-400">
        System 2026 Admin Panel UI
      </div>
    </div>
  );
}