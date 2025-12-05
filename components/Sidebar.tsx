import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Users, FolderKanban, Link2, Settings, LogOut, Database, FileText, UserCircle } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { UserRole } from '../types';

export const Sidebar: React.FC = () => {
  const { currentUser, logout } = useStore();

  const isAdmin = currentUser?.role === UserRole.SUPER_ADMIN;

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center space-x-3 px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group ${
      isActive
        ? 'bg-blue-50 text-blue-600 border border-blue-100 shadow-sm'
        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
    }`;

  const IconWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <span className="opacity-70 group-hover:opacity-100 transition-opacity">{children}</span>
  );

  return (
    <div className="flex flex-col h-screen w-72 bg-white border-r border-slate-200 fixed left-0 top-0 overflow-y-auto z-20">
      <div className="p-6">
        <div className="flex items-center gap-3 mb-8">
          <div className="bg-blue-600 p-2 rounded-lg shadow-lg shadow-blue-200">
            <Link2 className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 leading-none">LinkMaster</h1>
            <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">
              {isAdmin ? 'Admin Panel' : 'Workspace'}
            </span>
          </div>
        </div>

        <nav className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-4 mt-2">Main</div>
          <NavLink to="/" className={linkClass}>
            <IconWrapper><LayoutDashboard size={18} /></IconWrapper>
            <span>Dashboard</span>
          </NavLink>

          <NavLink to="/projects" className={linkClass}>
            <IconWrapper><FolderKanban size={18} /></IconWrapper>
            <span>Projects</span>
          </NavLink>

          <NavLink to="/backlinks" className={linkClass}>
            <IconWrapper><Link2 size={18} /></IconWrapper>
            <span>Backlinks</span>
          </NavLink>

          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-4 mt-8">Tools</div>
          
          <NavLink to="/database" className={linkClass}>
            <IconWrapper><Database size={18} /></IconWrapper>
            <span>{isAdmin ? 'Master Database' : 'Link Database'}</span>
          </NavLink>

          <NavLink to="/reports" className={linkClass}>
            <IconWrapper><FileText size={18} /></IconWrapper>
            <span>Reports</span>
          </NavLink>

          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 px-4 mt-8">Account</div>

          {isAdmin && (
            <>
              <NavLink to="/clients" className={linkClass}>
                <IconWrapper><Users size={18} /></IconWrapper>
                <span>Clients</span>
              </NavLink>
              <NavLink to="/settings" className={linkClass}>
                <IconWrapper><Settings size={18} /></IconWrapper>
                <span>Settings</span>
              </NavLink>
            </>
          )}

          <NavLink to="/profile" className={linkClass}>
            <IconWrapper><UserCircle size={18} /></IconWrapper>
            <span>My Profile</span>
          </NavLink>
        </nav>
      </div>

      <div className="mt-auto p-4 border-t border-slate-100 bg-slate-50/50">
        <div className="flex items-center gap-3 p-2 rounded-lg hover:bg-white transition-colors cursor-pointer group" onClick={() => window.location.hash = '/profile'}>
          <img 
            src={currentUser?.avatarUrl} 
            alt="User" 
            className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
          />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-800 truncate group-hover:text-blue-600 transition-colors">{currentUser?.name}</p>
            <p className="text-xs text-slate-500 truncate">{currentUser?.email}</p>
          </div>
          <button
            onClick={(e) => { e.stopPropagation(); logout(); }}
            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
            title="Sign Out"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};