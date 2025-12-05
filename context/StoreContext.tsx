import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User, Project, Backlink, MasterData, UserRole, SubscriptionTier, Opportunity, Report, BacklinkStatus } from '../types';
import { DEFAULT_TYPES, DEFAULT_CATEGORIES, MOCK_ADMIN_USER, MOCK_CLIENT_USER, MOCK_OPPORTUNITIES } from '../constants';

interface StoreState {
  currentUser: User | null;
  users: User[];
  projects: Project[];
  backlinks: Backlink[];
  opportunities: Opportunity[]; // Admin Database
  reports: Report[];
  masterData: MasterData;
}

interface StoreActions {
  login: (email: string) => boolean;
  register: (user: User) => void;
  logout: () => void;
  updateCurrentUser: (user: Partial<User>) => void;
  addUser: (user: User) => void;
  updateUser: (user: User) => void;
  deleteUser: (id: string) => void;
  addProject: (project: Project) => void;
  deleteProject: (id: string) => void;
  addBacklink: (backlink: Backlink) => void;
  updateBacklink: (backlink: Backlink) => void;
  deleteBacklink: (id: string) => void;
  updateMasterData: (data: Partial<MasterData>) => void;
  importBacklinks: (newBacklinks: Backlink[]) => void;
  // Database & Reports
  addOpportunity: (opp: Opportunity) => void;
  deleteOpportunity: (id: string) => void;
  extractOpportunities: (projectId: string, type: string, count: number) => void;
  createReport: (report: Report) => void;
  deleteReport: (id: string) => void;
}

const StoreContext = createContext<(StoreState & StoreActions) | undefined>(undefined);

const STORAGE_KEY = 'linkmaster_v2_data';

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<StoreState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      return JSON.parse(saved);
    }
    return {
      currentUser: null,
      users: [MOCK_CLIENT_USER],
      projects: [],
      backlinks: [],
      opportunities: MOCK_OPPORTUNITIES,
      reports: [],
      masterData: {
        types: DEFAULT_TYPES,
        categories: DEFAULT_CATEGORIES
      }
    };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const login = (email: string) => {
    if (email === MOCK_ADMIN_USER.email) {
      setState(prev => ({ ...prev, currentUser: MOCK_ADMIN_USER }));
      return true;
    }
    const user = state.users.find(u => u.email === email);
    if (user) {
      setState(prev => ({ ...prev, currentUser: user }));
      return true;
    }
    return false;
  };

  const register = (user: User) => {
    setState(prev => ({
      ...prev,
      users: [...prev.users, user],
      currentUser: user
    }));
  };

  const logout = () => {
    setState(prev => ({ ...prev, currentUser: null }));
  };

  const updateCurrentUser = (updates: Partial<User>) => {
    if (!state.currentUser) return;
    const updated = { ...state.currentUser, ...updates };
    setState(prev => ({
      ...prev,
      currentUser: updated,
      users: prev.users.map(u => u.id === updated.id ? updated : u)
    }));
  };

  const addUser = (user: User) => {
    setState(prev => ({ ...prev, users: [...prev.users, user] }));
  };

  const updateUser = (updatedUser: User) => {
    setState(prev => ({
      ...prev,
      users: prev.users.map(u => u.id === updatedUser.id ? updatedUser : u)
    }));
  };

  const deleteUser = (id: string) => {
    setState(prev => ({
      ...prev,
      users: prev.users.filter(u => u.id !== id),
      projects: prev.projects.filter(p => p.clientId !== id)
    }));
  };

  const addProject = (project: Project) => {
    setState(prev => ({ ...prev, projects: [...prev.projects, project] }));
  };

  const deleteProject = (id: string) => {
    setState(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id),
      backlinks: prev.backlinks.filter(b => b.projectId !== id)
    }));
  };

  const addBacklink = (backlink: Backlink) => {
    setState(prev => ({ ...prev, backlinks: [...prev.backlinks, backlink] }));
  };

  const updateBacklink = (updatedBacklink: Backlink) => {
    setState(prev => ({
      ...prev,
      backlinks: prev.backlinks.map(b => b.id === updatedBacklink.id ? updatedBacklink : b)
    }));
  };

  const deleteBacklink = (id: string) => {
    setState(prev => ({
      ...prev,
      backlinks: prev.backlinks.filter(b => b.id !== id)
    }));
  };

  const updateMasterData = (data: Partial<MasterData>) => {
    setState(prev => ({
      ...prev,
      masterData: { ...prev.masterData, ...data }
    }));
  };

  const importBacklinks = (newBacklinks: Backlink[]) => {
    setState(prev => ({
      ...prev,
      backlinks: [...prev.backlinks, ...newBacklinks]
    }));
  };

  const addOpportunity = (opp: Opportunity) => {
    setState(prev => ({ ...prev, opportunities: [...prev.opportunities, opp] }));
  };

  const deleteOpportunity = (id: string) => {
    setState(prev => ({ ...prev, opportunities: prev.opportunities.filter(o => o.id !== id) }));
  };

  const extractOpportunities = (projectId: string, type: string, count: number) => {
    // 1. Get current project links to avoid duplicates
    const projectLinks = state.backlinks.filter(b => b.projectId === projectId);
    const existingUrls = new Set(projectLinks.map(b => b.websiteUrl));

    // 2. Filter available opportunities by Type and Uniqueness
    const available = state.opportunities
      .filter(o => o.type === type && !existingUrls.has(o.websiteUrl))
      // Sort by DA descending for "Top" links
      .sort((a, b) => b.da - a.da)
      .slice(0, count);

    // 3. Convert to Backlinks
    const newBacklinks: Backlink[] = available.map((opp, idx) => ({
      id: `ext-${Date.now()}-${idx}`,
      projectId,
      date: new Date().toISOString().split('T')[0],
      websiteUrl: opp.websiteUrl,
      liveUrl: '',
      status: BacklinkStatus.PENDING,
      type: opp.type,
      category: opp.category,
      da: opp.da,
      country: opp.country,
      priceType: opp.priceType,
      priceAmount: opp.priceAmount,
      notes: 'Extracted from Master Database'
    }));

    // 4. Update State
    if (newBacklinks.length > 0) {
      importBacklinks(newBacklinks);
    }
  };

  const createReport = (report: Report) => {
    setState(prev => ({ ...prev, reports: [report, ...prev.reports] }));
  };

  const deleteReport = (id: string) => {
    setState(prev => ({ ...prev, reports: prev.reports.filter(r => r.id !== id) }));
  };

  return (
    <StoreContext.Provider value={{
      ...state,
      login,
      register,
      logout,
      updateCurrentUser,
      addUser,
      updateUser,
      deleteUser,
      addProject,
      deleteProject,
      addBacklink,
      updateBacklink,
      deleteBacklink,
      updateMasterData,
      importBacklinks,
      addOpportunity,
      deleteOpportunity,
      extractOpportunities,
      createReport,
      deleteReport
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};