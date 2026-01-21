
import React, { useState, useRef, useEffect } from 'react';
import { comparePerfumes } from './services/geminiService';
import { ComparisonResult, PerfumeInfo } from './types';
import PerformanceChart from './components/PerformanceChart';

const PerformanceBar = ({ label, value }: { label: string, value: number }) => (
  <div className="mb-4">
    <div className="flex justify-between text-[10px] mb-1 uppercase tracking-tighter text-zinc-500 font-bold">
      <span>{label}</span>
      <span>{value}/10</span>
    </div>
    <div className="w-full bg-zinc-800/50 h-1.5 rounded-full overflow-hidden border border-zinc-700/30 shadow-inner">
      <div 
        className="bg-gradient-to-r from-amber-600 to-amber-400 h-full transition-all duration-1000 ease-out" 
        style={{ width: `${value * 10}%` }}
      />
    </div>
  </div>
);

const PerfumeSection = ({ data, color, userImg }: { data: PerfumeInfo, color: string, userImg: string | null }) => (
  <div className={`p-6 rounded-[2.5rem] border transition-all duration-500 hover:scale-[1.01] ${color === 'amber' ? 'bg-amber-950/10 border-amber-900/30 shadow-[0_0_50px_rgba(217,119,6,0.05)]' : 'bg-zinc-900/40 border-zinc-800 shadow-xl'}`}>
    <div className="flex flex-col sm:flex-row justify-between items-start mb-6 gap-4">
      <div className="flex-1">
        <span className="text-amber-500 text-[10px] font-black uppercase tracking-[0.3em]">{data.brand}</span>
        <h3 className="text-3xl font-bold mt-1 tracking-tighter leading-tight text-white">{data.name}</h3>
        <p className="text-zinc-500 text-xs mt-2 font-semibold uppercase tracking-widest">{data.year} • {data.concentration}</p>
      </div>
      {userImg ? (
        <img src={userImg} alt={data.name} className="w-24 h-24 object-cover rounded-[1.5rem] border-2 border-zinc-700/50 shadow-2xl ring-4 ring-zinc-900/50" />
      ) : (
        <div className="w-20 h-20 bg-zinc-800/20 rounded-2xl border border-zinc-700/50 flex items-center justify-center backdrop-blur-sm">
            <svg className="w-8 h-8 text-zinc-700" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg>
        </div>
      )}
    </div>

    <div className="space-y-6">
      <div>
        <h4 className="text-zinc-500 text-[9px] font-black uppercase mb-4 flex items-center gap-2 tracking-[0.2em]">
          <span className="w-2 h-0.5 bg-amber-600 rounded-full"></span>
          Qoxu Notları
        </h4>
        <div className="space-y-3">
          <div className="bg-zinc-950/40 p-4 rounded-2xl border border-zinc-800/30 transition-colors hover:bg-zinc-950/60">
            <span className="text-[8px] text-amber-700 block uppercase font-black tracking-widest mb-1">Üst (Top)</span>
            <p className="text-xs text-zinc-300 leading-relaxed font-medium">{data.topNotes.join(', ')}</p>
          </div>
          <div className="bg-zinc-950/40 p-4 rounded-2xl border border-zinc-800/30 transition-colors hover:bg-zinc-950/60">
            <span className="text-[8px] text-amber-700 block uppercase font-black tracking-widest mb-1">Ürək (Heart)</span>
            <p className="text-xs text-zinc-300 leading-relaxed font-medium">{data.heartNotes.join(', ')}</p>
          </div>
          <div className="bg-zinc-950/40 p-4 rounded-2xl border border-zinc-800/30 transition-colors hover:bg-zinc-950/60">
            <span className="text-[8px] text-amber-700 block uppercase font-black tracking-widest mb-1">Baza (Base)</span>
            <p className="text-xs text-zinc-300 leading-relaxed font-medium">{data.baseNotes.join(', ')}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-amber-600/5 p-4 rounded-2xl border border-amber-600/10 backdrop-blur-sm">
          <span className="text-zinc-600 block mb-1 uppercase text-[8px] font-black tracking-widest">Mövsüm</span>
          <span className="text-zinc-200 text-xs font-bold">{data.bestUsed.seasons.join(', ')}</span>
        </div>
        <div className="bg-amber-600/5 p-4 rounded-2xl border border-amber-600/10 backdrop-blur-sm">
          <span className="text-zinc-600 block mb-1 uppercase text-[8px] font-black tracking-widest">Vaxt</span>
          <span className="text-zinc-200 text-xs font-bold">{data.bestUsed.timeOfDay}</span>
        </div>
      </div>
    </div>
  </div>
);

const App: React.FC = () => {
  const [perfume1, setPerfume1] = useState('');
  const [perfume2, setPerfume2] = useState('');
  const [img1, setImg1] = useState<string | null>(null);
  const [img2, setImg2] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallGuide, setShowInstallGuide] = useState(false);

  const fileInput1 = useRef<HTMLInputElement>(null);
  const fileInput2 = useRef<HTMLInputElement>(null);

  useEffect(() => {
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });
  }, []);

  const handleInstall = () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      deferredPrompt.userChoice.then((choiceResult: any) => {
        if (choiceResult.outcome === 'accepted') {
          console.log('App installed');
        }
        setDeferredPrompt(null);
      });
    } else {
      setShowInstallGuide(true);
    }
  };

  const handleCompare = async () => {
    if (!perfume1 || !perfume2) {
      setError("Hər iki ətir adını qeyd edin.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await comparePerfumes(perfume1, perfume2, img1 || undefined, img2 || undefined);
      setResult(data);
    } catch (err) {
      setError("Təhlil zamanı xəta oldu. Yenidən cəhd edin.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen luxury-gradient py-6 px-4 sm:px-8">
      {/* PWA / APK Install Button */}
      <div className="max-w-6xl mx-auto flex justify-center mb-8">
        <button 
          onClick={handleInstall}
          className="flex items-center gap-3 px-6 py-3 bg-white/5 border border-white/10 rounded-full backdrop-blur-xl hover:bg-white/10 transition-all group"
        >
          <div className="w-8 h-8 bg-amber-600 rounded-lg flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
            <svg className="w-5 h-5 text-black" fill="currentColor" viewBox="0 0 24 24"><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
          </div>
          <div className="text-left">
            <p className="text-[10px] font-black text-amber-500 uppercase tracking-widest leading-none">Tətbiqi Yüklə</p>
            <p className="text-zinc-400 text-[9px] font-medium leading-none mt-1">Android APK effekti üçün</p>
          </div>
        </button>
      </div>

      {/* Install Guide Modal */}
      {showInstallGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-[2.5rem] max-w-sm w-full shadow-2xl relative">
            <button onClick={() => setShowInstallGuide(false)} className="absolute top-6 right-6 text-zinc-500 hover:text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/></svg>
            </button>
            <h3 className="text-2xl font-bold text-white mb-6">Android-ə Yüklə</h3>
            <div className="space-y-6 text-zinc-400 text-sm">
              <div className="flex gap-4">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-600 text-black flex items-center justify-center font-bold text-xs">1</span>
                <p>Brauzerinizdə (Chrome) sağ yuxarıdakı <span className="text-white font-bold">üç nöqtəyə</span> toxunun.</p>
              </div>
              <div className="flex gap-4">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-600 text-black flex items-center justify-center font-bold text-xs">2</span>
                <p><span className="text-white font-bold">"Add to Home Screen"</span> (Ana ekrana əlavə et) seçin.</p>
              </div>
              <div className="flex gap-4">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-600 text-black flex items-center justify-center font-bold text-xs">3</span>
                <p>Proqram APK kimi telefonunuzun menyusuna düşəcək.</p>
              </div>
            </div>
            <button 
              onClick={() => setShowInstallGuide(false)}
              className="w-full mt-8 py-4 bg-zinc-800 text-white font-bold rounded-2xl hover:bg-zinc-700 transition-colors"
            >
              Anladım
            </button>
          </div>
        </div>
      )}

      {/* Main UI */}
      <div className="max-w-6xl mx-auto text-center mb-12">
        <h1 className="text-7xl md:text-[10rem] font-black bg-clip-text text-transparent bg-gradient-to-b from-amber-100 via-amber-500 to-amber-900 mb-2 tracking-tighter leading-none">
          PERFUMED
        </h1>
        <p className="text-zinc-500 text-xs md:text-sm font-black uppercase tracking-[0.5em] opacity-60">
          Professional Fragrance AI Analysis
        </p>
      </div>

      <div className="max-w-3xl mx-auto mb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div className="space-y-2">
            <input 
              type="text" 
              placeholder="Ətir 1 (məs: Sauvage)" 
              value={perfume1}
              onChange={(e) => setPerfume1(e.target.value)}
              className="w-full bg-zinc-900/60 border border-zinc-800/50 text-white rounded-3xl px-6 py-6 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all placeholder:text-zinc-700 font-bold"
            />
            <div 
              onClick={() => fileInput1.current?.click()}
              className="h-20 bg-zinc-900/20 border-2 border-dashed border-zinc-800/50 rounded-3xl flex items-center justify-center cursor-pointer hover:bg-zinc-800/40 transition-all overflow-hidden relative group"
            >
              <input type="file" ref={fileInput1} className="hidden" accept="image/*" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setImg1(reader.result as string);
                    reader.readAsDataURL(file);
                }
              }} />
              {img1 ? <img src={img1} className="w-full h-full object-cover opacity-40 group-hover:opacity-60" /> : <span className="text-[9px] text-zinc-700 font-black uppercase tracking-widest">Şəkil Seç</span>}
            </div>
          </div>
          <div className="space-y-2">
            <input 
              type="text" 
              placeholder="Ətir 2 (məs: Bleu de Chanel)" 
              value={perfume2}
              onChange={(e) => setPerfume2(e.target.value)}
              className="w-full bg-zinc-900/60 border border-zinc-800/50 text-white rounded-3xl px-6 py-6 focus:outline-none focus:ring-2 focus:ring-amber-500/20 transition-all placeholder:text-zinc-700 font-bold"
            />
            <div 
              onClick={() => fileInput2.current?.click()}
              className="h-20 bg-zinc-900/20 border-2 border-dashed border-zinc-800/50 rounded-3xl flex items-center justify-center cursor-pointer hover:bg-zinc-800/40 transition-all overflow-hidden relative group"
            >
              <input type="file" ref={fileInput2} className="hidden" accept="image/*" onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                    const reader = new FileReader();
                    reader.onloadend = () => setImg2(reader.result as string);
                    reader.readAsDataURL(file);
                }
              }} />
              {img2 ? <img src={img2} className="w-full h-full object-cover opacity-40 group-hover:opacity-60" /> : <span className="text-[9px] text-zinc-700 font-black uppercase tracking-widest">Şəkil Seç</span>}
            </div>
          </div>
        </div>

        <button 
          onClick={handleCompare}
          disabled={loading}
          className={`w-full bg-gradient-to-r from-amber-600 to-amber-800 text-white font-black py-6 rounded-[2rem] shadow-2xl transition-all active:scale-[0.96] flex items-center justify-center gap-4 text-xl border border-amber-500/30 ${loading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-amber-500/10'}`}
        >
          {loading ? (
            <div className="flex items-center gap-4">
              <div className="w-6 h-6 border-3 border-white/20 border-t-white rounded-full animate-spin"></div>
              <span className="tracking-tighter uppercase italic">Analiz Edilir...</span>
            </div>
          ) : 'MÜQAYİSƏNİ BAŞLAT'}
        </button>
      </div>

      {/* Results */}
      {result && (
        <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-10 duration-1000 pb-32">
          
          {/* Similarity Section */}
          <div className="bg-zinc-900/40 border border-zinc-800 rounded-[3.5rem] p-12 backdrop-blur-3xl relative overflow-hidden shadow-2xl">
             <div className="grid grid-cols-1 md:grid-cols-2 gap-16 items-center">
                <div className="flex flex-col items-center">
                   <div className="relative w-56 h-56 flex items-center justify-center">
                      <svg className="w-full h-full transform -rotate-90">
                        <circle cx="112" cy="112" r="95" stroke="currentColor" strokeWidth="14" fill="transparent" className="text-zinc-800/40" />
                        <circle cx="112" cy="112" r="95" stroke="currentColor" strokeWidth="14" fill="transparent" strokeDasharray={597} strokeDashoffset={597 - (597 * result.similarityPercentage) / 100} className="text-amber-500 transition-all duration-[2500ms] ease-out drop-shadow-[0_0_20px_rgba(245,158,11,0.5)]" />
                      </svg>
                      <div className="absolute flex flex-col items-center">
                        <span className="text-7xl font-black text-white tracking-tighter leading-none">{result.similarityPercentage}%</span>
                        <span className="text-[10px] text-amber-500/60 uppercase font-black tracking-[0.4em] mt-2">Bənzərlik</span>
                      </div>
                   </div>
                </div>
                <div className="space-y-6">
                   <h3 className="text-amber-600 text-[11px] font-black uppercase tracking-[0.3em] flex items-center gap-4">
                     <span className="w-16 h-px bg-amber-600/20"></span> DNA ANALİZİ
                   </h3>
                   <p className="text-zinc-200 font-light text-2xl leading-snug italic pr-4">
                      "{result.similarityReason}"
                   </p>
                </div>
             </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
            <PerfumeSection data={result.perfume1} color="amber" userImg={img1} />
            <PerfumeSection data={result.perfume2} color="zinc" userImg={img2} />
          </div>

          {/* Performance Chart Section */}
          <div className="bg-zinc-900/50 border border-zinc-800 rounded-[3.5rem] p-12 backdrop-blur-xl shadow-2xl">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
              <div>
                <h3 className="text-4xl font-black text-white mb-10 tracking-tight leading-none uppercase italic">Performans<br/><span className="text-amber-600">Müqayisəsi</span></h3>
                <div className="space-y-8">
                    <div className="bg-zinc-950/50 p-8 rounded-[2rem] border border-zinc-800/50">
                        <h5 className="text-zinc-500 text-[9px] uppercase font-black mb-6 tracking-[0.3em]">{result.perfume1.name}</h5>
                        <PerformanceBar label="Qalıcılıq" value={result.perfume1.performance.longevity} />
                        <PerformanceBar label="Qoxu İzi (Sillaj)" value={result.perfume1.performance.sillage} />
                        <PerformanceBar label="Yayılma (Proyeksiya)" value={result.perfume1.performance.projection} />
                    </div>
                    <div className="bg-zinc-950/50 p-8 rounded-[2rem] border border-zinc-800/50">
                        <h5 className="text-zinc-500 text-[9px] uppercase font-black mb-6 tracking-[0.3em]">{result.perfume2.name}</h5>
                        <PerformanceBar label="Qalıcılıq" value={result.perfume2.performance.longevity} />
                        <PerformanceBar label="Qoxu İzi (Sillaj)" value={result.perfume2.performance.sillage} />
                        <PerformanceBar label="Yayılma (Proyeksiya)" value={result.perfume2.performance.projection} />
                    </div>
                </div>
              </div>
              <div className="h-96 w-full">
                <PerformanceChart data={[
                  { name: 'Qalıcılıq', P1: result.perfume1.performance.longevity, P2: result.perfume2.performance.longevity },
                  { name: 'Qoxu İzi', P1: result.perfume1.performance.sillage, P2: result.perfume2.performance.sillage },
                  { name: 'Yayılma', P1: result.perfume1.performance.projection, P2: result.perfume2.performance.projection },
                ]} />
              </div>
            </div>
          </div>

          {/* Expert Reviews */}
          <div className="space-y-8">
            <h3 className="text-center text-3xl font-black text-white tracking-tight uppercase italic"><span className="text-amber-600">Əttarların</span> Rəyləri</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {result.expertOpinions.map((op, i) => (
                  <div key={i} className="bg-zinc-900/30 p-10 rounded-[3rem] border border-zinc-800 shadow-xl relative group hover:border-amber-600/30 transition-all">
                      <div className="absolute -top-4 left-10 text-6xl text-amber-600/20 font-serif opacity-0 group-hover:opacity-100 transition-opacity">“</div>
                      <p className="text-zinc-300 italic text-lg leading-relaxed font-light">"{op.quote}"</p>
                      <div className="mt-8 pt-6 border-t border-zinc-800 flex items-center justify-between">
                        <span className="text-amber-600 font-black text-[10px] uppercase tracking-[0.3em]">{op.perfumer}</span>
                        <div className="w-8 h-px bg-amber-600/30"></div>
                      </div>
                  </div>
               ))}
            </div>
          </div>

          {/* Recommendations */}
          <div className="space-y-10 pt-10">
            <div className="text-center space-y-2">
                <h3 className="text-4xl font-black text-white tracking-tight uppercase italic">Digər Seçimlər</h3>
                <p className="text-zinc-600 text-[10px] font-black tracking-widest uppercase">Eyni DNA-ya sahib alternativlər</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               {result.alternativeRecommendations.map((alt, idx) => (
                 <div key={idx} className="bg-amber-600/5 border border-amber-600/10 p-10 rounded-[3.5rem] hover:bg-amber-600/10 transition-all cursor-default shadow-lg group">
                    <span className="text-amber-500 text-[9px] font-black uppercase tracking-[0.4em] mb-6 block opacity-50">Alternativ {idx + 1}</span>
                    <h4 className="text-3xl font-bold text-white mb-4 tracking-tighter group-hover:text-amber-400 transition-colors">{alt.name}</h4>
                    <p className="text-zinc-400 text-sm leading-relaxed font-light italic">"{alt.reason}"</p>
                 </div>
               ))}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="mt-32 pb-20 text-center border-t border-zinc-900 pt-16">
        <p className="text-zinc-700 text-[11px] font-black uppercase tracking-[0.6em] mb-4">PERFUMED AI • 2024</p>
        <p className="text-zinc-800 text-[9px] font-bold max-w-sm mx-auto leading-loose tracking-widest">AZƏRBAYCAN DİLİNDƏ SÜNİ İNTELLEKT ANALİZİ</p>
      </footer>
    </div>
  );
};

export default App;
