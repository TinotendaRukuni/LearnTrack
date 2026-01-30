
import React from 'react';
import { useSchool } from './SchoolContext';
import { GraduationCap, LogOut, LayoutDashboard, Users, UserCircle, Settings as SettingsIcon, AlertCircle, Clock } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab?: 'dashboard' | 'students' | 'portal' | 'settings';
  onTabChange?: (tab: 'dashboard' | 'students' | 'portal' | 'settings') => void;
  isPublic?: boolean;
}

export const Layout: React.FC<LayoutProps> = ({ children, activeTab, onTabChange, isPublic }) => {
  const { school, logout } = useSchool();
  const themeColor = school?.primaryColor || '#2563EB';
  const bgColor = school?.backgroundColor || '#f8fafc';
  const isDarkTheme = school?.theme === 'DARK';

  // Calculate Expiry Warning
  const daysRemaining = school?.subscriptionExpiresAt 
    ? Math.ceil((school.subscriptionExpiresAt - Date.now()) / (1000 * 60 * 60 * 24))
    : null;
  
  const showWarning = daysRemaining !== null && daysRemaining <= 7 && daysRemaining > 0;

  if (isPublic) {
    return (
      <div 
        className={`min-h-screen font-sans ${isDarkTheme ? 'text-slate-100' : 'text-slate-900'}`}
        style={{ backgroundColor: bgColor }}
      >
        <header style={{ backgroundColor: themeColor }} className="text-white p-4 shadow-md">
          <div className="max-w-md mx-auto flex items-center gap-3">
             {school?.logoUrl ? (
               <img src={school.logoUrl} alt="Logo" className="w-10 h-10 rounded-full bg-white p-0.5 object-cover" />
             ) : (
               <GraduationCap className="w-8 h-8" />
             )}
             <div>
               <h1 className="font-bold text-lg leading-tight">{school ? school.name : 'Parent Portal'}</h1>
               {school?.motto && <p className="text-xs opacity-90 italic">{school.motto}</p>}
             </div>
          </div>
        </header>
        <main className="max-w-md mx-auto p-4">
          {children}
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row" style={{ backgroundColor: bgColor }}>
      {/* Sidebar / Mobile Header */}
      <aside className="bg-white border-b md:border-b-0 md:border-r border-slate-200 md:w-64 md:h-screen sticky top-0 z-20 flex-shrink-0 flex flex-col">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {school?.logoUrl ? (
               <img src={school.logoUrl} alt="Logo" className="w-10 h-10 rounded-lg bg-slate-50 object-cover border border-slate-200" />
             ) : (
              <div style={{ backgroundColor: themeColor }} className="p-2 rounded-lg text-white">
                <GraduationCap className="w-6 h-6" />
              </div>
            )}
            <div className="overflow-hidden">
              <div className="font-bold text-slate-800 truncate text-sm leading-tight">
                {school?.name || 'LearnTrack'}
              </div>
              <div className="text-[10px] text-slate-500 truncate">Admin Portal</div>
            </div>
          </div>
        </div>

        <nav className="p-2 space-y-1 overflow-x-auto flex md:flex-col md:overflow-visible scrollbar-hide flex-1">
          <NavBtn 
            active={activeTab === 'dashboard'} 
            onClick={() => onTabChange?.('dashboard')} 
            icon={<LayoutDashboard className="w-4 h-4" />}
            color={themeColor}
          >
            Dashboard
          </NavBtn>
          <NavBtn 
            active={activeTab === 'students'} 
            onClick={() => onTabChange?.('students')} 
            icon={<Users className="w-4 h-4" />}
            color={themeColor}
          >
            Students & Upload
          </NavBtn>
          <NavBtn 
            active={activeTab === 'portal'} 
            onClick={() => onTabChange?.('portal')} 
            icon={<UserCircle className="w-4 h-4" />}
            color={themeColor}
          >
            Parent View
          </NavBtn>
          <div className="md:mt-auto pt-2 md:pt-4 border-t border-slate-100 md:border-t-0">
             <NavBtn 
              active={activeTab === 'settings'} 
              onClick={() => onTabChange?.('settings')} 
              icon={<SettingsIcon className="w-4 h-4" />}
              color={themeColor}
            >
              Settings
            </NavBtn>
          </div>
        </nav>

        <div className="p-4 border-t border-slate-100">
           <button 
             onClick={logout} 
             className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-red-600 transition-colors w-full p-2 rounded-md hover:bg-red-50"
           >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto h-[calc(100vh-60px)] md:h-screen relative">
        {/* Subscription Warning Banner */}
        {showWarning && (
          <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30">
             <div className="flex items-center gap-3 text-yellow-800 text-sm font-medium">
                <Clock className="w-4 h-4" />
                Subscription expires in {daysRemaining} days. Renew now to avoid interruption.
             </div>
             <button className="text-xs bg-yellow-100 hover:bg-yellow-200 text-yellow-900 px-3 py-1 rounded-md font-bold transition-colors">
               Renew
             </button>
          </div>
        )}

        <div className="max-w-5xl mx-auto p-4 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
};

const NavBtn: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode; icon: any; color: string }> = ({ active, onClick, children, icon, color }) => (
  <button
    onClick={onClick}
    style={{ 
      backgroundColor: active ? `${color}15` : 'transparent', 
      color: active ? color : '#64748b',
      borderRight: active ? `3px solid ${color}` : '3px solid transparent'
    }}
    className="flex items-center gap-3 px-3 py-2.5 rounded-r-none rounded-l-md text-sm font-medium transition-all w-full whitespace-nowrap md:whitespace-normal"
  >
    {icon}
    {children}
  </button>
);
