import React, { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { Backlink, BacklinkStatus, PaymentType, UserRole } from '../types';
import { Download, Upload, Plus, Trash2, Edit2, Search, X, Sparkles, Loader2, FilePlus, CheckSquare, Square } from 'lucide-react';
import Papa from 'papaparse';
import { analyzeBacklinkOpportunity } from '../services/geminiService';

export const Backlinks: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialProjectId = searchParams.get('project') || '';
  
  const { backlinks, projects, masterData, addBacklink, updateBacklink, deleteBacklink, importBacklinks, currentUser, createReport } = useStore();
  
  const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId);
  const [filterType, setFilterType] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  
  // Selection State
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [reportName, setReportName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Form State
  const [formData, setFormData] = useState<Partial<Backlink>>({
    date: new Date().toISOString().split('T')[0],
    status: BacklinkStatus.PENDING,
    priceType: PaymentType.FREE,
    type: masterData.types[0],
    category: masterData.categories[0]
  });

  // AI State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState<any>(null);

  const isAdmin = currentUser?.role === UserRole.SUPER_ADMIN;
  
  const availableProjects = isAdmin 
    ? projects 
    : projects.filter(p => p.clientId === currentUser?.id);

  const activeProjectId = selectedProjectId && availableProjects.find(p => p.id === selectedProjectId) 
    ? selectedProjectId 
    : availableProjects[0]?.id || '';

  const filteredBacklinks = useMemo(() => {
    if (!activeProjectId) return [];
    return backlinks.filter(b => {
      const matchProject = b.projectId === activeProjectId;
      const matchType = filterType ? b.type === filterType : true;
      const matchStatus = filterStatus ? b.status === filterStatus : true;
      const matchSearch = searchTerm ? 
        (b.websiteUrl.toLowerCase().includes(searchTerm.toLowerCase()) || 
         b.category.toLowerCase().includes(searchTerm.toLowerCase())) : true;
      return matchProject && matchType && matchStatus && matchSearch;
    });
  }, [backlinks, activeProjectId, filterType, filterStatus, searchTerm]);

  // Selection Logic
  const handleSelectAll = () => {
    if (selectedIds.size === filteredBacklinks.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredBacklinks.map(b => b.id)));
    }
  };

  const handleSelectOne = (id: string) => {
    const newSet = new Set(selectedIds);
    if (newSet.has(id)) newSet.delete(id);
    else newSet.add(id);
    setSelectedIds(newSet);
  };

  const handleCreateReport = () => {
    if (selectedIds.size === 0) return;
    setReportName(`Monthly Report - ${new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}`);
    setIsReportModalOpen(true);
  };

  const submitReport = () => {
    if (!currentUser) return;
    createReport({
      id: `rep-${Date.now()}`,
      clientId: currentUser.id,
      projectId: activeProjectId,
      name: reportName,
      createdDate: new Date().toISOString(),
      backlinkIds: Array.from(selectedIds),
      status: 'Generated'
    });
    setIsReportModalOpen(false);
    setSelectedIds(new Set());
    navigate('/reports');
  };

  const handleCSVImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeProjectId) return;
    Papa.parse(file, {
      header: true,
      complete: (results) => {
        const imported: Backlink[] = results.data
          .filter((row: any) => row.WebsiteURL)
          .map((row: any, idx) => ({
            id: `bl-${Date.now()}-${idx}`,
            projectId: activeProjectId,
            date: row.Date || new Date().toISOString().split('T')[0],
            websiteUrl: row.WebsiteURL,
            liveUrl: row.LiveURL || '',
            status: row.Status || BacklinkStatus.PENDING,
            type: row.Type || 'Other',
            category: row.Category || 'General',
            da: parseInt(row.DA) || 0,
            country: row.Country || 'US',
            priceType: row.PriceType === 'Paid' ? PaymentType.PAID : PaymentType.FREE,
            priceAmount: parseFloat(row.Amount) || 0
          }));
        importBacklinks(imported);
      }
    });
  };

  const handleExportCSV = () => {
    if (filteredBacklinks.length === 0) return;
    const csv = Papa.unparse(filteredBacklinks.map(({ id, projectId, ...rest }) => rest));
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `backlinks_${activeProjectId}.csv`;
    link.click();
  };

  const openModal = (backlink?: Backlink) => {
    setAiSuggestion(null);
    if (backlink) {
      setEditingId(backlink.id);
      setFormData(backlink);
    } else {
      setEditingId(null);
      setFormData({
        projectId: activeProjectId,
        date: new Date().toISOString().split('T')[0],
        status: BacklinkStatus.PENDING,
        priceType: PaymentType.FREE,
        type: masterData.types[0],
        category: masterData.categories[0],
        websiteUrl: '',
        liveUrl: '',
        da: 0,
        country: '',
        priceAmount: 0
      });
    }
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProjectId) return;

    const payload = {
      ...formData,
      projectId: activeProjectId,
      id: editingId || `bl-${Date.now()}`,
      da: Number(formData.da),
      priceAmount: Number(formData.priceAmount)
    } as Backlink;

    if (editingId) {
      updateBacklink(payload);
    } else {
      addBacklink(payload);
    }
    setIsModalOpen(false);
  };

  const runAnalysis = async () => {
    if (!formData.websiteUrl) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeBacklinkOpportunity(formData.websiteUrl, formData.category || 'General');
      setAiSuggestion(result);
    } catch (e) {
      alert("AI Analysis failed.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (availableProjects.length === 0) {
    return <div className="p-12 text-center text-slate-500">No projects found. Please create a project first.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col xl:flex-row justify-between items-start xl:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Backlink Manager</h2>
          <div className="flex items-center gap-2 mt-2">
             <span className="text-sm font-medium text-slate-500">Current Project:</span>
             <select 
               value={activeProjectId} 
               onChange={(e) => setSelectedProjectId(e.target.value)}
               className="text-sm bg-white border border-slate-300 rounded-lg px-3 py-1.5 font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500 outline-none shadow-sm"
             >
               {availableProjects.map(p => (
                 <option key={p.id} value={p.id}>{p.name}</option>
               ))}
             </select>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2">
           <label className="cursor-pointer bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm text-sm font-medium">
             <Upload size={16} /> Import CSV
             <input type="file" accept=".csv" className="hidden" onChange={handleCSVImport} disabled={!activeProjectId} />
           </label>
           <button onClick={handleExportCSV} className="bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-slate-50 transition-all shadow-sm text-sm font-medium">
             <Download size={16} /> Export CSV
           </button>
           {selectedIds.size > 0 && (
             <button onClick={handleCreateReport} className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-md text-sm font-medium animate-pulse">
               <FilePlus size={16} /> Create Report ({selectedIds.size})
             </button>
           )}
           <button onClick={() => openModal()} className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-all shadow-md text-sm font-medium">
             <Plus size={16} /> Add Entry
           </button>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap gap-4 items-center">
        <div className="flex items-center text-slate-400 pl-2">
           <Search size={18} />
        </div>
        <input 
          type="text" 
          placeholder="Search domain or category..." 
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="flex-1 bg-transparent border-none focus:ring-0 text-sm outline-none placeholder:text-slate-400"
        />
        <div className="h-6 w-px bg-slate-200"></div>
        <select 
          value={filterType} 
          onChange={e => setFilterType(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Types</option>
          {masterData.types.map(t => <option key={t} value={t}>{t}</option>)}
        </select>
        <select 
          value={filterStatus} 
          onChange={e => setFilterStatus(e.target.value)}
          className="bg-slate-50 border border-slate-200 text-slate-700 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Status</option>
          {Object.values(BacklinkStatus).map(s => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[1000px]">
          <thead>
             <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider">
               <th className="p-4 w-12">
                 <button onClick={handleSelectAll} className="text-slate-400 hover:text-blue-600">
                   {selectedIds.size > 0 && selectedIds.size === filteredBacklinks.length ? <CheckSquare size={18} /> : <Square size={18} />}
                 </button>
               </th>
               <th className="p-4">Date</th>
               <th className="p-4">Website</th>
               <th className="p-4">Type/Category</th>
               <th className="p-4">Status</th>
               <th className="p-4">DA</th>
               <th className="p-4">Cost</th>
               <th className="p-4 text-right">Actions</th>
             </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {filteredBacklinks.map(row => (
              <tr key={row.id} className={`hover:bg-slate-50 transition-colors ${selectedIds.has(row.id) ? 'bg-blue-50/30' : ''}`}>
                <td className="p-4">
                  <button onClick={() => handleSelectOne(row.id)} className={`${selectedIds.has(row.id) ? 'text-blue-600' : 'text-slate-300 hover:text-slate-500'}`}>
                    {selectedIds.has(row.id) ? <CheckSquare size={18} /> : <Square size={18} />}
                  </button>
                </td>
                <td className="p-4 text-slate-600 whitespace-nowrap">{row.date}</td>
                <td className="p-4">
                  <div className="font-medium text-slate-800 truncate max-w-[200px]" title={row.websiteUrl}>{row.websiteUrl}</div>
                  {row.liveUrl && <a href={row.liveUrl} target="_blank" rel="noreferrer" className="text-xs text-blue-500 hover:underline truncate max-w-[200px] block">{row.liveUrl}</a>}
                </td>
                <td className="p-4">
                  <div className="text-slate-800">{row.type}</div>
                  <div className="text-xs text-slate-500">{row.category}</div>
                </td>
                <td className="p-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium 
                    ${row.status === BacklinkStatus.LIVE ? 'bg-green-100 text-green-700' : 
                      row.status === BacklinkStatus.PENDING ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                    {row.status}
                  </span>
                </td>
                <td className="p-4 text-slate-600 font-medium">{row.da}</td>
                <td className="p-4 text-slate-600">
                  {row.priceType === PaymentType.FREE ? <span className="text-green-600">Free</span> : `$${row.priceAmount}`}
                </td>
                <td className="p-4 text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => openModal(row)} className="p-1.5 hover:bg-slate-200 rounded text-slate-400 hover:text-blue-600 transition-colors">
                      <Edit2 size={16} />
                    </button>
                    <button onClick={() => deleteBacklink(row.id)} className="p-1.5 hover:bg-red-50 rounded text-slate-400 hover:text-red-600 transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredBacklinks.length === 0 && (
              <tr>
                <td colSpan={8} className="p-12 text-center text-slate-500">No backlinks found matching your filters.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit/Add Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800">{editingId ? 'Edit Backlink' : 'New Backlink Entry'}</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            
            <div className="overflow-y-auto flex-1 p-6">
              <form id="backlinkForm" onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* AI Assistant Section */}
                <div className="col-span-1 md:col-span-2 bg-gradient-to-r from-blue-50 to-indigo-50 p-5 rounded-xl border border-blue-100">
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-blue-900 flex items-center gap-2">
                        <Sparkles size={16} className="text-blue-600"/> Gemini AI Insight
                      </h4>
                      <p className="text-xs text-blue-700 mt-1">Analyze domain quality and relevance instantly.</p>
                    </div>
                    <button 
                      type="button" 
                      onClick={runAnalysis}
                      disabled={!formData.websiteUrl || isAnalyzing}
                      className="px-3 py-1.5 bg-white text-blue-600 border border-blue-200 text-xs rounded-lg hover:bg-blue-50 disabled:opacity-50 flex items-center gap-2 font-medium shadow-sm"
                    >
                      {isAnalyzing ? <Loader2 size={14} className="animate-spin" /> : 'Analyze URL'}
                    </button>
                  </div>
                  {aiSuggestion && (
                    <div className="mt-3 text-sm text-blue-800 bg-white/80 p-3 rounded-lg border border-blue-100 backdrop-blur-sm">
                      <div className="flex justify-between mb-1">
                        <span className="font-bold">Relevance Score: {aiSuggestion.score}/100</span>
                      </div>
                      <p className="mb-2 text-xs leading-relaxed">{aiSuggestion.reasoning}</p>
                      <div className="flex gap-1 flex-wrap">
                        {aiSuggestion.suggestedTypes.map((t: string) => (
                           <span key={t} className="px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] rounded-full uppercase font-bold tracking-wide">{t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Form Fields */}
                <div className="col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-1.5">Website URL</label>
                   <input 
                     type="url" required value={formData.websiteUrl} onChange={e => setFormData({...formData, websiteUrl: e.target.value})}
                     className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all" placeholder="https://..."
                   />
                </div>
                <div className="col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-1.5">Live URL</label>
                   <input 
                     type="url" value={formData.liveUrl} onChange={e => setFormData({...formData, liveUrl: e.target.value})}
                     className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                   />
                </div>
                
                <div className="col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-1.5">Type</label>
                   <select 
                     value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}
                     className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                   >
                     {masterData.types.map(t => <option key={t} value={t}>{t}</option>)}
                   </select>
                </div>
                <div className="col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-1.5">Category</label>
                   <select 
                     value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}
                     className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                   >
                     {masterData.categories.map(c => <option key={c} value={c}>{c}</option>)}
                   </select>
                </div>

                <div className="col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-1.5">Status</label>
                   <select 
                     value={formData.status} onChange={e => setFormData({...formData, status: e.target.value as BacklinkStatus})}
                     className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                   >
                     {Object.values(BacklinkStatus).map(s => <option key={s} value={s}>{s}</option>)}
                   </select>
                </div>
                <div className="col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-1.5">Date</label>
                   <input 
                     type="date" required value={formData.date} onChange={e => setFormData({...formData, date: e.target.value})}
                     className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                   />
                </div>

                 <div className="col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-1.5">Domain Authority (DA)</label>
                   <input 
                     type="number" min="0" max="100" value={formData.da} onChange={e => setFormData({...formData, da: parseInt(e.target.value)})}
                     className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                   />
                </div>
                <div className="col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-1.5">Country</label>
                   <input 
                     type="text" value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})}
                     className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                   />
                </div>

                <div className="col-span-1">
                   <label className="block text-sm font-medium text-slate-700 mb-1.5">Cost Type</label>
                   <div className="flex items-center gap-4 mt-2">
                      <label className="flex items-center gap-2 text-sm cursor-pointer group">
                        <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${formData.priceType === PaymentType.FREE ? 'border-blue-600' : 'border-slate-300'}`}>
                          {formData.priceType === PaymentType.FREE && <div className="w-2 h-2 rounded-full bg-blue-600"></div>}
                        </div>
                        <input type="radio" name="priceType" className="hidden" checked={formData.priceType === PaymentType.FREE} 
                          onChange={() => setFormData({...formData, priceType: PaymentType.FREE, priceAmount: 0})}
                        /> <span className="text-slate-700">Free</span>
                      </label>
                      <label className="flex items-center gap-2 text-sm cursor-pointer group">
                         <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${formData.priceType === PaymentType.PAID ? 'border-blue-600' : 'border-slate-300'}`}>
                          {formData.priceType === PaymentType.PAID && <div className="w-2 h-2 rounded-full bg-blue-600"></div>}
                        </div>
                        <input type="radio" name="priceType" className="hidden" checked={formData.priceType === PaymentType.PAID} 
                          onChange={() => setFormData({...formData, priceType: PaymentType.PAID})}
                        /> <span className="text-slate-700">Paid</span>
                      </label>
                   </div>
                </div>
                {formData.priceType === PaymentType.PAID && (
                  <div className="col-span-1">
                     <label className="block text-sm font-medium text-slate-700 mb-1.5">Amount ($)</label>
                     <input 
                       type="number" min="0" value={formData.priceAmount} onChange={e => setFormData({...formData, priceAmount: parseFloat(e.target.value)})}
                       className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                     />
                  </div>
                )}
              </form>
            </div>
            
            <div className="p-6 border-t border-slate-100 flex justify-end gap-3 bg-slate-50/50">
               <button onClick={() => setIsModalOpen(false)} className="px-5 py-2.5 text-slate-600 hover:bg-slate-200 rounded-lg font-medium transition-colors">Cancel</button>
               <button form="backlinkForm" type="submit" className="px-5 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-md font-medium transition-all transform hover:scale-[1.02]">Save Entry</button>
            </div>
          </div>
        </div>
      )}

      {/* Report Modal */}
      {isReportModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-sm overflow-hidden p-6 animate-in fade-in zoom-in duration-200">
             <h3 className="text-lg font-bold text-slate-800 mb-4">Generate Report</h3>
             <label className="block text-sm font-medium text-slate-700 mb-2">Report Name</label>
             <input 
                type="text" 
                value={reportName}
                onChange={e => setReportName(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none mb-6"
             />
             <div className="flex justify-end gap-3">
               <button onClick={() => setIsReportModalOpen(false)} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg text-sm font-medium">Cancel</button>
               <button onClick={submitReport} className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm font-medium shadow-sm">Create</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};