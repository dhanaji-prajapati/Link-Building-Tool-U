import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { UserRole } from '../types';
import { Plus, X } from 'lucide-react';

export const Settings: React.FC = () => {
  const { masterData, updateMasterData, currentUser } = useStore();
  const [newType, setNewType] = useState('');
  const [newCategory, setNewCategory] = useState('');

  if (currentUser?.role !== UserRole.SUPER_ADMIN) {
    return <div className="p-4 text-red-500">Access Denied</div>;
  }

  const handleAddType = () => {
    if (newType && !masterData.types.includes(newType)) {
      updateMasterData({ types: [...masterData.types, newType] });
      setNewType('');
    }
  };

  const handleDeleteType = (type: string) => {
    updateMasterData({ types: masterData.types.filter(t => t !== type) });
  };

  const handleAddCategory = () => {
    if (newCategory && !masterData.categories.includes(newCategory)) {
      updateMasterData({ categories: [...masterData.categories, newCategory] });
      setNewCategory('');
    }
  };

  const handleDeleteCategory = (cat: string) => {
    updateMasterData({ categories: masterData.categories.filter(c => c !== cat) });
  };

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-slate-800">System Settings</h2>
        <p className="text-slate-500">Manage drop-down options and master data.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Backlink Types Management */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Backlink Types</h3>
          <div className="flex gap-2 mb-4">
            <input 
              type="text" 
              value={newType} 
              onChange={e => setNewType(e.target.value)}
              placeholder="Add new type..."
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button 
              onClick={handleAddType}
              className="bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700"
            >
              <Plus size={20} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {masterData.types.map(t => (
              <span key={t} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm flex items-center gap-2 group">
                {t}
                <button 
                  onClick={() => handleDeleteType(t)}
                  className="text-slate-400 hover:text-red-500 hidden group-hover:block"
                >
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Categories Management */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Categories</h3>
          <div className="flex gap-2 mb-4">
            <input 
              type="text" 
              value={newCategory} 
              onChange={e => setNewCategory(e.target.value)}
              placeholder="Add new category..."
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button 
              onClick={handleAddCategory}
              className="bg-indigo-600 text-white px-3 py-2 rounded-lg hover:bg-indigo-700"
            >
              <Plus size={20} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {masterData.categories.map(c => (
              <span key={c} className="px-3 py-1 bg-slate-100 text-slate-700 rounded-full text-sm flex items-center gap-2 group">
                {c}
                <button 
                  onClick={() => handleDeleteCategory(c)}
                  className="text-slate-400 hover:text-red-500 hidden group-hover:block"
                >
                  <X size={14} />
                </button>
              </span>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
