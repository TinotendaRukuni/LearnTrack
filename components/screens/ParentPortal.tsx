
import React, { useState } from 'react';
import { useSchool } from '../SchoolContext';
import { Button } from '../Button';
import { Search, Lock, User, Award, BookOpen, MapPin, Phone, AlertTriangle, CheckCircle, GraduationCap } from 'lucide-react';
import { Student } from '../../types';

export const ParentPortal: React.FC = () => {
  const { getStudentById, school } = useSchool();
  const [searchId, setSearchId] = useState('');
  const [student, setStudent] = useState<Student | null>(null);
  const [error, setError] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchId.trim()) return;
    
    // Security: Reset previous state to ensure one student per access feeling
    setStudent(null);
    setError('');

    // Simulate network lookup delay for better UX
    setTimeout(() => {
        const result = getStudentById(searchId.trim());
        if (result) {
            setStudent(result);
        } else {
            setError('Student Record Not Found. Please verify the ID provided by the school.');
        }
    }, 500);
  };

  const handleReset = () => {
      setStudent(null);
      setSearchId('');
      setError('');
  };

  if (!school) return <div className="p-8 text-center text-slate-500">System Offline</div>;

  // STATE 1: LANDING / LOGIN (Enter ID)
  if (!student) {
      return (
          <div className="max-w-md mx-auto space-y-8 py-10 animate-in fade-in zoom-in-95 duration-500">
              <div className="text-center space-y-4">
                  {school.logoUrl ? (
                      <img src={school.logoUrl} alt="Logo" className="w-24 h-24 mx-auto object-contain bg-white rounded-xl shadow-sm p-2" />
                  ) : (
                      <div className="w-20 h-20 mx-auto bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                          <GraduationCap className="w-10 h-10" />
                      </div>
                  )}
                  <div>
                    <h1 className="text-2xl font-bold text-slate-900">{school.name}</h1>
                    {school.motto && <p className="text-slate-500 italic">"{school.motto}"</p>}
                  </div>
              </div>

              <div className="bg-white p-8 rounded-2xl shadow-lg border border-slate-100">
                  <h2 className="text-lg font-semibold text-slate-800 mb-4 text-center">Parent Portal Access</h2>
                  <form onSubmit={handleSearch} className="space-y-4">
                      <div>
                          <label className="block text-sm font-medium text-slate-700 mb-1">Student ID Number</label>
                          <div className="relative">
                              <User className="absolute left-3 top-3.5 w-5 h-5 text-slate-400" />
                              <input
                                  type="text"
                                  className="w-full pl-10 pr-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none uppercase font-mono placeholder-slate-400 transition-all"
                                  placeholder="e.g. S-2024-001"
                                  value={searchId}
                                  onChange={e => setSearchId(e.target.value)}
                              />
                          </div>
                      </div>
                      <Button className="w-full" style={{ backgroundColor: school.primaryColor }}>
                          Access Report
                      </Button>
                  </form>
                  {error && (
                      <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2 border border-red-100 animate-in slide-in-from-top-2">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          {error}
                      </div>
                  )}
                  <div className="mt-6 pt-6 border-t border-slate-100 text-center">
                       <p className="text-xs text-slate-400 flex items-center justify-center gap-1">
                           <Lock className="w-3 h-3" /> Secure View-Only Access
                       </p>
                  </div>
              </div>
          </div>
      );
  }

  // STATE 2: REPORT CARD VIEW
  const isOwing = student.balance > 0;

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-in slide-in-from-bottom-8 duration-500 pb-12">
        {/* Navigation / Reset */}
        <button onClick={handleReset} className="text-sm text-slate-500 hover:text-slate-900 flex items-center gap-1 mb-2">
            ← Exit Student View
        </button>

        {/* 1. Student Identity Header */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden relative">
            <div className="h-28" style={{ backgroundColor: school.primaryColor || '#2563EB' }}></div>
            <div className="px-8 pb-8">
                <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-14">
                    <div className="w-28 h-28 rounded-2xl border-4 border-white bg-slate-100 shadow-md overflow-hidden flex-shrink-0">
                         {student.profilePicture ? (
                             <img src={student.profilePicture} className="w-full h-full object-cover" alt="" />
                         ) : (
                             <div className="w-full h-full flex items-center justify-center text-slate-400">
                                 <User className="w-12 h-12" />
                             </div>
                         )}
                    </div>
                    <div className="flex-1 pt-2">
                        <h1 className="text-3xl font-bold text-slate-900 leading-tight">{student.name}</h1>
                        <div className="flex flex-wrap gap-3 mt-3 text-sm">
                            <span className="bg-slate-100 px-3 py-1 rounded-full text-slate-600 font-medium border border-slate-200">
                                {student.gradeLevel}
                            </span>
                             <span className="bg-slate-100 px-3 py-1 rounded-full text-slate-600 font-medium border border-slate-200">
                                Class: {student.className}
                            </span>
                            <span className="font-mono text-slate-400 py-1">ID: {student.id}</span>
                        </div>
                    </div>
                    {student.classPosition && (
                        <div className="bg-yellow-50 text-yellow-700 px-5 py-3 rounded-xl border border-yellow-100 text-center min-w-[120px] shadow-sm">
                            <div className="text-[10px] uppercase font-bold tracking-wider opacity-80 mb-1">Position</div>
                            <div className="text-2xl font-bold flex items-center justify-center gap-1">
                                <Award className="w-5 h-5" /> {student.classPosition}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>

        {/* 2. Fees Status Banner */}
        <div className={`p-6 rounded-xl border-l-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 ${
            isOwing 
            ? 'bg-red-50 border-red-500 text-red-900' 
            : 'bg-green-50 border-green-500 text-green-900'
        }`}>
            <div className="flex items-start gap-4 w-full sm:w-auto">
                 <div className={`p-3 rounded-full shrink-0 ${isOwing ? 'bg-red-100' : 'bg-green-100'}`}>
                    {isOwing ? <AlertTriangle className="w-6 h-6" /> : <CheckCircle className="w-6 h-6" />}
                 </div>
                 <div>
                     <h3 className="font-bold text-lg">{isOwing ? 'Fees Outstanding' : 'Fees Cleared'}</h3>
                     <p className={`text-sm mt-1 leading-snug ${isOwing ? 'text-red-700' : 'text-green-700'}`}>
                         {isOwing 
                           ? 'Please clear the outstanding balance to receive the official stamped report card.' 
                           : 'This student account is fully paid for the current academic term.'}
                     </p>
                 </div>
            </div>
            <div className="text-right w-full sm:w-auto border-t sm:border-t-0 border-black/5 pt-4 sm:pt-0">
                <div className="text-xs opacity-70 uppercase font-semibold">Current Balance</div>
                <div className="text-3xl font-bold font-mono tracking-tight">
                    {school.currency} {student.balance.toLocaleString()}
                </div>
            </div>
        </div>

        {/* 3. Academic Transcript */}
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
             <div className="px-6 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
                 <div className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-slate-500" />
                    <h3 className="font-bold text-slate-800">Academic Results</h3>
                 </div>
                 <div className="text-xs font-medium text-slate-400">
                    {student.academicRecords.length} Subjects
                 </div>
             </div>
             
             {student.academicRecords.length > 0 ? (
                 <div className="divide-y divide-slate-100">
                     {student.academicRecords.map((record) => (
                         <div key={record.id} className="p-5 hover:bg-slate-50 transition-colors grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                             <div className="md:col-span-4">
                                 <div className="font-bold text-slate-800 text-lg md:text-base">{record.subjectName}</div>
                             </div>
                             <div className="flex items-center gap-6 md:col-span-3">
                                 <div>
                                    <div className="text-[10px] text-slate-400 uppercase font-bold">Mark</div>
                                    <div className="font-bold text-slate-900 text-lg">{record.mark}%</div>
                                 </div>
                                 <div>
                                    <div className="text-[10px] text-slate-400 uppercase font-bold">Grade</div>
                                    <div className="inline-block bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded text-sm font-bold border border-slate-200">
                                        {record.gradeSymbol}
                                    </div>
                                 </div>
                             </div>
                             <div className="md:col-span-5 bg-slate-50 p-3 rounded-lg border border-slate-100 md:bg-transparent md:border-0 md:p-0">
                                  <div className="text-[10px] text-slate-400 uppercase font-bold mb-1 md:hidden">Teacher's Comment</div>
                                  <div className="text-sm text-slate-600 italic leading-relaxed">
                                    "{record.teacherComment || 'No comment recorded.'}"
                                  </div>
                             </div>
                         </div>
                     ))}
                 </div>
             ) : (
                 <div className="p-12 text-center text-slate-400 italic">
                     No academic records have been uploaded for this term yet.
                 </div>
             )}
             
             {student.academicRecords.length > 0 && (
                <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-end items-center gap-3">
                    <span className="text-sm font-medium text-slate-500">Term Average:</span>
                    <span className="text-xl font-bold text-slate-900">
                        {(student.academicRecords.reduce((a, b) => a + b.mark, 0) / student.academicRecords.length).toFixed(1)}%
                    </span>
                </div>
             )}
        </div>

        {/* 4. School Branding Footer */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-6">
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                 <h4 className="font-bold text-slate-800 mb-3 text-xs uppercase tracking-wide flex items-center gap-2" style={{ color: school.primaryColor }}>
                     <Award className="w-4 h-4" /> School Mission
                 </h4>
                 <p className="text-sm text-slate-600 leading-relaxed italic">
                     "{school.mission || 'To provide quality education and foster a learning environment.'}"
                 </p>
                 {school.vision && (
                    <div className="mt-4 pt-4 border-t border-slate-100">
                        <h4 className="font-bold text-slate-800 mb-2 text-xs uppercase tracking-wide flex items-center gap-2 text-slate-700">
                            Vision
                        </h4>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            {school.vision}
                        </p>
                    </div>
                 )}
             </div>
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
                 <h4 className="font-bold text-slate-800 mb-3 text-xs uppercase tracking-wide flex items-center gap-2 text-slate-700">
                     <MapPin className="w-4 h-4" /> Contact Us
                 </h4>
                 <div className="space-y-4 text-sm text-slate-600">
                     <div className="flex gap-3 items-start">
                         <MapPin className="w-4 h-4 shrink-0 text-slate-400 mt-0.5" />
                         <span>{school.address}</span>
                     </div>
                     <div className="flex gap-3 items-center">
                         <Phone className="w-4 h-4 shrink-0 text-slate-400" />
                         <span>{school.phoneNumber}</span>
                     </div>
                 </div>
                 <div className="mt-6 pt-4 border-t border-slate-100">
                    <div className="text-xs text-slate-400">
                        For fee inquiries, please visit the bursar's office during working hours.
                    </div>
                 </div>
             </div>
        </div>

        <div className="text-center text-xs text-slate-400 pt-8 pb-4">
             Report generated by VisionAnalyst • {new Date().toLocaleDateString()}
        </div>

    </div>
  );
};
