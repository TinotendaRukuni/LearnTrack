
import React from 'react';
import { CheckCircle, RefreshCw, AlertCircle, Cloud } from 'lucide-react';
import { SaveStatus as StatusType } from '../hooks/useAutoSave';

export const SaveStatus: React.FC<{ status: StatusType }> = ({ status }) => {
  if (status === 'SAVING') {
    return (
      <div className="flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full transition-all">
        <RefreshCw className="w-3 h-3 animate-spin text-blue-500" />
        <span>Saving changes...</span>
      </div>
    );
  }
  
  if (status === 'SAVED') {
    return (
      <div className="flex items-center gap-2 text-xs font-medium text-green-700 bg-green-50 px-3 py-1.5 rounded-full transition-all animate-in fade-in duration-500">
        <CheckCircle className="w-3 h-3" />
        <span>All changes saved</span>
      </div>
    );
  }
  
  if (status === 'ERROR') {
    return (
      <div className="flex items-center gap-2 text-xs font-medium text-red-700 bg-red-50 px-3 py-1.5 rounded-full transition-all">
        <AlertCircle className="w-3 h-3" />
        <span>Save failed</span>
      </div>
    );
  }

  // IDLE state (optional to show something or nothing)
  return (
    <div className="flex items-center gap-2 text-xs font-medium text-slate-400 opacity-0">
       <Cloud className="w-3 h-3" />
       <span>Synced</span>
    </div>
  );
};
