'use client';
import { useEffect, useRef, useState } from 'react';
import grapesjs from 'grapesjs';
import 'grapesjs/dist/css/grapes.min.css';
import { Save, LayoutDashboard, Cpu } from 'lucide-react';
import Link from 'next/link';

export default function GrapesEditor() {
  const editorRef = useRef<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const init = async () => {
      const res = await fetch('/api/content/latest');
      const data = await res.json();
      const editor = grapesjs.init({
        container: '#gjs',
        height: 'calc(100vh - 80px)',
        width: '100%',
        storageManager: false,
        panels: { defaults: [] },
        canvas: {}
      });
      if (data.html) {
        editor.setComponents(`
          <style>
            * { box-sizing: border-box; }
            html, body { background-color: #020617 !important; margin: 0 !important; width: 100% !important; display: flex !important; justify-content: center !important; }
            .paper-view { background: white !important; width: 850px !important; min-height: 1100px !important; margin: 60px auto !important; padding: 90px !important; box-shadow: 0 40px 100px rgba(0,0,0,0.8) !important; color: #1e293b !important; border-radius: 4px; display: block !important; }
            p { margin-bottom: 1.5rem; line-height: 1.8; font-size: 18px; color: #334155; }
            table { width: 100% !important; border-collapse: collapse; margin: 20px 0; border: 1px solid #e2e8f0; }
            td, th { border: 1px solid #e2e8f0; padding: 12px; }
          </style>
          <div class="paper-view">${data.html}</div>
        `);
      }
      editorRef.current = editor;
      setLoading(false);
    };
    init();
    return () => editorRef.current?.destroy();
  }, []);

  return (
    <div className="h-screen w-screen bg-[#020617] flex flex-col overflow-hidden text-white font-sans">
      <style dangerouslySetInnerHTML={{ __html: `.gjs-cv-canvas { width: 100% !important; left: 0 !important; } .gjs-frame { width: 100% !important; margin: 0 auto !important; }`}} />
      <nav className="h-20 w-full bg-slate-900 border-b border-white/5 px-10 flex justify-between items-center z-50 shrink-0">
        <Link href="/dashboard" className="flex items-center gap-3 font-black text-slate-500 hover:text-white uppercase italic text-xl group">
          <LayoutDashboard size={28} className="group-hover:rotate-12 transition-transform" /> Dashboard
        </Link>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-4 bg-blue-600/10 px-6 py-2.5 rounded-2xl border border-blue-500/20">
            <Cpu className="text-blue-500 animate-pulse" size={20} />
            <div className="flex flex-col">
              <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest leading-none">System Architect</span>
              <span className="text-base font-black text-white italic tracking-tighter mt-1 uppercase">Muhammed Enes Barış</span>
            </div>
          </div>
          <button onClick={() => alert("KAYDEDILDI\nDeveloper: Muhammed Enes Barış")} className="bg-blue-600 hover:bg-blue-700 text-white px-12 py-3.5 rounded-2xl font-black text-lg shadow-2xl active:scale-95 transition-all uppercase italic">KAYDET</button>
        </div>
      </nav>
      {loading && <div className="fixed inset-0 flex flex-col items-center justify-center bg-black z-[100] font-black italic text-2xl animate-pulse uppercase tracking-[0.3em]">Hizalama Motoru Aktif...</div>}
      <div className="flex-1 w-full" id="gjs"></div>
    </div>
  );
}