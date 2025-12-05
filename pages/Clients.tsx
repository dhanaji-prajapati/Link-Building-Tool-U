import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { User, SubscriptionTier, UserRole } from '../types';
import { TIER_LIMITS, TIER_PRICING } from '../constants';
import { Trash2, Edit2, Plus, Check, X, Search } from 'lucide-react';

export const Clients: React.FC = () => {
  const { users, addUser, updateUser, deleteUser, currentUser } = useStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [tier, setTier] = useState<SubscriptionTier>(SubscriptionTier.BASIC);

  if (currentUser?.role !== UserRole.SUPER_ADMIN) {
    return <div className="p-4 text-red-500">Access Denied</div>;
  }

  const clients = users.filter(u => u.role === UserRole.CLIENT);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingUser) {
      updateUser({ ...editingUser, name, email, tier });
    } else {
      const newUser: User = {
        id: `client-${Date.now()}`,
        name,
        email,
        role: UserRole.CLIENT,
        tier,
        avatarUrl: `https://ui-avatars.com/api/?name=${name.replace(' ', '+')}&background=random`
      };
      addUser(newUser);
    }
    closeModal();
  };

  const openModal = (user?: User) => {
    if (user) {
      setEditingUser(user);
      setName(user.name);
      setEmail(user.email);
      setTier(user.tier || SubscriptionTier.BASIC);
    } else {
      setEditingUser(null);
      setName('');
      setEmail('');
      setTier(SubscriptionTier.BASIC);
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Client Management</h2>
          <p className="text-slate-500 mt-1">Manage client subscriptions and access levels.</p>
        </div>
        <button 
          onClick={() => openModal()}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 transition-all shadow-md font-medium"
        >
          <Plus size={18} /> Add Client
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 text-xs font-semibold uppercase tracking-wider">
              <th className="p-5">Client Profile</th>
              <th className="p-5">Subscription Plan</th>
              <th className="p-5">Capabilities</th>
              <th className="p-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {clients.map(client => (
              <tr key={client.id} className="hover:bg-slate-50 transition-colors">
                <td className="p-5">
                   <div className="flex items-center gap-4">
                     <img src={client.avatarUrl} alt="" className="w-10 h-10 rounded-full bg-slate-200 object-cover border-2 border-white shadow-sm" />
                     <div>
                       <div className="font-bold text-slate-900">{client.name}</div>
                       <div className="text-sm text-slate-500">{client.email}</div>
                     </div>
                   </div>
                </td>
                <td className="p-5">
                  <div className={`inline-flex flex-col items-start px-3 py-1.5 rounded-lg border ${
                     client.tier === SubscriptionTier.BASIC ? 'bg-blue-50 border-blue-100' : 
                     client.tier === SubscriptionTier.PRO ? 'bg-purple-50 border-purple-100' : 
                     'bg-amber-50 border-amber-100'
                  }`}>
                    <span className={`text-xs font-bold uppercase ${
                      client.tier === SubscriptionTier.BASIC ? 'text-blue-700' : 
                      client.tier === SubscriptionTier.PRO ? 'text-purple-700' : 
                      'text-amber-700'
                    }`}>{client.tier}</span>
                    <span className="text-xs font-medium text-slate-500 mt-0.5">${TIER_PRICING[client.tier || SubscriptionTier.BASIC]}/mo</span>
                  </div>
                </td>
                <td className="p-5">
                   <div className="flex items-center gap-2 text-sm text-slate-600">
                     <Check size={16} className="text-green-500" />
                     {TIER_LIMITS[client.tier || SubscriptionTier.BASIC]} Projects Allowed
                   </div>
                </td>
                <td className="p-5 text-right">
                  <div className="flex justify-end gap-2">
                    <button 
                      onClick={() => openModal(client)}
                      className="p-2 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-blue-600 transition-colors"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => deleteUser(client.id)}
                      className="p-2 hover:bg-red-50 rounded-lg text-slate-400 hover:text-red-600 transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {clients.length === 0 && (
              <tr>
                <td colSpan={4} className="p-12 text-center text-slate-500">No clients found.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800">{editingUser ? 'Edit Client' : 'New Client'}</h3>
              <button onClick={closeModal} className="text-slate-400 hover:text-slate-600"><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                <input 
                  type="text" 
                  required 
                  value={name} 
                  onChange={e => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
                <input 
                  type="email" 
                  required 
                  value={email} 
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Subscription Plan</label>
                <div className="grid grid-cols-1 gap-3">
                   {Object.values(SubscriptionTier).map(t => (
                     <label key={t} className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${tier === t ? 'border-blue-600 bg-blue-50' : 'border-slate-200 hover:border-slate-300'}`}>
                        <div className="flex items-center gap-3">
                           <input type="radio" name="tier" value={t} checked={tier === t} onChange={() => setTier(t)} className="text-blue-600 focus:ring-blue-500" />
                           <span className="font-medium text-slate-700">{t}</span>
                        </div>
                        <div className="text-xs text-slate-500 text-right">
                           <div>${TIER_PRICING[t]}/mo</div>
                           <div>{TIER_LIMITS[t]} Projects</div>
                        </div>
                     </label>
                   ))}
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg font-medium">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium shadow-sm">Save Client</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};