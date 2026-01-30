import React from 'react';
import { ScanEye } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
      <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-blue-100 rounded-lg">
            <ScanEye className="w-6 h-6 text-blue-600" />
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">VisionAnalyst</h1>
        </div>
        <div className="text-xs font-medium text-slate-500 bg-slate-100 px-2 py-1 rounded">
          v1.0 Beta
        </div>
      </div>
    </header>
  );
};
