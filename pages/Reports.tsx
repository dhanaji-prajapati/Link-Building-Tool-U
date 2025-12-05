import React from 'react';
import { useStore } from '../context/StoreContext';
import { UserRole } from '../types';
import { FileText, Download, Trash2, Calendar, Link as LinkIcon, Eye } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export const Reports: React.FC = () => {
  const { reports, backlinks, deleteReport, currentUser, projects } = useStore();

  const userReports = currentUser?.role === UserRole.SUPER_ADMIN 
    ? reports 
    : reports.filter(r => r.clientId === currentUser?.id);

  const getProjectName = (projectId?: string) => {
    if (!projectId) return 'Mixed Projects';
    return projects.find(p => p.id === projectId)?.name || 'Unknown Project';
  };

  const handleDownload = (report: any) => {
    // Reconstruct the backlink data
    const reportLinks = backlinks.filter(b => report.backlinkIds.includes(b.id));
    
    const doc = new jsPDF();
    
    // Header
    doc.setFillColor(37, 99, 235); // Blue
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(22);
    doc.text(report.name, 14, 25);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date(report.createdDate).toLocaleDateString()}`, 14, 35);
    doc.text(`Project: ${getProjectName(report.projectId)}`, 150, 35);

    const tableData = reportLinks.map((b: any) => [
      b.date,
      b.websiteUrl,
      b.liveUrl,
      b.type,
      b.da,
      b.status
    ]);

    autoTable(doc, {
      head: [['Date', 'Target Site', 'Live Link', 'Type', 'DA', 'Status']],
      body: tableData,
      startY: 50,
      theme: 'grid',
      headStyles: { fillColor: [37, 99, 235] },
    });

    doc.save(`${report.name.replace(/\s+/g, '_')}.pdf`);
  };

  return (
    <div className="space-y-6">
       <div>
          <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Monthly Reports</h2>
          <p className="text-slate-500 mt-1">Archive of your generated link building reports.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {userReports.map(report => (
            <div key={report.id} className="bg-white rounded-xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow overflow-hidden group">
              <div className="h-2 bg-blue-600"></div>
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="p-3 bg-blue-50 text-blue-600 rounded-lg">
                    <FileText size={24} />
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                     <button onClick={() => handleDownload(report)} className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg" title="Download PDF">
                       <Download size={18} />
                     </button>
                     <button onClick={() => deleteReport(report.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg" title="Delete">
                       <Trash2 size={18} />
                     </button>
                  </div>
                </div>
                
                <h3 className="text-lg font-bold text-slate-800 mb-1">{report.name}</h3>
                <p className="text-sm text-slate-500 mb-4">{getProjectName(report.projectId)}</p>
                
                <div className="flex items-center gap-4 text-xs text-slate-400 border-t border-slate-100 pt-4">
                   <div className="flex items-center gap-1">
                     <Calendar size={14} />
                     {new Date(report.createdDate).toLocaleDateString()}
                   </div>
                   <div className="flex items-center gap-1">
                     <LinkIcon size={14} />
                     {report.backlinkIds.length} Links
                   </div>
                </div>
              </div>
            </div>
          ))}

          {userReports.length === 0 && (
             <div className="col-span-full flex flex-col items-center justify-center p-16 bg-slate-50 rounded-xl border border-dashed border-slate-300">
               <FileText size={48} className="text-slate-300 mb-4" />
               <p className="text-slate-500 font-medium">No reports generated yet.</p>
               <p className="text-sm text-slate-400 mt-1">Go to Backlinks page, select items, and create a report.</p>
             </div>
          )}
        </div>
    </div>
  );
};