
import React from 'react';
import { useSchool } from '../SchoolContext';
import { Users, TrendingUp, AlertTriangle, Building2, MapPin, Phone, Mail, Award, CreditCard, Bell, X, Info, AlertCircle, RefreshCw, BarChart2, Lock } from 'lucide-react';
import { MessageType } from '../../types';
import { canAccess } from '../../utils/permissions';

export const Dashboard: React.FC = () => {
  const { students, school, admin, markMessageAsRead } = useSchool();

  const totalStudents = students.length;
  // Total Uploaded Fees = Sum of balances of all students
  const totalUploadedFees = students.reduce((acc, s) => acc + (s.balance || 0), 0);
  const studentsWithDebt = students.filter(s => s.balance > 0).length;

  const unreadMessages = school?.notifications?.filter(n => !n.isRead) || [];
  
  // Analytics calc
  const expectedFees = school?.expectedTotalFees || 0;
  const percentageCovered = expectedFees > 0 ? Math.min((totalUploadedFees / expectedFees) * 100, 100) : 0;

  // Permissions Check
  const plan = school?.plan || 'FREE';
  const showAnalytics = canAccess(plan, 'ANALYTICS_BASIC');

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-slate-800">Overview</h2>
        <span className="text-xs font-mono text-slate-400">ID: {school?.id}</span>
      </div>

      {/* Notifications Panel */}
      {school?.notifications && school.notifications.length > 0 && unreadMessages.length > 0 && (
        <div className="space-y-3">
           {unreadMessages.map(msg => (
             <div key={msg.id} className={`p-4 rounded-xl border shadow-sm flex items-start gap-4 animate-in slide-in-from-top-2 ${
               msg.type === 'PAYMENT_REMINDER' ? 'bg-red-50 border-red-100 text-red-900' :
               msg.type === 'SYSTEM_UPDATE' ? 'bg-green-50 border-green-100 text-green-900' :
               'bg-blue-50 border-blue-100 text-blue-900'
             }`}>
                <div className="shrink-0 mt-0.5">
                   {msg.type === 'PAYMENT_REMINDER' && <AlertTriangle className="w-5 h-5" />}
                   {msg.type === 'SYSTEM_UPDATE' && <RefreshCw className="w-5 h-5" />}
                   {msg.type === 'ANNOUNCEMENT' && <Info className="w-5 h-5" />}
                </div>
                <div className="flex-1">
                   <h4 className="font-bold text-sm mb-1">{msg.title}</h4>
                   <p className="text-sm opacity-90 leading-relaxed">{msg.content}</p>
                   <div className="text-xs opacity-60 mt-2">{new Date(msg.createdAt).toLocaleString()}</div>
                </div>
                <button 
                  onClick={() => markMessageAsRead(msg.id)}
                  className="p-1.5 hover:bg-white/50 rounded-lg transition-colors"
                  title="Mark as read"
                >
                  <X className="w-4 h-4" />
                </button>
             </div>
           ))}
        </div>
      )}

      {/* Financial Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         {/* Financial Progress Card */}
         <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm col-span-1 lg:col-span-2 relative overflow-hidden">
            {showAnalytics ? (
              <>
                <h3 className="font-bold text-slate-800 flex items-center gap-2 mb-6">
                   <BarChart2 className="w-5 h-5 text-emerald-600" />
                   Fee Collection vs Expectation
                </h3>
                <div className="flex items-end gap-2 mb-2">
                   <div className="text-4xl font-bold text-slate-900">
                      {school?.currency} {totalUploadedFees.toLocaleString()}
                   </div>
                   <div className="text-sm text-slate-500 mb-1 font-medium">
                      / {school?.currency} {expectedFees.toLocaleString()} Expected
                   </div>
                </div>
                
                {/* Progress Bar */}
                <div className="h-4 w-full bg-slate-100 rounded-full overflow-hidden mb-2">
                   <div 
                     className={`h-full transition-all duration-1000 ease-out ${percentageCovered > 100 ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                     style={{ width: `${Math.min(percentageCovered, 100)}%` }}
                   ></div>
                </div>
                
                <div className="flex justify-between text-xs text-slate-500">
                   <span>Currently Tracking (Uploaded Balances)</span>
                   <span className={percentageCovered >= 100 ? 'text-green-600 font-bold' : ''}>
                     {percentageCovered.toFixed(1)}% of Target
                   </span>
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 bg-slate-50">
                 <div className="p-3 bg-slate-200 rounded-full mb-3 text-slate-500">
                   <Lock className="w-6 h-6" />
                 </div>
                 <h3 className="text-lg font-bold text-slate-800">Advanced Analytics Locked</h3>
                 <p className="text-slate-500 text-sm max-w-xs mt-2">Upgrade to Standard or Premium to view detailed fee projections and visual charts.</p>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-slate-100 grid grid-cols-3 gap-4 text-center">
               <div>
                  <div className="text-xs text-slate-400 uppercase font-semibold">Debtors</div>
                  <div className="text-lg font-bold text-red-600">{studentsWithDebt}</div>
               </div>
               <div>
                  <div className="text-xs text-slate-400 uppercase font-semibold">Avg. Debt</div>
                  <div className="text-lg font-bold text-slate-700">
                    {studentsWithDebt > 0 ? (totalUploadedFees / studentsWithDebt).toFixed(0) : 0}
                  </div>
               </div>
               <div>
                  <div className="text-xs text-slate-400 uppercase font-semibold">Total Students</div>
                  <div className="text-lg font-bold text-blue-600">{totalStudents}</div>
               </div>
            </div>
         </div>

         {/* Quick Stat Cards */}
         <div className="flex flex-col gap-4">
             <StatCard 
                title="Total Outstanding" 
                value={`${school?.currency} ${totalUploadedFees.toLocaleString()}`} 
                icon={<TrendingUp className="w-5 h-5 text-orange-600" />}
                color="bg-orange-50"
             />
             <StatCard 
                title="Active Students" 
                value={totalStudents.toString()} 
                icon={<Users className="w-5 h-5 text-blue-600" />}
                color="bg-blue-50"
             />
             <div className="bg-slate-900 rounded-xl p-6 text-white flex-1 flex flex-col justify-center relative overflow-hidden">
                <div className="relative z-10">
                   <div className="text-slate-400 text-xs font-bold uppercase mb-1">System Status</div>
                   <div className="text-2xl font-bold">{school?.subscriptionStatus}</div>
                   <div className="text-xs text-slate-500 mt-2">
                      Plan: {school?.plan}
                   </div>
                </div>
                <div className="absolute right-0 bottom-0 opacity-10">
                   <Award className="w-24 h-24" />
                </div>
             </div>
         </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* School Profile Card */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="h-24 bg-gradient-to-r from-blue-600 to-indigo-600 relative">
             <div className="absolute -bottom-8 left-6">
                {school?.logoUrl ? (
                  <img src={school.logoUrl} alt="Logo" className="w-20 h-20 rounded-xl border-4 border-white shadow-md object-cover bg-white" />
                ) : (
                  <div className="w-20 h-20 rounded-xl border-4 border-white shadow-md bg-white flex items-center justify-center">
                    <Building2 className="w-8 h-8 text-slate-400" />
                  </div>
                )}
             </div>
          </div>
          <div className="pt-10 px-6 pb-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">{school?.name}</h3>
                <p className="text-sm text-slate-500 italic">{school?.motto}</p>
              </div>
              <span className="px-2 py-1 bg-green-50 text-green-700 text-xs font-bold rounded-full uppercase tracking-wide border border-green-100">
                {school?.plan} Plan
              </span>
            </div>

            <div className="space-y-3 text-sm border-t border-slate-100 pt-4">
              <div className="flex items-center gap-3 text-slate-600">
                <MapPin className="w-4 h-4 shrink-0" />
                <span>{school?.address}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <Phone className="w-4 h-4 shrink-0" />
                <span>{school?.phoneNumber}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-600">
                <Mail className="w-4 h-4 shrink-0" />
                <span>{admin?.email}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Mission & Status */}
        <div className="flex flex-col gap-6">
           <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm flex-1">
             <h4 className="font-semibold text-slate-800 mb-3 flex items-center gap-2">
               <Award className="w-4 h-4 text-purple-600" /> 
               Mission Statement
             </h4>
             <p className="text-slate-600 text-sm leading-relaxed">
               {school?.mission || "No mission statement added."}
             </p>
           </div>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ title: string; value: string; icon: any; color: string }> = ({ title, value, icon, color }) => (
  <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
    <div className="flex items-center gap-3 mb-2">
      <div className={`p-2 rounded-lg ${color}`}>
        {icon}
      </div>
      <span className="text-sm font-medium text-slate-500">{title}</span>
    </div>
    <div className="text-2xl font-bold text-slate-900">{value}</div>
  </div>
);
