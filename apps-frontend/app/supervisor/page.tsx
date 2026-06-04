'use client';
import { useState, useEffect } from 'react';
import { Shield, Save, CheckSquare, Square } from 'lucide-react';

export default function SupervisorPanel() {
  const [groups, setGroups] = useState([]);
  const [selected, setSelected] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  const fetchG = async () => {
    try {
      const res = await fetch('/api/permissions');
      const data = await res.json();
      setGroups(data);
      if (selected) setSelected(data.find((g: any) => g.id === selected.id));
    } catch (e) {}
  };

  useEffect(() => { fetchG(); }, []);

  const toggle = (k: string) => {
    const n = { ...selected.metadata, [k]: !selected.metadata[k] };
    setSelected({ ...selected, metadata: n });
  };

  const save = async () => {
    setLoading(true);
    await fetch('/api/permissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ groupId: selected.id, newMetadata: selected.metadata }),
    });
    await fetchG();
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-black text-white p-10 flex flex-col items-center">
      <div className="w-full max-w-6xl">
        <header className="flex justify-between items-center mb-10 border-b border-slate-800 pb-5">
          <h1 className="text-4xl font-black italic text-blue-500 uppercase">MYSIS / Supervisor</h1>
          <span className="font-black text-slate-700 italic uppercase">Muhammed Enes Barış</span>
        </header>
        <div className="grid grid-cols-12 gap-8">
          <div className="col-span-4 space-y-4">
            {groups.map((g: any) => (
              <button key={g.id} onClick={() => setSelected(g)} className={`w-full text-left p-8 rounded-3xl border-2 transition-all ${selected?.id === g.id ? 'bg-blue-600 border-blue-400' : 'bg-slate-900 border-slate-800 opacity-40'}`}>
                <span className="font-black text-xl uppercase italic tracking-tighter">{g.name}</span>
              </button>
            ))}
          </div>
          <div className="col-span-8">
            {selected ? (
              <div className="bg-slate-900 p-12 rounded-[3rem] border border-slate-800">
                <div className="grid grid-cols-2 gap-5">
                  {Object.keys(selected.metadata).map(k => (
                    <div key={k} onClick={() => toggle(k)} className="flex items-center justify-between p-6 bg-black rounded-2xl border border-slate-800 cursor-pointer hover:border-blue-500 transition-all">
                      <span className="font-black text-slate-400 uppercase text-xs tracking-widest">{k.replace('_', ' ')}</span>
                      {selected.metadata[k] ? <CheckSquare className="text-blue-500" /> : <Square className="text-slate-800" />}
                    </div>
                  ))}
                </div>
                <button onClick={save} className="w-full mt-10 py-7 bg-blue-600 rounded-2xl font-black text-2xl uppercase italic shadow-2xl">{loading ? 'KAYDEDİLİYOR...' : 'DEĞİŞİKLİKLERİ YAYINLA'}</button>
              </div>
            ) : <div className="p-32 border-4 border-dashed border-slate-900 rounded-[4rem] text-center font-black text-slate-800 text-3xl uppercase italic tracking-tighter">BİR GRUP SEÇİNİZ</div>}
          </div>
        </div>
      </div>
    </div>
  );
}