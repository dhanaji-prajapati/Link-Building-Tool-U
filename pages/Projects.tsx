import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { Project, UserRole, SubscriptionTier } from '../types';
import { TIER_LIMITS } from '../constants';
import { Trash2, ExternalLink, Plus, FolderPlus, X, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Projects: React.FC = () => {
  const { projects, addProject, deleteProject, currentUser, users } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [url, setUrl] = useState('');
  const [description, setDescription] = useState('');
  const [selectedClientId, setSelectedClientId] = useState(currentUser?.id || '');

  const isAdmin = currentUser?.role === UserRole.SUPER_ADMIN;

  const displayProjects = isAdmin 
    ? projects 
    : projects.filter(p => p.clientId === currentUser?.id);

  const clientTier = currentUser?.tier || SubscriptionTier.BASIC;
  const projectLimit = TIER_LIMITS[clientTier];
  const currentCount = displayProjects.length;
  const canAddProject = isAdmin || currentCount < projectLimit;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canAddProject && !isAdmin) {
      return;
    }

    const newProject: Project = {
      id: `proj-${Date.now()}`,
      clientId: isAdmin ? selectedClientId : currentUser!.id,
      name,
      url,
      description,
      createdAt: new Date().toISOString().split('T')[0]
    };
    addProject(newProject);
    closeModal();
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setName('');
    setUrl('');
    setDescription('');
  };

  const getClientName = (clientId: string) => {
    return users.find(u => u.id === clientId)?.name || 'Unknown';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Projects</h2>
          <p className="text-slate-500 mt-1">
            {isAdmin 
              ? `Manage all client projects across the platform.` 
              : `Usage: ${currentCount} / ${projectLimit} projects.`}
          </p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          disabled={!canAddProject}
          className={`px-5 py-2.5 rounded-lg flex items-center gap-2 transition-all shadow-md font-medium ${
            canAddProject 
              ? 'bg-blue-600 hover:bg-blue-700 text-white' 
              : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
          }`}
        >
          <FolderPlus size={18} /> New Project
        </button>
      </div>

      {!canAddProject && !isAdmin && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
          <span className="font-bold">Limit Reached:</span> You've hit the limit for the {clientTier} plan. Upgrade to create more projects.
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {displayProjects.map(project => (
          <div key={project.id} className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 hover:shadow-lg transition-all group flex flex-col h-full">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <FolderPlus size={24} />
              </div>
              <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button 
                  onClick={() => deleteProject(project.id)}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            
            <h3 className="text-lg font-bold text-slate-800 mb-1">{project.name}</h3>
            <a href={project.url} target="_blank" rel="noreferrer" className="text-sm text-blue-500 hover:underline mb-3 block truncate flex items-center gap-1">
              {project.url} <ExternalLink size={12} />
            </a>
            <p className="text-sm text-slate-500 mb-6 line-clamp-2 h-10 flex-1">
              {project.description || 'No description provided.'}
            </p>
            
            <div className="flex flex-col gap-3">
               <Link 
                  to={`/backlinks?project=${project.id}`}
                  className="w-full text-center bg-slate-50 hover:bg-blue-50 text-slate-700 hover:text-blue-700 font-medium py-2 rounded-lg border border-slate-200 hover:border-blue-200 transition-colors"
                >
                  Manage Backlinks
                </Link>
                <div className="pt-3 border-t border-slate-100 flex justify-between items-center text-xs text-slate-400">
                  <span className="flex items-center gap-1"><Calendar size={12}/> {project.createdAt}</span>
                  {isAdmin && <span className="font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{getClientName(project.clientId)}</span>}
                </div>
            </div>
          </div>
        ))}
        
        {displayProjects.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center p-16 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
            <FolderPlus size={48} className="text-slate-300 mb-4" />
            <p className="text-slate-500 font-medium">No projects found.</p>
            <p className="text-sm text-slate-400 mt-1">Get started by creating your first project.</p>
          </div>
        )}
      </div>

       {/* Modal */}
       {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
             <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800">Create New Project</h3>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {isAdmin && (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Assign to Client</label>
                  <select 
                    value={selectedClientId} 
                    onChange={e => setSelectedClientId(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {users.filter(u => u.role === UserRole.CLIENT).map(u => (
                      <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                    ))}
                  </select>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Project Name</label>
                <input 
                  type="text" 
                  required 
                  value={name} 
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. My Awesome Startup"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Website URL</label>
                <input 
                  type="url" 
                  required 
                  value={url} 
                  onChange={e => setUrl(e.target.value)}
                  placeholder="https://example.com"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Description (Optional)</label>
                <textarea 
                  value={description} 
                  onChange={e => setDescription(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm">Create Project</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};