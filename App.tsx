
import React, { useState, useEffect } from 'react';
import { SchoolProvider, useSchool } from './components/SchoolContext';
import { Layout } from './components/Layout';
import { Onboarding } from './components/screens/Onboarding';
import { Dashboard } from './components/screens/Dashboard';
import { DataIngestion } from './components/screens/DataIngestion';
import { ParentPortal } from './components/screens/ParentPortal';
import { Login } from './components/screens/Login';
import { SubscriptionGate } from './components/screens/SubscriptionGate';
import { Settings } from './components/screens/Settings';
import { SuperAdminDashboard } from './components/screens/SuperAdminDashboard';
import { LandingPage } from './components/landing/LandingPage';

type ViewState = 'dashboard' | 'students' | 'portal' | 'settings';

const MainApp: React.FC = () => {
  const { school, isAuthenticated, isSuperAdmin } = useSchool();
  const [view, setView] = useState<ViewState>('dashboard');
  const [authView, setAuthView] = useState<'LANDING' | 'LOGIN' | 'REGISTER'>('LANDING');

  // --- Check for Portal Link on Load (Lazy Init to prevent flash) ---
  const [showParentPortal, setShowParentPortal] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    const portalId = params.get('portal');
    const accessCode = params.get('access');

    // In this local-only version, we can only open the portal if the LOCAL school matches.
    if (portalId && accessCode) {
        const storedSchool = localStorage.getItem('lt_school');
        if (storedSchool) {
            try {
              const parsed = JSON.parse(storedSchool);
              // Strict check against stored ID and Access Code
              return parsed.id === portalId && parsed.portalAccessCode === accessCode;
            } catch { return false; }
        }
    }
    return false;
  });

  // PRIORITY 1: Explicit Parent Portal Request (e.g. from Shared Link)
  // This must come before Auth checks so Admins can test the link without being redirected to Dashboard.
  if (showParentPortal) {
    return (
      <Layout isPublic>
        <div className="mb-4">
          <button 
            onClick={() => {
               setShowParentPortal(false);
               // Clear URL params if going back
               window.history.replaceState(null, '', window.location.pathname);
            }}
            className="text-sm text-slate-500 hover:text-slate-800 underline flex items-center gap-1"
          >
            ← Exit Parent Portal Mode
          </button>
        </div>
        <ParentPortal />
      </Layout>
    );
  }

  // PRIORITY 2: Super Admin Bypass
  if (isAuthenticated && isSuperAdmin) {
    return <SuperAdminDashboard />;
  }

  // PRIORITY 3: If no school is registered or not authenticated
  if (!school || !isAuthenticated) {
    // Auth Flow Logic
    if (authView === 'LOGIN') {
      return (
        <Login 
          onGoToParent={() => setShowParentPortal(true)} 
          onBack={() => setAuthView('LANDING')}
        />
      );
    }

    if (authView === 'REGISTER') {
      if (school) {
         // If school exists in local storage, force login instead
         setAuthView('LOGIN');
      }
      return <Onboarding />;
    }

    // Default: Landing Page
    return (
      <LandingPage 
        onGetStarted={() => setAuthView('REGISTER')} 
        onLogin={() => setAuthView('LOGIN')} 
      />
    );
  }

  // PRIORITY 4: Subscription Check (Authenticated)
  if (school.subscriptionStatus !== 'ACTIVE' && school.subscriptionStatus !== 'TRIAL') {
     return <SubscriptionGate />;
  }
  
  if (school.subscriptionStatus === 'TRIAL') {
      return <SubscriptionGate />;
  }

  // PRIORITY 5: Authenticated & Active -> Dashboard
  const renderView = () => {
    switch (view) {
      case 'dashboard': return <Dashboard />;
      case 'students': return <DataIngestion />;
      case 'portal': return <ParentPortal />; // Admin internal view of portal
      case 'settings': return <Settings />;
      default: return <Dashboard />;
    }
  };

  return (
    <Layout 
      activeTab={view} 
      onTabChange={setView}
    >
      {renderView()}
    </Layout>
  );
};

const App: React.FC = () => {
  return (
    <SchoolProvider>
      <MainApp />
    </SchoolProvider>
  );
};

export default App;
