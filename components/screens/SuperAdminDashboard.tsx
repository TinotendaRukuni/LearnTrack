
import React, { useState, useMemo } from 'react';
import { useSchool } from '../SchoolContext';
import { Button } from '../Button';
import { CheckCircle, XCircle, ShieldCheck, Building2, Download, AlertTriangle, Search, Filter, MoreVertical, Eye, FileText, Maximize2, X, Send, Radio, BarChart3, PieChart, TrendingUp, Users, DollarSign, ScrollText } from 'lucide-react';
import { MessageType, TargetAudience, SchoolProfile, PaymentRecord } from '../../types';

export const SuperAdminDashboard: React.FC = () => {
  const { school, students, approveSubscription, logout, broadcastMessage, auditLogs } = useSchool();
  const [activeTab, setActiveTab] = useState<'MANAGEMENT' | 'ANALYTICS' | 'AUDIT'>('MANAGEMENT');
  
  // Management State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'PENDING' | 'ACTIVE' | 'SUSPENDED'>('ALL');
  const [selectedSchool, setSelectedSchool] = useState<boolean>(false); 
  const [adminNote, setAdminNote] = useState('');
  const [showProofPreview, setShowProofPreview] = useState(false);
  const [showMsgModal, setShowMsgModal] = useState(false);

  // Message Form State
  const [msgAudience, setMsgAudience] = useState<TargetAudience>('ALL');
  const [msgType, setMsgType] = useState<MessageType>('ANNOUNCEMENT');
  const [msgTitle, setMsgTitle] = useState('');
  const [msgContent, setMsgContent] = useState('');

  // Audit Search State
  const [auditSearch, setAuditSearch] = useState('');

  // Mocking a list behavior with the single school context
  const schoolsList = school ? [school] : [];
  
  const filteredSchools = schoolsList.filter(s => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = statusFilter === 'ALL' || 
                          (statusFilter === 'PENDING' && s.subscriptionStatus === 'PENDING_APPROVAL') ||
                          s.subscriptionStatus === statusFilter;
    return matchesSearch && matchesFilter;
  });

  const latestPayment = school?.paymentHistory?.[school.paymentHistory.length - 1];
  const hasPendingPayment = school?.subscriptionStatus === 'PENDING_APPROVAL' && latestPayment;

  // --- Analytics Logic ---
  const analyticsData = useMemo(() => {
    const totalRevenue = schoolsList.reduce((acc, s) => {
        const schoolRev = s.paymentHistory
            ?.filter(p => p.status === 'APPROVED')
            .reduce((sum, p) => sum + p.totalAmount, 0) || 0;
        return acc + schoolRev;
    }, 0);

    const revenueByPlan = schoolsList.reduce((acc, s) => {
        s.paymentHistory?.forEach(p => {
            if (p.status === 'APPROVED') {
                acc[p.plan] = (acc[p.plan] || 0) + p.totalAmount;
            }
        });
        return acc;
    }, {} as Record<string, number>);

    const statusDistribution = schoolsList.reduce((acc, s) => {
        acc[s.subscriptionStatus] = (acc[s.subscriptionStatus] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    // Monthly Growth (Last 6 Months)
    const monthlyGrowth = new Array(6).fill(0).map((_, i) => {
        const d = new Date();
        d.setMonth(d.getMonth() - (5 - i));
        const monthKey = `${d.getMonth() + 1}/${d.getFullYear()}`;
        
        let amount = 0;
        schoolsList.forEach(s => {
            s.paymentHistory?.forEach(p => {
                if (p.status === 'APPROVED') {
                    const pDate = new Date(p.date);
                    if (pDate.getMonth() === d.getMonth() && pDate.getFullYear() === d.getFullYear()) {
                        amount += p.totalAmount;
                    }
                }
            });
        });
        return { label: monthKey, amount };
    });

    return { totalRevenue, revenueByPlan, statusDistribution, monthlyGrowth };
  }, [schoolsList]);


  // --- Audit Filter Logic ---
  const filteredAuditLogs = useMemo(() => {
    return auditLogs.filter(log => 
      log.details.toLowerCase().includes(auditSearch.toLowerCase()) || 
      log.action.toLowerCase().includes(auditSearch.toLowerCase()) ||
      log.targetId?.toLowerCase().includes(auditSearch.toLowerCase())
    );
  }, [auditLogs, auditSearch]);


  const handleAction = (action: 'APPROVE' | 'REJECT') => {
    if (action === 'REJECT' && !adminNote) {
       alert("Please provide a reason for rejection.");
       return;
    }
    
    if (action === 'APPROVE') {
      approveSubscription('ACTIVE');
    } else {
      approveSubscription('SUSPENDED', adminNote);
    }
    setAdminNote('');
  };

  const handleSendMessage = () => {
    if (!msgTitle || !msgContent) {
      alert("Title and content are required");
      return;
    }
    broadcastMessage(msgType, msgAudience, msgTitle, msgContent);
    setShowMsgModal(false);
    setMsgTitle('');
    setMsgContent('');
    alert("Message sent successfully");
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500/30">
      
      {/* Proof Preview Modal (Keep existing) */}
      {showProofPreview && latestPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4" onClick={() => setShowProofPreview(false)}>
           <div className="relative max-w-4xl max-h-[90vh] w-full bg-slate-800 rounded-xl overflow-hidden flex flex-col shadow-2xl" onClick={e => e.stopPropagation()}>
              <div className="flex justify-between items-center p-4 border-b border-slate-700 bg-slate-900">
                 <h3 className="font-bold text-slate-200">Payment Proof Preview</h3>
                 <button onClick={() => setShowProofPreview(false)} className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-white transition-colors">
                    <X className="w-5 h-5" />
                 </button>
              </div>
              <div className="flex-1 overflow-auto bg-black flex items-center justify-center p-4">
                 {latestPayment.proofUrl.startsWith('data:image') ? (
                    <img src={latestPayment.proofUrl} className="max-w-full max-h-full object-contain" alt="Proof" />
                 ) : (
                    <iframe src={latestPayment.proofUrl} className="w-full h-[600px] border-0 rounded bg-white" title="PDF Proof"></iframe>
                 )}
              </div>
              <div className="p-4 bg-slate-900 border-t border-slate-700 flex justify-end gap-3">
                 <Button variant="secondary" onClick={() => setShowProofPreview(false)} className="bg-slate-800 text-white border-slate-700 hover:bg-slate-700">
                    Close Preview
                 </Button>
                 <a 
                   href={latestPayment.proofUrl} 
                   download={`payment_proof_${latestPayment.id}`}
                   className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium text-sm"
                 >
                    <Download className="w-4 h-4" /> Download Original
                 </a>
              </div>
           </div>
        </div>
      )}

      {/* Message Compose Modal (Keep existing) */}
      {showMsgModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4" onClick={() => setShowMsgModal(false)}>
           <div className="bg-slate-800 w-full max-w-lg rounded-xl shadow-2xl border border-slate-700 flex flex-col" onClick={e => e.stopPropagation()}>
              <div className="p-4 border-b border-slate-700 flex justify-between items-center">
                 <h3 className="font-bold text-slate-100 flex items-center gap-2">
                   <Send className="w-4 h-4 text-indigo-400" /> New Broadcast
                 </h3>
                 <button onClick={() => setShowMsgModal(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
              </div>
              <div className="p-6 space-y-4">
                 <div className="grid grid-cols-2 gap-4">
                   <div>
                     <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Target Audience</label>
                     <select 
                       className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                       value={msgAudience}
                       onChange={(e) => setMsgAudience(e.target.value as TargetAudience)}
                     >
                       <option value="ALL">All Schools</option>
                       <option value="ACTIVE_ONLY">Active Only</option>
                       <option value="INACTIVE_ONLY">Inactive / Suspended</option>
                     </select>
                   </div>
                   <div>
                     <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Message Type</label>
                     <select 
                       className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                       value={msgType}
                       onChange={(e) => setMsgType(e.target.value as MessageType)}
                     >
                       <option value="ANNOUNCEMENT">Announcement</option>
                       <option value="PAYMENT_REMINDER">Payment Reminder</option>
                       <option value="SYSTEM_UPDATE">System Update</option>
                     </select>
                   </div>
                 </div>
                 
                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Subject</label>
                    <input 
                      type="text" 
                      className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                      placeholder="Enter subject..."
                      value={msgTitle}
                      onChange={e => setMsgTitle(e.target.value)}
                    />
                 </div>

                 <div>
                    <label className="text-xs font-bold text-slate-500 uppercase mb-1 block">Message Content</label>
                    <textarea 
                      rows={5}
                      className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                      placeholder="Type your message here..."
                      value={msgContent}
                      onChange={e => setMsgContent(e.target.value)}
                    />
                 </div>
              </div>
              <div className="p-4 border-t border-slate-700 flex justify-end gap-3 bg-slate-900/50 rounded-b-xl">
                 <Button variant="secondary" onClick={() => setShowMsgModal(false)} className="bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700">Cancel</Button>
                 <Button onClick={handleSendMessage} className="bg-indigo-600 hover:bg-indigo-700 border-none">
                    <Send className="w-4 h-4 mr-2" /> Send Broadcast
                 </Button>
              </div>
           </div>
        </div>
      )}

      {/* Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
           <div className="flex items-center gap-8">
             <div className="flex items-center gap-3">
               <div className="bg-indigo-600 p-2 rounded-lg">
                 <ShieldCheck className="w-5 h-5 text-white" />
               </div>
               <span className="font-bold text-lg tracking-tight">Admin<span className="text-indigo-400">Console</span></span>
             </div>
             
             {/* Navigation Tabs */}
             <div className="hidden md:flex gap-1 bg-slate-800 p-1 rounded-lg border border-slate-700">
                <button 
                  onClick={() => setActiveTab('MANAGEMENT')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'MANAGEMENT' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <Building2 className="w-4 h-4" /> Management
                </button>
                <button 
                  onClick={() => setActiveTab('ANALYTICS')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'ANALYTICS' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <BarChart3 className="w-4 h-4" /> Analytics
                </button>
                <button 
                  onClick={() => setActiveTab('AUDIT')}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all flex items-center gap-2 ${activeTab === 'AUDIT' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <ScrollText className="w-4 h-4" /> Audit Logs
                </button>
             </div>
           </div>

           <div className="flex items-center gap-4">
             <Button 
               onClick={() => setShowMsgModal(true)}
               className="h-9 px-4 text-xs bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 hover:bg-indigo-600 hover:text-white"
             >
               <Send className="w-3 h-3 mr-2" /> Broadcast
             </Button>
             <div className="text-sm text-slate-400 hidden md:block">super@admin.com</div>
             <Button variant="secondary" onClick={logout} className="h-9 px-4 text-xs bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700 hover:text-white">
               Sign Out
             </Button>
           </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 space-y-8">
        
        {/* VIEW: MANAGEMENT */}
        {activeTab === 'MANAGEMENT' && (
          <>
            {/* Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 animate-in slide-in-from-bottom-2">
               <StatCard 
                 label="Registered Schools" 
                 value={school ? 1 : 0} 
                 icon={<Building2 className="w-5 h-5 text-blue-400" />} 
               />
               <StatCard 
                 label="Total Students" 
                 value={students.length} 
                 icon={<Users className="w-5 h-5 text-emerald-400" />} 
               />
               <StatCard 
                 label="Pending Reviews" 
                 value={hasPendingPayment ? 1 : 0} 
                 icon={<AlertTriangle className="w-5 h-5 text-yellow-400" />} 
                 highlight={!!hasPendingPayment}
               />
               <StatCard 
                 label="Total Revenue" 
                 value={`$${analyticsData.totalRevenue.toFixed(2)}`} 
                 icon={<DollarSign className="w-5 h-5 text-purple-400" />} 
               />
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 justify-between items-center animate-in slide-in-from-bottom-3">
               <div className="relative w-full md:w-96">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input 
                    type="text" 
                    placeholder="Search schools..." 
                    className="w-full bg-slate-800 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none text-slate-200 placeholder-slate-500"
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                  />
               </div>
               <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
                  {['ALL', 'PENDING', 'ACTIVE', 'SUSPENDED'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setStatusFilter(f as any)}
                      className={`px-4 py-1.5 rounded-md text-xs font-medium transition-all ${statusFilter === f ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'}`}
                    >
                      {f === 'PENDING' ? 'Pending' : f.charAt(0) + f.slice(1).toLowerCase()}
                    </button>
                  ))}
               </div>
            </div>

            {/* Schools Table */}
            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-xl animate-in slide-in-from-bottom-4">
               <div className="overflow-x-auto">
                 <table className="w-full text-left text-sm text-slate-400">
                   <thead className="bg-slate-900/50 text-slate-500 uppercase font-semibold text-xs border-b border-slate-700">
                     <tr>
                       <th className="px-6 py-4">School Name</th>
                       <th className="px-6 py-4">Plan</th>
                       <th className="px-6 py-4">Students</th>
                       <th className="px-6 py-4">Status</th>
                       <th className="px-6 py-4">Latest Payment</th>
                       <th className="px-6 py-4 text-right">Actions</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-700">
                     {filteredSchools.length > 0 ? (
                       filteredSchools.map((s) => (
                         <React.Fragment key={s.id}>
                           <tr className="hover:bg-slate-700/30 transition-colors group">
                             <td className="px-6 py-4">
                               <div className="flex items-center gap-3">
                                 <div className="w-10 h-10 rounded-lg bg-slate-700 flex items-center justify-center overflow-hidden border border-slate-600">
                                    {s.logoUrl ? <img src={s.logoUrl} className="w-full h-full object-cover" /> : <Building2 className="w-5 h-5 text-slate-500" />}
                                 </div>
                                 <div>
                                   <div className="font-bold text-slate-200">{s.name}</div>
                                   <div className="text-xs text-slate-500">{s.address}</div>
                                 </div>
                               </div>
                             </td>
                             <td className="px-6 py-4">
                               <div className="font-medium text-slate-300">{s.plan}</div>
                             </td>
                             <td className="px-6 py-4 font-mono">
                               {students.length}
                             </td>
                             <td className="px-6 py-4">
                               <StatusBadge status={s.subscriptionStatus} />
                             </td>
                             <td className="px-6 py-4">
                               {latestPayment ? (
                                 <div className="text-xs">
                                   <div className="text-slate-300 font-medium">${latestPayment.totalAmount.toFixed(2)}</div>
                                   <div className="text-slate-500">{new Date(latestPayment.date).toLocaleDateString()}</div>
                                 </div>
                               ) : (
                                 <span className="text-slate-600 italic">No payments</span>
                               )}
                             </td>
                             <td className="px-6 py-4 text-right">
                                <button 
                                  onClick={() => setSelectedSchool(!selectedSchool)}
                                  className="p-2 hover:bg-slate-700 rounded-lg text-slate-400 hover:text-indigo-400 transition-colors"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                             </td>
                           </tr>
                           
                           {/* Expandable Detail Panel */}
                           {selectedSchool && (
                             <tr className="bg-slate-800/50">
                               <td colSpan={6} className="px-6 py-6 border-b border-slate-700">
                                 <div className="bg-slate-900 rounded-xl border border-slate-700 p-6 grid grid-cols-1 lg:grid-cols-2 gap-8 animate-in slide-in-from-top-2">
                                    
                                    <div className="space-y-6">
                                      <h4 className="text-sm font-bold text-slate-300 uppercase flex items-center gap-2">
                                        <ShieldCheck className="w-4 h-4 text-indigo-500" /> Subscription Control
                                      </h4>
                                      
                                      {hasPendingPayment ? (
                                        <div className="bg-slate-800 border border-indigo-500/30 rounded-lg p-4 relative overflow-hidden">
                                           <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/10 rounded-bl-full -mr-8 -mt-8"></div>
                                           <div className="relative">
                                             <div className="flex items-start justify-between mb-4">
                                               <div>
                                                 <div className="text-indigo-400 font-bold text-sm mb-1">Payment Review Required</div>
                                                 <div className="text-xs text-slate-400">Method: {latestPayment!.method}</div>
                                               </div>
                                               <div className="text-right">
                                                  <div className="text-xl font-bold text-white">${latestPayment!.totalAmount.toFixed(2)}</div>
                                                  <div className="text-[10px] text-slate-500 uppercase">{latestPayment!.plan} Plan</div>
                                               </div>
                                             </div>

                                             <div 
                                               onClick={() => setShowProofPreview(true)}
                                               className="flex items-center gap-3 p-3 bg-slate-900 rounded border border-slate-700 hover:border-indigo-500/50 transition-colors mb-4 group cursor-pointer"
                                             >
                                                <div className="p-2 bg-slate-800 rounded group-hover:bg-indigo-500/20 text-indigo-400 transition-colors">
                                                  <FileText className="w-5 h-5" />
                                                </div>
                                                <div className="flex-1">
                                                  <div className="text-sm font-medium text-slate-200">Payment Proof</div>
                                                  <div className="text-xs text-slate-500">Click to view or download</div>
                                                </div>
                                                <Maximize2 className="w-4 h-4 text-slate-600 group-hover:text-indigo-400" />
                                             </div>

                                             <div className="space-y-3">
                                                <textarea 
                                                  placeholder="Reason for rejection (required if rejecting)..."
                                                  className="w-full bg-slate-900 border border-slate-700 rounded p-2 text-xs text-slate-200 focus:border-indigo-500 outline-none"
                                                  rows={2}
                                                  value={adminNote}
                                                  onChange={(e) => setAdminNote(e.target.value)}
                                                />
                                                <div className="flex gap-3">
                                                    <Button 
                                                      onClick={() => handleAction('REJECT')}
                                                      className="flex-1 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 border-rose-500/20"
                                                    >
                                                      <XCircle className="w-4 h-4 mr-2" /> Reject
                                                    </Button>
                                                    <Button 
                                                      onClick={() => handleAction('APPROVE')}
                                                      className="flex-1 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border-emerald-500/20"
                                                    >
                                                      <CheckCircle className="w-4 h-4 mr-2" /> Approve
                                                    </Button>
                                                </div>
                                             </div>
                                           </div>
                                        </div>
                                      ) : (
                                        <div className="bg-slate-800 rounded-lg p-4 border border-slate-700">
                                          <div className="text-sm text-slate-400 mb-4">
                                            Current Status: <span className="font-bold text-white">{s.subscriptionStatus}</span>
                                          </div>
                                          
                                          {/* Audit Log Mockup */}
                                          {latestPayment && latestPayment.reviewedBy && (
                                             <div className="mb-4 p-3 bg-slate-900/50 rounded border border-slate-700/50 text-xs">
                                                <div className="text-slate-500 font-semibold mb-1 uppercase">Latest Action</div>
                                                <div className="text-slate-300">
                                                   <span className={latestPayment.status === 'APPROVED' ? 'text-green-400' : 'text-red-400'}>{latestPayment.status}</span> by {latestPayment.reviewedBy}
                                                </div>
                                                <div className="text-slate-600 mt-1">{new Date(latestPayment.reviewedAt!).toLocaleString()}</div>
                                                {latestPayment.rejectionReason && (
                                                   <div className="mt-2 text-red-400/80 italic border-l-2 border-red-500/20 pl-2">
                                                     "{latestPayment.rejectionReason}"
                                                   </div>
                                                )}
                                             </div>
                                          )}

                                          <div className="flex gap-3">
                                             {s.subscriptionStatus === 'ACTIVE' && (
                                                <Button 
                                                  onClick={() => approveSubscription('SUSPENDED', 'Manual suspension by admin')}
                                                  className="w-full bg-slate-700 text-slate-300 hover:bg-rose-900/20 hover:text-rose-400 hover:border-rose-900/50"
                                                >
                                                  <AlertTriangle className="w-4 h-4 mr-2" /> Deactivate Account
                                                </Button>
                                             )}
                                             {s.subscriptionStatus === 'SUSPENDED' && (
                                                <Button 
                                                  onClick={() => approveSubscription('ACTIVE')}
                                                  className="w-full bg-slate-700 text-slate-300 hover:bg-emerald-900/20 hover:text-emerald-400 hover:border-emerald-900/50"
                                                >
                                                  <CheckCircle className="w-4 h-4 mr-2" /> Reactivate Account
                                                </Button>
                                             )}
                                             {s.subscriptionStatus === 'PENDING_APPROVAL' && (
                                                <div className="text-xs text-yellow-500">
                                                  Review pending payment to change status.
                                                </div>
                                             )}
                                          </div>
                                        </div>
                                      )}
                                    </div>

                                    <div className="space-y-6">
                                      <h4 className="text-sm font-bold text-slate-300 uppercase flex items-center gap-2">
                                        <Building2 className="w-4 h-4 text-blue-500" /> School Details
                                      </h4>
                                      <div className="bg-slate-800 rounded-lg border border-slate-700 p-4 space-y-3">
                                         <DetailRow label="School ID" value={s.id} />
                                         <DetailRow label="Phone" value={s.phoneNumber} />
                                         <DetailRow label="Email" value="admin@school.edu" />
                                         <DetailRow label="Type" value={s.type} />
                                         <div className="pt-3 border-t border-slate-700 mt-3">
                                            <div className="text-xs text-slate-500 mb-1">Motto</div>
                                            <div className="text-sm text-slate-300 italic">"{s.motto}"</div>
                                         </div>
                                      </div>
                                    </div>

                                 </div>
                               </td>
                             </tr>
                           )}
                         </React.Fragment>
                       ))
                     ) : (
                       <tr>
                         <td colSpan={6} className="px-6 py-12 text-center text-slate-500 italic">
                           No schools found matching your criteria.
                         </td>
                       </tr>
                     )}
                   </tbody>
                 </table>
               </div>
            </div>
          </>
        )}

        {/* VIEW: ANALYTICS */}
        {activeTab === 'ANALYTICS' && (
          <div className="space-y-6 animate-in slide-in-from-right-2">
            
            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
               <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                     <div className="p-2 rounded-lg bg-indigo-900/30 text-indigo-400">
                        <DollarSign className="w-5 h-5" />
                     </div>
                     <span className="text-sm font-bold text-slate-400 uppercase">Total Revenue</span>
                  </div>
                  <div className="text-3xl font-bold text-white">${analyticsData.totalRevenue.toFixed(2)}</div>
                  <div className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
                     <TrendingUp className="w-3 h-3" /> +12% from last month
                  </div>
               </div>
               
               <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                     <div className="p-2 rounded-lg bg-blue-900/30 text-blue-400">
                        <Building2 className="w-5 h-5" />
                     </div>
                     <span className="text-sm font-bold text-slate-400 uppercase">Total Schools</span>
                  </div>
                  <div className="text-3xl font-bold text-white">{schoolsList.length}</div>
               </div>

               <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                     <div className="p-2 rounded-lg bg-emerald-900/30 text-emerald-400">
                        <CheckCircle className="w-5 h-5" />
                     </div>
                     <span className="text-sm font-bold text-slate-400 uppercase">Active Subscriptions</span>
                  </div>
                  <div className="text-3xl font-bold text-white">
                     {analyticsData.statusDistribution['ACTIVE'] || 0}
                  </div>
               </div>

               <div className="bg-slate-800 p-5 rounded-xl border border-slate-700">
                  <div className="flex items-center gap-3 mb-2">
                     <div className="p-2 rounded-lg bg-orange-900/30 text-orange-400">
                        <AlertTriangle className="w-5 h-5" />
                     </div>
                     <span className="text-sm font-bold text-slate-400 uppercase">Pending / Unpaid</span>
                  </div>
                  <div className="text-3xl font-bold text-white">
                     {(analyticsData.statusDistribution['PENDING_APPROVAL'] || 0) + (analyticsData.statusDistribution['SUSPENDED'] || 0)}
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
               
               {/* Revenue By Plan (Bar Chart Visualization) */}
               <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
                  <h3 className="text-sm font-bold text-slate-300 uppercase mb-6 flex items-center gap-2">
                     <PieChart className="w-4 h-4 text-purple-400" /> Revenue Distribution
                  </h3>
                  <div className="space-y-4">
                     {Object.entries(analyticsData.revenueByPlan).map(([plan, amount], idx) => {
                        const percent = analyticsData.totalRevenue > 0 ? (amount / analyticsData.totalRevenue) * 100 : 0;
                        const colors = ['bg-blue-500', 'bg-indigo-500', 'bg-purple-500'];
                        return (
                           <div key={plan}>
                              <div className="flex justify-between text-sm mb-1">
                                 <span className="text-slate-300">{plan}</span>
                                 <span className="text-slate-400">${amount.toFixed(2)} ({percent.toFixed(0)}%)</span>
                              </div>
                              <div className="h-2 w-full bg-slate-700 rounded-full overflow-hidden">
                                 <div className={`h-full ${colors[idx % colors.length]}`} style={{ width: `${percent}%` }}></div>
                              </div>
                           </div>
                        );
                     })}
                     {Object.keys(analyticsData.revenueByPlan).length === 0 && (
                        <div className="text-center text-slate-500 py-10 italic">No revenue data available.</div>
                     )}
                  </div>
               </div>

               {/* Growth Chart (Simple CSS Bar Chart) */}
               <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
                   <h3 className="text-sm font-bold text-slate-300 uppercase mb-6 flex items-center gap-2">
                     <TrendingUp className="w-4 h-4 text-emerald-400" /> Monthly Revenue Trend
                  </h3>
                  <div className="flex items-end justify-between h-40 gap-2">
                     {analyticsData.monthlyGrowth.map((m, i) => {
                        const maxVal = Math.max(...analyticsData.monthlyGrowth.map(d => d.amount), 100); // Avoid div by zero
                        const heightPct = (m.amount / maxVal) * 100;
                        return (
                           <div key={i} className="flex flex-col items-center flex-1 group">
                              <div className="w-full bg-slate-700/50 rounded-t-sm relative hover:bg-slate-700 transition-colors" style={{ height: '100%' }}>
                                 <div 
                                    className="absolute bottom-0 w-full bg-emerald-500/80 hover:bg-emerald-500 transition-all rounded-t-sm"
                                    style={{ height: `${heightPct}%` }}
                                 ></div>
                                 {/* Tooltip */}
                                 <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-slate-600">
                                    ${m.amount.toFixed(2)}
                                 </div>
                              </div>
                              <div className="text-[10px] text-slate-500 mt-2 font-mono">{m.label.split('/')[0]}</div>
                           </div>
                        )
                     })}
                  </div>
               </div>

            </div>
          </div>
        )}

        {/* VIEW: AUDIT LOGS */}
        {activeTab === 'AUDIT' && (
          <div className="space-y-6 animate-in slide-in-from-right-2">
            <div className="flex justify-between items-center bg-slate-800 p-4 rounded-xl border border-slate-700">
               <h3 className="font-bold text-slate-200 flex items-center gap-2">
                 <ScrollText className="w-5 h-5 text-indigo-400" /> System Audit Trail
               </h3>
               <div className="relative w-72">
                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                 <input 
                    type="text" 
                    placeholder="Search logs..." 
                    value={auditSearch}
                    onChange={e => setAuditSearch(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-600 rounded-lg pl-10 pr-4 py-2 text-sm text-slate-200 outline-none focus:border-indigo-500"
                 />
               </div>
            </div>

            <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden shadow-xl">
               <div className="overflow-x-auto">
                 <table className="w-full text-left text-sm text-slate-400">
                   <thead className="bg-slate-900/50 text-slate-500 uppercase font-semibold text-xs border-b border-slate-700">
                     <tr>
                       <th className="px-6 py-4">Timestamp</th>
                       <th className="px-6 py-4">Admin ID</th>
                       <th className="px-6 py-4">Action</th>
                       <th className="px-6 py-4">Target</th>
                       <th className="px-6 py-4 w-1/3">Details</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-slate-700">
                     {filteredAuditLogs.length > 0 ? (
                       filteredAuditLogs.map((log) => (
                         <tr key={log.id} className="hover:bg-slate-700/30 transition-colors">
                           <td className="px-6 py-4 font-mono text-xs text-slate-500">
                             {new Date(log.timestamp).toLocaleString()}
                           </td>
                           <td className="px-6 py-4 text-slate-300 font-mono text-xs">
                             {log.adminId}
                           </td>
                           <td className="px-6 py-4">
                              <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase border ${
                                log.action === 'PAYMENT_APPROVAL' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                                log.action === 'ACCOUNT_DEACTIVATION' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                log.action === 'MASS_MESSAGE' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                                'bg-slate-700 text-slate-400'
                              }`}>
                                {log.action.replace('_', ' ')}
                              </span>
                           </td>
                           <td className="px-6 py-4 text-slate-300 font-mono text-xs">
                             {log.targetId || '-'}
                           </td>
                           <td className="px-6 py-4 text-slate-400 italic">
                             {log.details}
                           </td>
                         </tr>
                       ))
                     ) : (
                       <tr>
                         <td colSpan={5} className="px-6 py-12 text-center text-slate-500 italic">
                           No audit logs found.
                         </td>
                       </tr>
                     )}
                   </tbody>
                 </table>
               </div>
            </div>
            <div className="text-center text-xs text-slate-600">
              Logs are retained for the last 500 actions. Older logs are automatically archived (purged in demo).
            </div>
          </div>
        )}

      </main>
    </div>
  );
};

const StatCard: React.FC<{ label: string; value: string | number; icon: any; highlight?: boolean }> = ({ label, value, icon, highlight }) => (
  <div className={`p-5 rounded-xl border ${highlight ? 'bg-indigo-900/20 border-indigo-500/50' : 'bg-slate-800 border-slate-700'} transition-all`}>
     <div className="flex justify-between items-start mb-2">
       <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">{label}</div>
       {icon}
     </div>
     <div className={`text-3xl font-bold ${highlight ? 'text-indigo-400' : 'text-slate-100'}`}>{value}</div>
  </div>
);

const StatusBadge: React.FC<{ status: string }> = ({ status }) => {
  const styles: Record<string, string> = {
    ACTIVE: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    PENDING_APPROVAL: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
    SUSPENDED: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    TRIAL: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
  };
  return (
    <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase border ${styles[status] || 'bg-slate-700 text-slate-400'}`}>
      {status === 'PENDING_APPROVAL' ? 'Pending' : status}
    </span>
  );
};

const DetailRow: React.FC<{ label: string; value: string }> = ({ label, value }) => (
  <div className="flex justify-between text-sm">
    <span className="text-slate-500">{label}</span>
    <span className="text-slate-200 font-medium">{value}</span>
  </div>
);
