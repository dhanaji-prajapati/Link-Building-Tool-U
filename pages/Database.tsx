import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { UserRole, Opportunity, PaymentType } from '../types';
import { Plus, Trash2, Database as DatabaseIcon, Search, Download, Check, ShieldAlert } from 'lucide-react';

export const Database: React.FC = () => {
  const { opportunities, masterData, currentUser, addOpportunity, deleteOpportunity, extractOpportunities, projects } = useStore();
  const isAdmin = currentUser?.role === UserRole.SUPER_ADMIN;

  // Client State
  const [selectedProjectId, setSelectedProjectId] = useState(projects[0]?.id || '');
  const [activeTab, setActiveTab] = useState(masterData.types[0]);
  const [extractionCount, setExtractionCount] = useState(10);

  // Admin State
  const [newOpp, setNewOpp] = useState<Partial<Opportunity>>({
    websiteUrl: '',
    da: 20,
    type: masterData.types[0],
    category: masterData.categories[0],
    priceType: PaymentType.FREE
  });

  // Filter Opportunities for display
  const filteredOpps = opportunities.filter(o => o.type === activeTab);

  const handleAdminAdd = () => {
    if (!newOpp.websiteUrl) return;
    addOpportunity({
      id: `opp-${Date.now()}`,
      country: 'US', // Default
      ...newOpp
    } as Opportunity);
    setNewOpp({ ...newOpp, websiteUrl: '' });
  };

  const handleExtract = () => {
    if (!selectedProjectId) {
      alert("Please select a project first.");
      return;
    }
    extractOpportunities(selectedProjectId, activeTab, extractionCount);
    alert(`Successfully extracted up to ${extractionCount} ${activeTab} links to your project.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">
            {isAdmin ? 'Master Database' : 'Link Database'}
          </h2>
          <p className="text-slate-500 mt-1">
            {isAdmin ? 'Manage all available link opportunities.' : 'Find and extract high-quality link opportunities.'}
          </p>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        
        {/* Tabs for Types */}
        <div className="border-b border-slate-200 bg-slate-50/50">
          <div className="flex overflow-x-auto">
            {masterData.types.map(type => (
              <button
                key={type}
                onClick={() => setActiveTab(type)}
                className={`px-6 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 ${
                  activeTab === type
                    ? 'border-blue-600 text-blue-600 bg-white'
                    : 'border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Toolbar */}
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 bg-white">
          <div className="flex items-center gap-2 text-sm text-slate-500">
             <span className="font-semibold text-slate-800">{filteredOpps.length}</span> opportunities in {activeTab}
          </div>

          {!isAdmin ? (
            <div className="flex items-center gap-4 w-full md:w-auto">
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none min-w-[200px]"
              >
                <option value="" disabled>Select Target Project</option>
                {projects.filter(p => p.clientId === currentUser?.id).map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <button
                onClick={handleExtract}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-sm"
              >
                <Download size={16} /> Extract Top {extractionCount}
              </button>
            </div>
          ) : (
            <div className="flex gap-2 w-full md:w-auto">
               <input 
                 type="text" 
                 placeholder="https://example.com"
                 className="px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                 value={newOpp.websiteUrl}
                 onChange={e => setNewOpp({...newOpp, websiteUrl: e.target.value})}
               />
               <button onClick={handleAdminAdd} className="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 font-medium flex items-center gap-2">
                 <Plus size={16} /> Add
               </button>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="p-4 w-12">#</th>
                <th className="p-4">Website URL</th>
                <th className="p-4">DA</th>
                <th className="p-4">Category</th>
                <th className="p-4">Cost</th>
                {isAdmin && <th className="p-4 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredOpps.map((opp, idx) => (
                <tr key={opp.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-4 text-slate-400">{idx + 1}</td>
                  <td className="p-4 font-medium text-slate-800">
                    {isAdmin ? opp.websiteUrl : opp.websiteUrl.replace(/^https?:\/\//, '').split('/')[0].substring(0, 4) + '****.com'}
                    {!isAdmin && <span className="ml-2 px-1.5 py-0.5 bg-slate-100 text-slate-500 text-[10px] rounded border border-slate-200">Hidden</span>}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                      opp.da > 50 ? 'bg-green-100 text-green-700' : 
                      opp.da > 30 ? 'bg-yellow-100 text-yellow-700' : 'bg-slate-100 text-slate-600'
                    }`}>
                      DA {opp.da}
                    </span>
                  </td>
                  <td className="p-4 text-slate-600">{opp.category}</td>
                  <td className="p-4 text-slate-600">
                    {opp.priceType === PaymentType.FREE ? (
                      <span className="text-emerald-600 font-medium">Free</span>
                    ) : (
                      <span className="text-amber-600 font-medium">Paid</span>
                    )}
                  </td>
                  {isAdmin && (
                    <td className="p-4 text-right">
                      <button onClick={() => deleteOpportunity(opp.id)} className="text-slate-400 hover:text-red-600 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {filteredOpps.length === 0 && (
                <tr>
                  <td colSpan={6} className="p-12 text-center text-slate-500">
                    <DatabaseIcon size={48} className="mx-auto text-slate-300 mb-4" />
                    No opportunities found for {activeTab}.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};