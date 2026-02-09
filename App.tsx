
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, ChevronLeft, Menu, Plus, ShieldCheck, Box, Cpu, Lock, 
  AlertTriangle, ChevronDown, ChevronUp, Loader2, X as CloseIcon,
  LogOut, AlertCircle, Key
} from 'lucide-react';
import { TRANSLATIONS, CATEGORIES, BRANDS, INITIAL_MODELS, INITIAL_PARTS } from './constants.tsx';
import { Category, HardwarePart, Language, Brand, PhoneModel } from './types.ts';
import DetailModal from './components/DetailModal.tsx';
import AdminPanel from './components/AdminPanel.tsx';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('ar');
  const [isAdmin, setIsAdmin] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  
  const [adminPassword, setAdminPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const [viewMode, setViewMode] = useState<'explorer' | 'faults_library'>('explorer');
  const [selectedBrand, setSelectedBrand] = useState<Brand | null>(null);
  const [selectedModel, setSelectedModel] = useState<PhoneModel | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [isFaultsCategorySelected, setIsFaultsCategorySelected] = useState(false);
  
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPart, setSelectedPart] = useState<HardwarePart | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [expandedFaultId, setExpandedFaultId] = useState<string | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<string | null>(null);

  // إدارة البيانات محلياً
  const [brands, setBrands] = useState<Brand[]>(() => {
    const saved = localStorage.getItem('mr_pro_brands');
    return saved ? JSON.parse(saved) : BRANDS;
  });
  const [models, setModels] = useState<PhoneModel[]>(() => {
    const saved = localStorage.getItem('mr_pro_models');
    return saved ? JSON.parse(saved) : INITIAL_MODELS;
  });
  const [parts, setParts] = useState<HardwarePart[]>(() => {
    const saved = localStorage.getItem('mr_pro_parts');
    return saved ? JSON.parse(saved) : INITIAL_PARTS;
  });

  // حفظ التغييرات في LocalStorage
  useEffect(() => {
    localStorage.setItem('mr_pro_brands', JSON.stringify(brands));
    localStorage.setItem('mr_pro_models', JSON.stringify(models));
    localStorage.setItem('mr_pro_parts', JSON.stringify(parts));
  }, [brands, models, parts]);

  // استعادة جلسة المسؤول
  useEffect(() => {
    const session = localStorage.getItem('mr_pro_admin');
    if (session === 'true') setIsAdmin(true);
  }, []);

  const isRtl = lang === 'ar';
  const t = TRANSLATIONS[lang];

  const handleAdminAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setAuthError(null);
    
    // محاكاة تسجيل دخول محلي مع كلمة السر الجديدة
    setTimeout(() => {
      if (adminPassword === '171020@#') {
        setIsAdmin(true);
        localStorage.setItem('mr_pro_admin', 'true');
        setShowAuthModal(false);
        setAdminPassword('');
      } else {
        setAuthError(isRtl ? "عذراً، كلمة المرور غير صحيحة" : "Incorrect password");
      }
      setIsLoading(false);
    }, 600);
  };

  const handleLogout = () => {
    setIsAdmin(false);
    localStorage.removeItem('mr_pro_admin');
    setIsMenuOpen(false);
  };

  const globalFilteredParts = useMemo(() => {
    if (!searchQuery || searchQuery.length < 2) return [];
    const q = searchQuery.toLowerCase();
    return parts.filter(p => 
      p.modelCode.toLowerCase().includes(q) || 
      p.name.toLowerCase().includes(q)
    );
  }, [searchQuery, parts]);

  const navigateBack = () => {
    if (isFaultsCategorySelected) setIsFaultsCategorySelected(false);
    else if (selectedCategory) setSelectedCategory(null);
    else if (selectedModel) setSelectedModel(null);
    else if (selectedBrand) setSelectedBrand(null);
    else if (viewMode !== 'explorer') setViewMode('explorer');
  };

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 flex flex-col max-w-lg mx-auto border-x border-slate-200 shadow-2xl overflow-hidden relative ${isRtl ? 'font-cairo' : ''}`}>
      
      {isMenuOpen && <div className="fixed inset-0 bg-slate-900/40 z-40 backdrop-blur-sm animate-in fade-in" onClick={() => setIsMenuOpen(false)} />}
      <div className={`fixed inset-y-0 ${isRtl ? 'right-0' : 'left-0'} w-72 bg-white z-50 transform transition-transform duration-500 ease-out ${isMenuOpen ? 'translate-x-0' : (isRtl ? 'translate-x-full' : '-translate-x-full')} border-x border-slate-200 shadow-2xl`}>
        <div className="p-8 space-y-8 flex flex-col h-full">
          <div className="flex justify-between items-center">
             <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-200"><Cpu size={20} /></div>
                <h2 className="text-xl font-bold text-slate-900 tracking-tight">Rajoubi Pro</h2>
             </div>
             <button onClick={() => setIsMenuOpen(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors"><CloseIcon size={24} className="text-slate-400" /></button>
          </div>
          
          <nav className="space-y-3 flex-1">
            <button onClick={() => { setViewMode('explorer'); setIsMenuOpen(false); }} className={`w-full text-right p-4 rounded-2xl flex items-center gap-4 transition-all ${viewMode === 'explorer' ? 'bg-blue-600 text-white shadow-xl shadow-blue-100' : 'text-slate-500 hover:bg-slate-50'}`}>
              <Box size={20} /> <span className="font-bold">{isRtl ? 'مستكشف القطع' : 'Parts Explorer'}</span>
            </button>
            <button onClick={() => { setViewMode('faults_library'); setIsMenuOpen(false); }} className={`w-full text-right p-4 rounded-2xl flex items-center gap-4 transition-all ${viewMode === 'faults_library' ? 'bg-amber-500 text-white shadow-xl shadow-amber-100' : 'text-slate-500 hover:bg-slate-50'}`}>
              <AlertTriangle size={20} /> <span className="font-bold">{t.commonFaults}</span>
            </button>
            {isAdmin && (
               <button onClick={() => { setShowAdminPanel(true); setIsMenuOpen(false); }} className="w-full text-right p-4 rounded-2xl flex items-center gap-4 transition-all bg-slate-900 text-white shadow-xl shadow-slate-100 mt-4">
                 <Plus size={20} /> <span className="font-bold">{isRtl ? 'إضافة بيانات جديدة' : 'Add New Data'}</span>
               </button>
            )}
          </nav>

          <div className="pt-10 border-t border-slate-100">
            {isAdmin ? (
               <button onClick={handleLogout} className="w-full flex items-center gap-4 p-4 text-rose-600 font-bold bg-rose-50 rounded-2xl active:scale-95 transition-all">
                 <LogOut size={20} /> {isRtl ? 'تسجيل الخروج' : 'Sign Out'}
               </button>
            ) : (
               <button onClick={() => { setShowAuthModal(true); setIsMenuOpen(false); }} className="w-full flex items-center gap-4 p-4 text-blue-600 font-bold bg-blue-50 rounded-2xl active:scale-95 transition-all">
                 <ShieldCheck size={20} /> {isRtl ? 'دخول المسؤول' : 'Admin Login'}
               </button>
            )}
          </div>
        </div>
      </div>

      <header className="p-5 flex items-center justify-between border-b border-slate-200 sticky top-0 bg-white/80 backdrop-blur-xl z-30">
        <button onClick={() => setIsMenuOpen(true)} className="p-2 hover:bg-slate-100 rounded-xl transition-colors"><Menu size={24} /></button>
        <h1 className="font-bold text-lg truncate flex-1 text-center px-4 text-slate-800">
          {selectedModel ? selectedModel.name : (viewMode === 'explorer' ? t.header : t.commonFaults)}
        </h1>
        {(selectedBrand || selectedModel || searchQuery || viewMode !== 'explorer') ? (
          <button onClick={() => searchQuery ? setSearchQuery('') : navigateBack()} className="p-2 bg-blue-600 text-white rounded-xl shadow-lg shadow-blue-100 active:scale-90 transition-all">
            <ChevronLeft className={isRtl ? "rotate-180" : ""} size={20} />
          </button>
        ) : <div className="w-10" />}
      </header>

      <div className="p-5">
        <div className="relative group">
          <input type="text" placeholder={t.searchPlaceholder} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full bg-white border border-slate-200 p-5 rounded-2xl pr-14 focus:border-blue-600 focus:ring-4 focus:ring-blue-50 outline-none shadow-sm font-bold transition-all" />
          <Search className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={22} />
        </div>
      </div>

      <main className="flex-1 overflow-y-auto px-5 pb-24 custom-scrollbar">
        {searchQuery ? (
          <div className="space-y-3 animate-in fade-in slide-in-from-bottom-4">
            {globalFilteredParts.map(p => (
              <button key={p.id} onClick={() => setSelectedPart(p)} className="w-full bg-white border border-slate-200 p-5 rounded-2xl flex items-center justify-between group hover:border-blue-300 transition-all shadow-sm">
                <div className="text-right">
                  <div className="font-bold text-slate-800 text-lg">{p.name}</div>
                  <div className="text-xs text-blue-600 font-mono uppercase font-black tracking-widest mt-1">{p.modelCode}</div>
                </div>
                <ChevronLeft className={`${isRtl ? "" : "rotate-180"} text-slate-300 group-hover:text-blue-600 transition-colors`} size={20} />
              </button>
            ))}
          </div>
        ) : viewMode === 'explorer' && !selectedBrand ? (
          <div className="grid grid-cols-2 gap-4 animate-in fade-in">
            {brands.map(b => (
              <button key={b.id} onClick={() => setSelectedBrand(b)} className="bg-white border border-slate-200 p-6 rounded-[2.5rem] flex flex-col items-center gap-4 hover:border-blue-300 hover:shadow-xl hover:shadow-blue-50 transition-all group active:scale-95">
                <div className="w-16 h-16 bg-slate-50 rounded-3xl flex items-center justify-center overflow-hidden border border-slate-100 group-hover:bg-white transition-colors p-3 shadow-inner">
                   {b.logoUrl ? <img src={b.logoUrl} className="w-full h-full object-contain" /> : <Box size={28} className="text-slate-300" />}
                </div>
                <span className="font-black text-xs uppercase tracking-tighter text-slate-600 group-hover:text-blue-600 transition-colors">{b.name}</span>
              </button>
            ))}
          </div>
        ) : selectedBrand && !selectedModel ? (
          <div className="space-y-3 animate-in fade-in slide-in-from-left-4">
            {models.filter(m => m.brandId === selectedBrand.id).map(m => (
              <button key={m.id} onClick={() => setSelectedModel(m)} className="w-full bg-white border border-slate-200 p-5 rounded-2xl flex items-center justify-between hover:border-blue-200 hover:bg-blue-50/20 transition-all shadow-sm active:scale-[0.98]">
                <span className="font-bold text-slate-700 text-lg">{m.name}</span>
                <ChevronLeft className={`${isRtl ? "" : "rotate-180"} text-slate-300`} size={20} />
              </button>
            ))}
            {models.filter(m => m.brandId === selectedBrand.id).length === 0 && (
              <div className="text-center py-10 text-slate-400 font-bold">{t.noModels}</div>
            )}
          </div>
        ) : selectedModel && !selectedCategory && !isFaultsCategorySelected ? (
          <div className="grid grid-cols-2 gap-4 animate-in zoom-in-95">
             <button onClick={() => setIsFaultsCategorySelected(true)} className="bg-amber-500 text-white p-6 rounded-[2.5rem] flex flex-col items-center gap-4 shadow-xl shadow-amber-100 active:scale-95 transition-all group">
                <AlertTriangle className="group-hover:scale-110 transition-transform" size={32} />
                <span className="font-black text-xs uppercase tracking-widest">{t.commonFaults}</span>
             </button>
             {CATEGORIES.map(cat => (
                 <button key={cat.id} onClick={() => setSelectedCategory(cat)} className="bg-white border border-slate-200 p-6 rounded-[2.5rem] flex flex-col items-center gap-4 shadow-sm hover:border-blue-300 hover:shadow-xl hover:shadow-blue-50 transition-all active:scale-95 group">
                    <div className={`${cat.color} group-hover:scale-110 transition-transform`}>
                      {React.cloneElement(cat.icon as React.ReactElement, { size: 32 })}
                    </div>
                    <span className="font-bold text-xs text-slate-600">{cat.label[lang]}</span>
                 </button>
               )
             )}
          </div>
        ) : isFaultsCategorySelected ? (
          <div className="space-y-4 animate-in fade-in">
             {selectedModel?.commonFaults?.length ? selectedModel.commonFaults.map(f => (
               <div key={f.id} className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
                  <button onClick={() => setExpandedFaultId(expandedFaultId === f.id ? null : f.id)} className="w-full p-6 flex items-center justify-between active:bg-slate-50 transition-colors">
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${expandedFaultId === f.id ? 'bg-amber-500 animate-pulse' : 'bg-slate-200'}`}></div>
                      <span className="font-black text-slate-800 text-lg">{f.title}</span>
                    </div>
                    {expandedFaultId === f.id ? <ChevronUp size={24} className="text-amber-500" /> : <ChevronDown size={24} className="text-slate-300" />}
                  </button>
                  {expandedFaultId === f.id && (
                    <div className="p-6 bg-slate-50 border-t border-slate-100 animate-in slide-in-from-top-4 duration-300">
                      <p className="text-slate-600 leading-relaxed mb-5 font-bold text-sm bg-white p-4 rounded-2xl border border-slate-200 shadow-inner">{f.description}</p>
                      {f.imageUrl && (
                        <div className="relative group rounded-2xl overflow-hidden border-2 border-white shadow-lg">
                          <img src={f.imageUrl} className="w-full cursor-zoom-in transition-transform group-hover:scale-105" onClick={() => setFullscreenImage(f.imageUrl!)} />
                        </div>
                      )}
                    </div>
                  )}
               </div>
             )) : (
               <div className="text-center py-24 bg-white rounded-[3rem] border-2 border-dashed border-slate-100">
                  <AlertCircle className="mx-auto text-slate-200 mb-4" size={56} />
                  <p className="text-slate-400 font-black uppercase tracking-tighter">{isRtl ? 'لا توجد بيانات صيانة حالياً' : 'No technical data'}</p>
               </div>
             )}
          </div>
        ) : selectedCategory ? (
          <div className="space-y-3 animate-in fade-in">
            {parts.filter(p => p.modelId === selectedModel!.id && p.categoryId === selectedCategory.id).map(p => (
              <button key={p.id} onClick={() => setSelectedPart(p)} className="w-full bg-white border border-slate-200 p-5 rounded-2xl flex items-center justify-between hover:bg-blue-600 hover:border-blue-600 group transition-all shadow-sm active:scale-[0.98]">
                <div className="text-right">
                  <div className="font-bold text-slate-800 text-lg group-hover:text-white transition-colors">{p.name}</div>
                  <div className="text-[10px] text-blue-600 font-black uppercase tracking-widest mt-1 bg-blue-50 px-2 py-0.5 rounded-full group-hover:bg-blue-500 group-hover:text-white transition-all">{p.modelCode}</div>
                </div>
                <ChevronLeft className={`${isRtl ? "" : "rotate-180"} text-slate-300 group-hover:text-white transition-colors`} size={20} />
              </button>
            ))}
            {parts.filter(p => p.modelId === selectedModel!.id && p.categoryId === selectedCategory.id).length === 0 && (
               <div className="text-center py-20 bg-slate-100/50 rounded-3xl border border-dashed border-slate-200">
                  <Box className="mx-auto text-slate-300 mb-3" size={32} />
                  <p className="text-slate-400 font-bold text-sm">{isRtl ? 'هذه القطعة غير مسجلة حالياً' : 'Not registered yet'}</p>
               </div>
            )}
          </div>
        ) : null}
      </main>

      {showAuthModal && (
        <div className="fixed inset-0 z-[100] bg-slate-900/90 backdrop-blur-2xl flex items-center justify-center p-6 animate-in fade-in">
          <div className="w-full max-w-sm bg-white rounded-[3rem] p-10 shadow-2xl border border-white animate-in zoom-in-95 duration-300">
            <div className="flex justify-between items-center mb-10">
              <div className="space-y-1">
                <h3 className="text-2xl font-black text-slate-900 leading-tight">{isRtl ? 'منطقة المسؤول' : 'Admin Area'}</h3>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{isRtl ? 'تحقق من الهوية للمتابعة' : 'Verify identity to continue'}</p>
              </div>
              <button onClick={() => setShowAuthModal(false)} className="p-3 hover:bg-slate-50 rounded-full transition-colors text-slate-400"><CloseIcon size={24} /></button>
            </div>
            
            <form onSubmit={handleAdminAuth} className="space-y-5">
               <div className="space-y-4">
                 <div className="relative group">
                   <input type="password" required value={adminPassword} onChange={(e) => setAdminPassword(e.target.value)} className="w-full p-5 bg-slate-50 border border-slate-100 rounded-3xl outline-none font-bold pr-14 focus:bg-white focus:ring-4 focus:ring-blue-50 transition-all text-center tracking-widest" placeholder="••••••••" />
                   <Key className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-300 group-focus-within:text-blue-600 transition-colors" size={20} />
                 </div>
               </div>
               
               {authError && (
                 <div className="bg-rose-50 p-4 rounded-2xl border border-rose-100 text-center text-xs text-rose-600 font-black">
                   <AlertCircle className="mx-auto mb-2" size={18} />
                   {authError}
                 </div>
               )}
               
               <button type="submit" disabled={isLoading} className="w-full bg-slate-900 text-white font-black py-5 rounded-[2rem] shadow-xl shadow-slate-200 flex items-center justify-center group active:scale-95 transition-all mt-4 overflow-hidden relative">
                  {isLoading ? <Loader2 className="animate-spin" /> : <span>{isRtl ? 'تأكيد الدخول' : 'Authorize'}</span>}
               </button>
            </form>
          </div>
        </div>
      )}

      <DetailModal part={selectedPart} onClose={() => setSelectedPart(null)} t={t} lang={lang} parentModel={selectedModel} />
      
      {showAdminPanel && (
        <AdminPanel 
          brands={brands} 
          models={models} 
          parts={parts} 
          setBrands={setBrands}
          setModels={setModels}
          setParts={setParts}
          onClose={() => setShowAdminPanel(false)} 
          lang={lang} 
          t={{...t, logoSizeLabel: 'حجم اللوجو'}} 
        />
      )}
      {fullscreenImage && <div className="fixed inset-0 z-[110] bg-black/98 flex items-center justify-center p-4 cursor-pointer animate-in fade-in" onClick={() => setFullscreenImage(null)}><img src={fullscreenImage} className="max-w-full max-h-full object-contain animate-in zoom-in-95" /></div>}
    </div>
  );
};

export default App;
