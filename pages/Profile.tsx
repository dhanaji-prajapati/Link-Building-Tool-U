import React, { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { SubscriptionTier, UserRole } from '../types';
import { Save, UserCircle, Briefcase, Mail, Shield, CreditCard } from 'lucide-react';
import { TIER_LIMITS, TIER_PRICING } from '../constants';

export const Profile: React.FC = () => {
  const { currentUser, updateCurrentUser } = useStore();
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    name: currentUser?.name || '',
    email: currentUser?.email || '',
    company: currentUser?.company || '',
    password: currentUser?.password || ''
  });

  if (!currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateCurrentUser(formData);
    setIsEditing(false);
  };

  const projectLimit = currentUser.role === UserRole.CLIENT ? TIER_LIMITS[currentUser.tier || SubscriptionTier.BASIC] : 'Unlimited';

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h2 className="text-3xl font-bold text-slate-900 tracking-tight">My Profile</h2>
        <p className="text-slate-500 mt-1">Manage your personal information and subscription settings.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Profile Info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                <UserCircle className="text-blue-600" size={20} /> Personal Details
              </h3>
              <button 
                onClick={() => setIsEditing(!isEditing)}
                className={`text-sm font-medium px-4 py-2 rounded-lg transition-colors ${
                  isEditing ? 'bg-slate-200 text-slate-600' : 'bg-white border border-slate-200 text-blue-600 hover:bg-blue-50'
                }`}
              >
                {isEditing ? 'Cancel Editing' : 'Edit Profile'}
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Full Name</label>
                  <div className="relative">
                    <UserCircle className="absolute left-3 top-2.5 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      disabled={!isEditing}
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                      className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-50 disabled:text-slate-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 text-slate-400" size={18} />
                    <input 
                      type="email" 
                      disabled={!isEditing}
                      value={formData.email}
                      onChange={e => setFormData({...formData, email: e.target.value})}
                      className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-50 disabled:text-slate-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Company Name</label>
                  <div className="relative">
                    <Briefcase className="absolute left-3 top-2.5 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      disabled={!isEditing}
                      value={formData.company}
                      onChange={e => setFormData({...formData, company: e.target.value})}
                      className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-50 disabled:text-slate-500"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Password</label>
                  <div className="relative">
                    <Shield className="absolute left-3 top-2.5 text-slate-400" size={18} />
                    <input 
                      type="password" 
                      disabled={!isEditing}
                      value={formData.password}
                      onChange={e => setFormData({...formData, password: e.target.value})}
                      className="w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none disabled:bg-slate-50 disabled:text-slate-500"
                    />
                  </div>
                </div>
              </div>

              {isEditing && (
                <div className="flex justify-end pt-4">
                  <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium shadow-md transition-all flex items-center gap-2">
                    <Save size={18} /> Save Changes
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Plan Info */}
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 p-32 bg-blue-500 rounded-full opacity-10 blur-3xl -mr-16 -mt-16"></div>
            
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div>
                <p className="text-slate-400 text-sm font-medium uppercase tracking-wider mb-1">Current Plan</p>
                <h3 className="text-2xl font-bold flex items-center gap-2">
                  {currentUser.role === UserRole.SUPER_ADMIN ? 'Super Admin' : currentUser.tier} 
                  {currentUser.role === UserRole.CLIENT && <span className="px-2 py-0.5 bg-blue-500/20 text-blue-300 text-xs rounded-full border border-blue-500/30">Active</span>}
                </h3>
              </div>
              <CreditCard className="text-blue-400 opacity-80" size={32} />
            </div>

            {currentUser.role === UserRole.CLIENT && (
              <div className="space-y-4 relative z-10">
                <div className="flex justify-between text-sm text-slate-300">
                  <span>Price</span>
                  <span className="font-semibold text-white">${TIER_PRICING[currentUser.tier || SubscriptionTier.BASIC]}/month</span>
                </div>
                <div className="flex justify-between text-sm text-slate-300">
                  <span>Project Limit</span>
                  <span className="font-semibold text-white">{projectLimit} Projects</span>
                </div>
                <div className="pt-4 mt-4 border-t border-white/10">
                  <button className="w-full py-2 bg-white text-slate-900 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
                    Upgrade Plan
                  </button>
                </div>
              </div>
            )}
             {currentUser.role === UserRole.SUPER_ADMIN && (
               <div className="text-slate-300 text-sm relative z-10">
                 You have full system access.
               </div>
             )}
          </div>
        </div>

      </div>
    </div>
  );
};