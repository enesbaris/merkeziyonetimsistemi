'use client';
import { useState, useEffect } from 'react';
import { Shield, Save, CheckCircle, XCircle, RefreshCw } from 'lucide-react';

export default function SupervisorPanel() {
  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchGroups = async () => {
    const res = await fetch('/api/permissions');
    const data = await res.json();
    setGroups(data);
    if (selectedGroup) {
      const updated = data.find((g: any) => g.id === selectedGroup.id);
      setSelectedGroup(updated);
    }
  };

  useEffect(() => {
    fetchGroups();
  }, []);

  const toggleFeature = (feature: string) => {
    const updatedMetadata = { 
      ...selectedGroup.metadata, 
      [feature]: !selectedGroup.metadata[feature] 
    };
    setSelectedGroup({ ...selectedGroup, metadata: updatedMetadata });
  };

  const savePermissions = async () => {
    setLoading(true);
    await fetch('/api/permissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ groupId: selectedGroup.id, newMetadata: selectedGroup.metadata }),
    });
    await fetchGroups();
    setLoading(false);
    alert('Yetkiler Veritabanına Yazıldı!');
  };

  return (
    <div className="p-8 min-h-screen font-sans bg-slate-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(120,119,198,0.15),rgba(255,255,255,0))] text-slate-200">
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-500/20 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-indigo-500/10 rounded-full blur-[150px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto relative z-10">
        <header className="flex justify-between items-center mb-12 bg-white/[0.02] border border-white/5 backdrop-blur-xl p-8 rounded-[2.5rem] shadow-2xl">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.3)]">
              <Shield className="text-white w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-indigo-300 uppercase tracking-wider">
                Supervisor Manager
              </h1>
              <p className="text-slate-400 font-bold uppercase tracking-[0.2em] text-xs">MYSIS Core System / Role Assignment</p>
            </div>
          </div>
          <button onClick={fetchGroups} className="p-4 bg-slate-900 border border-slate-700 hover:border-blue-500 hover:bg-slate-800 rounded-xl transition duration-300 shadow-lg">
            <RefreshCw className={loading ? "animate-spin text-blue-400" : "text-blue-400"} />
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-4">
            <h2 className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] pl-4 mb-6">Mevcut Gruplar</h2>
            <div className="space-y-4">
              {groups.map((g: any) => (
                <button 
                  key={g.id}
                  onClick={() => setSelectedGroup(g)}
                  className={`w-full text-left p-6 flex flex-col gap-2 rounded-[2rem] border transition-all duration-300 ${
                    selectedGroup?.id === g.id 
                    ? 'bg-gradient-to-br from-blue-600/20 to-indigo-600/20 border-blue-500/50 shadow-[0_0_40px_rgba(59,130,246,0.15)] ring-1 ring-blue-500/50' 
                    : 'bg-white/[0.02] border-white/5 hover:border-blue-500/30 hover:bg-white/[0.04]'
                  }`}
                >
                  <div className={`font-black text-xl uppercase tracking-widest ${selectedGroup?.id === g.id ? 'text-blue-400' : 'text-slate-300'}`}>{g.name}</div>
                  <div className="text-xs font-bold uppercase tracking-widest text-slate-500 bg-slate-900 px-3 py-1 rounded-full w-fit">ID: {g.id}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-8">
            {selectedGroup ? (
              <div className="bg-white/[0.02] border border-white/5 p-10 rounded-[2.5rem] backdrop-blur-xl animate-in fade-in slide-in-from-right-8 duration-500 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px]" />
                
                <h2 className="text-3xl font-black mb-8 pb-6 border-b border-white/10 uppercase tracking-widest flex items-center gap-3">
                  <span className="text-blue-400">{selectedGroup.name}</span> 
                  <span className="text-slate-500 text-xl">/ YETKİLENDİRME</span>
                </h2>
                
                <div className="space-y-12 relative z-10">
                  <div>
                    <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest mb-6">CRUD (Veri Erişimi)</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {['can_create', 'can_read', 'can_update', 'can_delete'].map(feature => (
                        <div 
                          key={feature} 
                          onClick={() => toggleFeature(feature)}
                          className={`flex items-center justify-between p-6 rounded-2xl border cursor-pointer transition-all duration-300 group ${selectedGroup.metadata[feature] ? 'bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.1)] hover:border-emerald-500/50' : 'bg-slate-900 border-slate-800 hover:border-rose-500/30'}`}
                        >
                          <span className={`capitalize font-bold tracking-widest text-sm ${selectedGroup.metadata[feature] ? 'text-emerald-400' : 'text-slate-500 group-hover:text-rose-400'}`}>
                            {feature.replace('can_', 'Kayıt ').toUpperCase()}
                          </span>
                          {selectedGroup.metadata[feature] ? 
                            <CheckCircle className="text-emerald-500 w-6 h-6" /> : 
                            <XCircle className="text-slate-600 group-hover:text-rose-500 w-6 h-6" />
                          }
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-black text-indigo-400 uppercase tracking-widest mb-6">Modüller ve Ekranlar</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {['ogrenci_listesi', 'isletme_paneli', 'dosya_yukleme', 'ai_analiz'].map(feature => (
                        <div 
                          key={feature} 
                          onClick={() => toggleFeature(feature)}
                          className={`flex items-center justify-between p-6 rounded-2xl border cursor-pointer transition-all duration-300 group ${selectedGroup.metadata[feature] ? 'bg-blue-500/10 border-blue-500/30 shadow-[0_0_20px_rgba(59,130,246,0.1)] hover:border-blue-500/50' : 'bg-slate-900 border-slate-800 hover:border-rose-500/30'}`}
                        >
                          <span className={`capitalize font-bold tracking-widest text-sm ${selectedGroup.metadata[feature] ? 'text-blue-400' : 'text-slate-500 group-hover:text-rose-400'}`}>
                            {feature.replace('_', ' ')}
                          </span>
                          {selectedGroup.metadata[feature] ? 
                            <CheckCircle className="text-blue-500 w-6 h-6" /> : 
                            <XCircle className="text-slate-600 group-hover:text-rose-500 w-6 h-6" />
                          }
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <button 
                  onClick={savePermissions}
                  disabled={loading}
                  className="mt-12 w-full py-6 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 disabled:from-slate-800 disabled:to-slate-800 rounded-2xl font-black text-xl uppercase tracking-widest shadow-[0_0_40px_rgba(79,70,229,0.3)] transition-all active:scale-[0.98] flex items-center justify-center gap-4 relative z-10"
                >
                  <Save /> {loading ? "KAYDEDİLİYOR..." : "DEĞİŞİKLİKLERİ YAYINLA"}
                </button>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center border-2 border-dashed border-white/5 rounded-[2.5rem] p-20 text-slate-500/50 bg-white/[0.01]">
                <div className="text-center font-bold uppercase tracking-widest">
                  Düzenlemek için sol taraftan bir grup seçin.
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}