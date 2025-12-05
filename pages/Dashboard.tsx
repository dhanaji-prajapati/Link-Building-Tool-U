import React from 'react';
import { useStore } from '../context/StoreContext';
import { UserRole } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Users, Folder, Link as LinkIcon, DollarSign, TrendingUp } from 'lucide-react';

const StatCard: React.FC<{ title: string; value: string | number; icon: React.ReactNode; color: string; subColor: string }> = ({ title, value, icon, color, subColor }) => (
  <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 flex items-center space-x-4 hover:shadow-md transition-shadow">
    <div className={`p-4 rounded-xl ${subColor} ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-sm text-slate-500 font-medium mb-1">{title}</p>
      <h3 className="text-3xl font-bold text-slate-800 tracking-tight">{value}</h3>
    </div>
  </div>
);

export const Dashboard: React.FC = () => {
  const { currentUser, users, projects, backlinks } = useStore();
  const isAdmin = currentUser?.role === UserRole.SUPER_ADMIN;

  const myProjects = isAdmin ? projects : projects.filter(p => p.clientId === currentUser?.id);
  const myBacklinks = isAdmin ? backlinks : backlinks.filter(b => myProjects.some(p => p.id === b.projectId));

  const totalClients = users.filter(u => u.role === UserRole.CLIENT).length;
  const totalProjects = myProjects.length;
  const totalBacklinks = myBacklinks.length;
  const totalSpend = myBacklinks.reduce((sum, b) => sum + (b.priceAmount || 0), 0);

  const typeData = myBacklinks.reduce((acc, curr) => {
    acc[curr.type] = (acc[curr.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const chartData = Object.keys(typeData).map(key => ({ name: key, count: typeData[key] }));

  const statusData = myBacklinks.reduce((acc, curr) => {
    acc[curr.status] = (acc[curr.status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  const pieData = Object.keys(statusData).map(key => ({ name: key, value: statusData[key] }));

  const COLORS = ['#2563EB', '#10B981', '#F59E0B', '#EF4444'];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Overview</h2>
          <p className="text-slate-500 mt-2">Welcome back, <span className="font-semibold text-blue-600">{currentUser?.name}</span></p>
        </div>
        <div className="text-sm bg-white border border-slate-200 px-4 py-2 rounded-lg text-slate-600 shadow-sm">
           {new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {isAdmin && (
          <StatCard 
            title="Total Clients" 
            value={totalClients} 
            icon={<Users size={24} />} 
            color="text-blue-600"
            subColor="bg-blue-50"
          />
        )}
        <StatCard 
          title="Active Projects" 
          value={totalProjects} 
          icon={<Folder size={24} />} 
          color="text-indigo-600"
          subColor="bg-indigo-50"
        />
        <StatCard 
          title="Total Backlinks" 
          value={totalBacklinks} 
          icon={<LinkIcon size={24} />} 
          color="text-emerald-600"
          subColor="bg-emerald-50"
        />
        <StatCard 
          title="Total Investment" 
          value={`$${totalSpend.toLocaleString()}`} 
          icon={<DollarSign size={24} />} 
          color="text-amber-600"
          subColor="bg-amber-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <TrendingUp size={20} className="text-blue-500" /> Link Velocity by Type
            </h3>
          </div>
          <div className="h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} dy={10} />
                <YAxis tick={{fontSize: 12, fill: '#64748b'}} axisLine={false} tickLine={false} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px -5px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" fill="#3B82F6" radius={[6, 6, 0, 0]} barSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-1 bg-white p-8 rounded-2xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-bold text-slate-800 mb-6">Status Distribution</h3>
          <div className="h-[300px] relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  cornerRadius={6}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} strokeWidth={0} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
             {/* Center Text Overlay */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-bold text-slate-800">{totalBacklinks}</span>
              <span className="text-xs text-slate-400 uppercase tracking-wide">Total Links</span>
            </div>
          </div>
          <div className="space-y-3 mt-4">
            {pieData.map((entry, index) => (
              <div key={entry.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center">
                  <span className="w-3 h-3 rounded-full mr-3" style={{ backgroundColor: COLORS[index % COLORS.length] }}></span>
                  <span className="text-slate-600">{entry.name}</span>
                </div>
                <span className="font-semibold text-slate-800">{entry.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};