
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { SchoolProfile, Student, AdminProfile, RegistrationData, Session, PlanType, PaymentRecord, SubscriptionStatus, MessageType, TargetAudience, SystemMessage, AuditLogEntry, AuditAction } from '../types';
import { hashPassword } from '../utils/security';
import { fileToBase64 } from '../utils/fileUtils';
import { createSession, saveSession, getActiveSession, clearSession, extendSession } from '../utils/session';
import { utils, write } from 'xlsx';
import { supabase } from '../services/supabase';

interface SchoolContextType {
  school: SchoolProfile | null;
  admin: AdminProfile | null;
  students: Student[];
  auditLogs: AuditLogEntry[];
  isAuthenticated: boolean;
  isSuperAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegistrationData) => Promise<void>;
  addStudents: (newStudents: Student[]) => void;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  updateSchool: (updates: Partial<SchoolProfile>) => void;
  getStudentById: (id: string) => Student | undefined;
  checkEmailExists: (email: string) => boolean;
  checkSchoolNameExists: (name: string) => boolean;
  logout: () => void;
  resetSystem: () => void;
  submitPayment: (plan: PlanType, studentCount: number, totalAmount: number, method: string, proofFile: File) => Promise<void>;
  approveSubscription: (status: SubscriptionStatus, reason?: string) => void;
  simulateAdminApproval: () => void;
  broadcastMessage: (type: MessageType, audience: TargetAudience, title: string, content: string) => void;
  markMessageAsRead: (messageId: string) => void;
  
  // New Features
  updateExpectedFees: (amount: number) => void;
  regeneratePortalLink: () => void;
  toggleIdFormat: () => void;
  downloadStudentList: () => void;
  getNextStudentIds: (count: number) => string[];
}

const SchoolContext = createContext<SchoolContextType | undefined>(undefined);

export const SchoolProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // --- Lazy Initialization from Local Storage ---
  // This ensures data is available on the very first render, preventing race conditions.

  const [school, setSchool] = useState<SchoolProfile | null>(() => {
    try {
      const saved = localStorage.getItem('lt_school');
      if (saved) {
        const parsed: SchoolProfile = JSON.parse(saved);
        // Auto-Suspend check inside init to ensure state is correct immediately
        if (parsed.subscriptionStatus === 'ACTIVE' && 
            parsed.subscriptionExpiresAt && 
            Date.now() > parsed.subscriptionExpiresAt) {
            parsed.subscriptionStatus = 'SUSPENDED';
            localStorage.setItem('lt_school', JSON.stringify(parsed)); // Update storage immediately
        }
        return parsed;
      }
      return null;
    } catch { return null; }
  });

  const [admin, setAdmin] = useState<AdminProfile | null>(() => {
    try {
      const saved = localStorage.getItem('lt_admin');
      return saved ? JSON.parse(saved) : null;
    } catch { return null; }
  });

  const [students, setStudents] = useState<Student[]>(() => {
    try {
      const saved = localStorage.getItem('lt_students');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() => {
    try {
      const saved = localStorage.getItem('lt_audit_logs');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);

  // --- Session Validation on Mount ---
  useEffect(() => {
    const currentSession = getActiveSession();
    if (currentSession) {
      // Super Admin Restoration
      if (currentSession.role === 'SUPER_ADMIN') {
        setIsAuthenticated(true);
        setIsSuperAdmin(true);
        return;
      }

      // Regular Admin Restoration
      if (school && admin) {
        if (currentSession.schoolId === school.id && currentSession.adminId === admin.id) {
          setIsAuthenticated(true);
        } else {
          clearSession();
        }
      }
    }
  }, []); // Only run once on mount, as we trust state is now populated via lazy init

  // --- Persistence ---
  useEffect(() => {
    try {
      if (school) localStorage.setItem('lt_school', JSON.stringify(school));
      if (admin) localStorage.setItem('lt_admin', JSON.stringify(admin));
      if (students.length > 0) localStorage.setItem('lt_students', JSON.stringify(students));
      if (auditLogs.length > 0) localStorage.setItem('lt_audit_logs', JSON.stringify(auditLogs));
    } catch (e) {
      console.error("Failed to save data", e);
    }
  }, [school, admin, students, auditLogs]);


  // --- Centralized Logging ---
  const logAction = (action: AuditAction, details: string, targetId?: string) => {
    const newLog: AuditLogEntry = {
      id: 'LOG-' + Date.now() + Math.random().toString(36).substr(2, 5),
      timestamp: Date.now(),
      adminId: isSuperAdmin ? 'SUPER_ADMIN' : admin?.id || 'SYSTEM',
      action,
      targetId,
      details
    };

    setAuditLogs(prev => {
      // Retention Rule: Keep last 500 logs
      const updated = [newLog, ...prev];
      return updated.slice(0, 500); 
    });
  };


  // --- Inactivity & Auto Logout Monitoring ---
  const performLogout = useCallback(() => {
    clearSession();
    setIsAuthenticated(false);
    setIsSuperAdmin(false);
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    const handleActivity = () => extendSession();
    const intervalId = setInterval(() => {
      const session = getActiveSession();
      if (!session) performLogout();
    }, 60000);

    window.addEventListener('click', handleActivity);
    window.addEventListener('keypress', handleActivity);
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('scroll', handleActivity);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('keypress', handleActivity);
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('scroll', handleActivity);
    };
  }, [isAuthenticated, performLogout]);


  // --- Validation Helpers ---
  const checkEmailExists = (email: string): boolean => {
    const storedAdmin = localStorage.getItem('lt_admin');
    if (!storedAdmin) return false;
    try {
      const parsed: AdminProfile = JSON.parse(storedAdmin);
      return parsed.email.toLowerCase() === email.toLowerCase();
    } catch { return false; }
  };

  const checkSchoolNameExists = (name: string): boolean => {
    const storedSchool = localStorage.getItem('lt_school');
    if (!storedSchool) return false;
    try {
      const parsed: SchoolProfile = JSON.parse(storedSchool);
      return parsed.name.toLowerCase() === name.toLowerCase();
    } catch { return false; }
  };


  // --- Auth Actions ---
  const login = async (email: string, password: string) => {
    
    // 1. SUPER ADMIN BACKDOOR CHECK
    if (email === 'super@admin.com' && password === 'password123') {
       const session = createSession('SUPER_ADMIN_ID', 'SYSTEM');
       session.role = 'SUPER_ADMIN';
       saveSession(session);
       setIsAuthenticated(true);
       setIsSuperAdmin(true);
       const savedSchool = localStorage.getItem('lt_school');
       if (savedSchool) {
         try {
           setSchool(JSON.parse(savedSchool));
         } catch {}
       }
       return;
    }

    // 2. REGULAR ADMIN CHECK
    if (!admin || !school) throw new Error("No account found. Please register.");
    
    if (email.toLowerCase() !== admin.email.toLowerCase()) {
      throw new Error("Invalid credentials.");
    }
    const inputHash = await hashPassword(password);
    if (inputHash !== admin.passwordHash) {
      throw new Error("Invalid credentials.");
    }

    if (admin.schoolId !== school.id) {
      throw new Error("Security Violation: Admin does not belong to this school.");
    }

    const session = createSession(admin.id, school.id);
    saveSession(session);
    setIsAuthenticated(true);
    setIsSuperAdmin(false);
  };

  const register = async (data: RegistrationData) => {
    const schoolId = 'SCH-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    const adminId = 'ADM-' + Math.random().toString(36).substr(2, 9).toUpperCase();

    let logoUrl = undefined;
    if (data.logoFile) {
      logoUrl = await fileToBase64(data.logoFile);
      logoUrl = `data:${data.logoFile.type};base64,${logoUrl}`;
    }

    const newSchool: SchoolProfile = {
      id: schoolId,
      name: data.schoolName,
      type: data.schoolType,
      address: data.address,
      phoneNumber: data.phone,
      primaryColor: data.color,
      backgroundColor: '#f8fafc',
      theme: 'LIGHT',
      logoUrl,
      motto: data.motto,
      mission: data.mission,
      vision: data.vision,
      plan: 'FREE',
      currency: 'USD',
      subscriptionStatus: 'TRIAL',
      paymentHistory: [],
      notifications: [],
      expectedTotalFees: 0,
      portalAccessCode: Math.random().toString(36).substr(2, 10).toUpperCase(),
      studentIdFormat: 'MANUAL',
      sequenceCounter: 1
    };

    const passwordHash = await hashPassword(data.password);
    const newAdmin: AdminProfile = {
      id: adminId,
      fullName: data.adminName,
      email: data.email,
      passwordHash: passwordHash,
      schoolId: schoolId,
      role: 'ADMIN'
    };

    setSchool(newSchool);
    setAdmin(newAdmin);
    
    const session = createSession(newAdmin.id, newSchool.id);
    saveSession(session);
    setIsAuthenticated(true);
  };

  const addStudents = (newStudents: Student[]) => {
    if (!isAuthenticated) throw new Error("Unauthorized access.");
    
    // STRICT ENFORCEMENT
    if (school?.subscriptionStatus !== 'ACTIVE' && school?.subscriptionStatus !== 'TRIAL') {
        throw new Error("Subscription inactive. Action denied.");
    }

    setStudents(prev => {
      const updated = [...prev];
      newStudents.forEach(newS => {
        const index = updated.findIndex(s => s.id === newS.id);
        if (index >= 0) {
          updated[index] = { ...updated[index], ...newS, lastUpdated: Date.now() };
        } else {
          updated.push({ ...newS, lastUpdated: Date.now() });
        }
      });
      return updated;
    });
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    if (!isAuthenticated) throw new Error("Unauthorized access.");
    
    // STRICT ENFORCEMENT
    if (school?.subscriptionStatus !== 'ACTIVE' && school?.subscriptionStatus !== 'TRIAL') {
        throw new Error("Subscription inactive. Action denied.");
    }

    setStudents(prev => prev.map(student => 
      student.id === id 
        ? { ...student, ...updates, lastUpdated: Date.now() } 
        : student
    ));
  };

  const updateSchool = (updates: Partial<SchoolProfile>) => {
    if (!isAuthenticated) throw new Error("Unauthorized access.");
    setSchool(prev => prev ? { ...prev, ...updates } : null);
  };

  const getStudentById = (id: string) => {
    return students.find(s => s.id.toLowerCase() === id.toLowerCase());
  };

  const logout = () => performLogout();

  const resetSystem = () => {
    setSchool(null);
    setAdmin(null);
    setStudents([]);
    setAuditLogs([]);
    performLogout();
    localStorage.removeItem('lt_school');
    localStorage.removeItem('lt_admin');
    localStorage.removeItem('lt_students');
    localStorage.removeItem('lt_audit_logs');
    logAction('SYSTEM_RESET', 'System data cleared');
  };

  // --- Payment Logic ---
  const submitPayment = async (plan: PlanType, studentCount: number, totalAmount: number, method: string, proofFile: File) => {
    if (!school) return;

    const proofBase64 = await fileToBase64(proofFile);
    const proofUrl = `data:${proofFile.type};base64,${proofBase64}`;
    
    const newPayment: PaymentRecord = {
      id: 'PAY-' + Date.now(),
      date: Date.now(),
      plan,
      studentCount,
      totalAmount,
      method: method as any,
      proofUrl: proofUrl,
      status: 'PENDING'
    };

    // 1. Sync to Supabase
    try {
      const { error } = await supabase.from('orders').insert({
        school_id: school.id,
        school_name: school.name,
        admin_email: admin?.email,
        plan_id: plan,
        amount: totalAmount,
        currency: school.currency || 'USD',
        student_count: studentCount,
        payment_method: method,
        proof_data: proofUrl, // Stores base64 directly
        status: 'PENDING',
        created_at: new Date().toISOString()
      });
      
      if (error) {
        console.error("Supabase Error:", error);
        // Optionally handle error, but we proceed to update local state for UI responsiveness
      }
    } catch (err) {
       console.error("Supabase Connection Failed:", err);
    }

    // 2. Update Local State
    setSchool(prev => {
      if (!prev) return null;
      return {
        ...prev,
        plan: plan,
        subscriptionStatus: 'PENDING_APPROVAL',
        paymentHistory: [...(prev.paymentHistory || []), newPayment]
      };
    });
  };

  // Super Admin Action
  const approveSubscription = (status: SubscriptionStatus, reason?: string) => {
    if (!isSuperAdmin) throw new Error("Unauthorized: Super Admin access required");
    
    if (school) {
        // Logging Logic
        if (school.subscriptionStatus === 'PENDING_APPROVAL' && status === 'ACTIVE') {
            logAction('PAYMENT_APPROVAL', 'Approved pending payment subscription', school.id);
        } else if (status === 'ACTIVE' && school.subscriptionStatus !== 'ACTIVE') {
            logAction('ACCOUNT_ACTIVATION', 'Manually activated account', school.id);
        } else if (status === 'SUSPENDED' && school.subscriptionStatus !== 'SUSPENDED') {
            logAction('ACCOUNT_DEACTIVATION', `Account suspended. Reason: ${reason || 'N/A'}`, school.id);
        }
    }

    setSchool(prev => {
      if (!prev) return null;
      
      const history = [...(prev.paymentHistory || [])];
      let expiresAt = prev.subscriptionExpiresAt;

      // On Activation, extend for 30 days
      if (status === 'ACTIVE') {
          expiresAt = Date.now() + (30 * 24 * 60 * 60 * 1000);
      }

      if (history.length > 0) {
        const lastIdx = history.length - 1;
        history[lastIdx] = {
          ...history[lastIdx],
          status: status === 'ACTIVE' ? 'APPROVED' : 'REJECTED',
          reviewedBy: 'Super Admin',
          reviewedAt: Date.now(),
          rejectionReason: reason
        };
      }

      return {
        ...prev,
        subscriptionStatus: status,
        subscriptionExpiresAt: expiresAt,
        paymentHistory: history
      };
    });
  };

  // Messaging Logic
  const broadcastMessage = (type: MessageType, audience: TargetAudience, title: string, content: string) => {
    // 1. Simulate Email Sending (Log)
    console.log(`[EMAIL DISPATCH] To: ${audience} | Subject: ${title} | Body: ${content}`);
    logAction('MASS_MESSAGE', `Sent ${type} to ${audience}. Title: ${title}`);

    // 2. In-App Distribution
    setSchool(prev => {
      if (!prev) return null;
      
      let shouldReceive = false;
      if (audience === 'ALL') shouldReceive = true;
      if (audience === 'ACTIVE_ONLY' && prev.subscriptionStatus === 'ACTIVE') shouldReceive = true;
      if (audience === 'INACTIVE_ONLY' && prev.subscriptionStatus !== 'ACTIVE') shouldReceive = true;

      if (!shouldReceive) return prev;

      const newMessage: SystemMessage = {
        id: 'MSG-' + Date.now(),
        type,
        title,
        content,
        createdAt: Date.now(),
        isRead: false
      };

      return {
        ...prev,
        notifications: [newMessage, ...(prev.notifications || [])]
      };
    });
  };

  const markMessageAsRead = (messageId: string) => {
    setSchool(prev => {
      if (!prev || !prev.notifications) return prev;
      return {
        ...prev,
        notifications: prev.notifications.map(msg => 
          msg.id === messageId ? { ...msg, isRead: true } : msg
        )
      };
    });
  };

  // Demo Action
  const simulateAdminApproval = () => {
    setSchool(prev => {
      if (!prev) return null;
      const history = [...(prev.paymentHistory || [])];
      const expiresAt = Date.now() + (5 * 24 * 60 * 60 * 1000);

      if (history.length > 0) {
        const lastIdx = history.length - 1;
        history[lastIdx] = {
          ...history[lastIdx],
          status: 'APPROVED',
          reviewedBy: 'Dev Simulator',
          reviewedAt: Date.now()
        };
      }
      return {
        ...prev,
        subscriptionStatus: 'ACTIVE',
        subscriptionExpiresAt: expiresAt,
        paymentHistory: history
      };
    });
  };

  // --- NEW FEATURE ACTIONS ---

  const updateExpectedFees = (amount: number) => {
    if (!school) return;
    const oldVal = school.expectedTotalFees;
    setSchool(prev => prev ? ({ ...prev, expectedTotalFees: amount }) : null);
    logAction('UPDATE_FEES', `Changed Expected Fees from ${oldVal} to ${amount}`);
  };

  const regeneratePortalLink = () => {
    if (!school) return;
    const newCode = Math.random().toString(36).substr(2, 10).toUpperCase();
    setSchool(prev => prev ? ({ ...prev, portalAccessCode: newCode }) : null);
    logAction('REGENERATE_LINK', `Regenerated parent portal access code`);
  };

  const toggleIdFormat = () => {
    if (!school) return;
    const newFormat = school.studentIdFormat === 'MANUAL' ? 'AUTO_SEQUENTIAL' : 'MANUAL';
    setSchool(prev => prev ? ({ ...prev, studentIdFormat: newFormat }) : null);
    logAction('UPDATE_ID_SETTINGS', `Changed Student ID Mode to ${newFormat}`);
  };

  const getNextStudentIds = (count: number): string[] => {
    if (!school) return [];
    const ids: string[] = [];
    let currentSeq = school.sequenceCounter;
    
    for (let i = 0; i < count; i++) {
        // ID Format: STU-YYYY-SEQ (e.g., STU-2024-0001)
        const seqStr = String(currentSeq).padStart(4, '0');
        ids.push(`STU-${new Date().getFullYear()}-${seqStr}`);
        currentSeq++;
    }

    // Update sequence in state
    setSchool(prev => prev ? ({ ...prev, sequenceCounter: currentSeq }) : null);
    return ids;
  };

  const downloadStudentList = () => {
    const data = students.map(s => ({
        "Student ID": s.id,
        "Name": s.name,
        "Grade": s.gradeLevel,
        "Class": s.className,
        "Balance": s.balance,
        "Status": s.balance > 0 ? "Owing" : "Paid"
    }));

    const ws = utils.json_to_sheet(data);
    const wb = utils.book_new();
    utils.book_append_sheet(wb, ws, "Students");
    
    // Generate buffer
    const wbout = write(wb, { bookType: 'csv', type: 'array' });
    const blob = new Blob([wbout], { type: 'text/csv' });
    
    // Trigger download
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `student_list_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <SchoolContext.Provider value={{ 
      school, 
      admin, 
      students, 
      auditLogs,
      isAuthenticated,
      isSuperAdmin,
      login, 
      register, 
      addStudents, 
      updateStudent, 
      updateSchool, 
      getStudentById, 
      logout,
      resetSystem,
      checkEmailExists,
      checkSchoolNameExists,
      submitPayment,
      approveSubscription,
      simulateAdminApproval,
      broadcastMessage,
      markMessageAsRead,
      updateExpectedFees,
      regeneratePortalLink,
      toggleIdFormat,
      getNextStudentIds,
      downloadStudentList
    }}>
      {children}
    </SchoolContext.Provider>
  );
};

export const useSchool = () => {
  const context = useContext(SchoolContext);
  if (!context) throw new Error("useSchool must be used within a SchoolProvider");
  return context;
};
