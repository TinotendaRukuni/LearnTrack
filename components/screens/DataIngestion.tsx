
import React, { useState, useRef, useMemo, useCallback } from 'react';
import { useSchool } from '../SchoolContext';
import { Button } from '../Button';
import { extractStudentData } from '../../services/geminiService';
import { fileToBase64 } from '../../utils/fileUtils';
import { useAutoSave } from '../../hooks/useAutoSave';
import { SaveStatus } from '../SaveStatus';
import { Upload, AlertCircle, Camera, Search, Filter, Edit, Save, X, Plus, Trash2, User, BookOpen, FileSpreadsheet, ChevronLeft, GraduationCap, DollarSign, Users, Eye, Image as ImageIcon, Sparkles, Lock } from 'lucide-react';
import { Student, AcademicRecord } from '../../types';
import { read, utils } from 'xlsx';
import { canAccess, getUpgradeMessage } from '../../utils/permissions';

export const DataIngestion: React.FC = () => {
  const { addStudents, updateStudent, students, school, getNextStudentIds } = useSchool();
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);
  const profilePicRef = useRef<HTMLInputElement>(null);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'PAID' | 'OWING'>('ALL');
  
  // View State
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [showTranscriptPreview, setShowTranscriptPreview] = useState(false);

  // --- Permissions Check ---
  const plan = school?.plan || 'FREE';
  const allowAI = canAccess(plan, 'AI_EXTRACTION');

  // --- Auto Save Logic ---
  const handleAutoSaveStudent = useCallback(async (student: Student) => {
    updateStudent(student.id, student);
  }, [updateStudent]);

  const { status, saveNow } = useAutoSave(
    editingStudent || {} as Student, 
    handleAutoSaveStudent, 
    1000
  );

  // --- Helper to assign IDs if Auto is On ---
  const processNewStudents = (rawStudents: Partial<Student>[]): Student[] => {
    const isAutoId = school?.studentIdFormat === 'AUTO_SEQUENTIAL';
    let generatedIds: string[] = [];
    
    if (isAutoId) {
      generatedIds = getNextStudentIds(rawStudents.length);
    }

    return rawStudents.map((s, idx) => {
      // If Auto is ON, always override/assign. If Manual, keep existing or fallback to random if missing.
      const finalId = isAutoId 
        ? generatedIds[idx] 
        : (s.id || `S-${Math.floor(Math.random() * 10000)}`);
      
      return {
        id: finalId,
        name: s.name || "Unknown Student",
        balance: typeof s.balance === 'number' ? s.balance : 0,
        academicRecords: s.academicRecords || [],
        className: s.className || 'Unassigned',
        gradeLevel: s.gradeLevel || 'Form 1',
        transcriptUrl: s.transcriptUrl,
        classPosition: s.classPosition,
        lastUpdated: Date.now()
      } as Student;
    });
  };

  // --- Upload Handlers ---

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    // 1. Strict Plan Enforcement
    if (!allowAI) {
        setError(getUpgradeMessage('AI_EXTRACTION'));
        return;
    }

    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const base64 = await fileToBase64(file);
      const dataUrl = `data:${file.type};base64,${base64}`;

      const data = await extractStudentData(file);
      
      // Inject the transcript URL into the extracted data for previewing later
      const enrichedRaw = data.students.map(s => ({ ...s, transcriptUrl: dataUrl }));
      
      const newStudents = processNewStudents(enrichedRaw);
      addStudents(newStudents);
      
    } catch (err: any) {
      setError(err.message || "Failed to process image.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleExcelUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setError(null);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = read(buffer, { type: 'array' });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = utils.sheet_to_json<any>(sheet);

      if (jsonData.length === 0) throw new Error("File appears to be empty.");

      // Grouping Logic
      const studentsMap = new Map<string, Partial<Student>>();

      jsonData.forEach((row, index) => {
        const getVal = (key: string) => row[key] || row[key.toUpperCase()] || row[key.toLowerCase()];
        
        let studentId = getVal('StudentID');
        // If no ID in excel, use temp key for grouping rows
        const groupingKey = studentId ? String(studentId).trim() : `TEMP_ROW_${index}`;
        
        if (!studentsMap.has(groupingKey)) {
          studentsMap.set(groupingKey, {
            id: studentId, // Might be undefined
            name: getVal('StudentName') || 'Unknown',
            gradeLevel: getVal('Grade') ? String(getVal('Grade')) : '',
            className: getVal('Class') ? String(getVal('Class')) : '',
            classPosition: getVal('ClassPosition') ? Number(getVal('ClassPosition')) : undefined,
            balance: getVal('FeesBalance') ? Number(getVal('FeesBalance')) : 0,
            academicRecords: [],
            lastUpdated: Date.now()
          });
        }

        const student = studentsMap.get(groupingKey)!;

        const subject = getVal('Subject');
        if (subject) {
          student.academicRecords!.push({
            id: `SUB-${Date.now()}-${index}`,
            subjectName: String(subject),
            mark: Number(getVal('Mark')) || 0,
            gradeSymbol: getVal('GradeSymbol') ? String(getVal('GradeSymbol')) : '',
            teacherComment: getVal('TeacherComment') ? String(getVal('TeacherComment')) : ''
          });
        }
      });

      const rawStudents = Array.from(studentsMap.values());
      const processedStudents = processNewStudents(rawStudents);
      addStudents(processedStudents);

    } catch (err: any) {
      console.error(err);
      setError("Failed to parse Excel file. Ensure columns match the required format.");
    } finally {
      setIsUploading(false);
      if (excelInputRef.current) excelInputRef.current.value = '';
    }
  };

  // ... (Rest of profile handling code remains same) ...

  const handleProfilePicUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0] && editingStudent) {
      const base64 = await fileToBase64(e.target.files[0]);
      setEditingStudent({
        ...editingStudent,
        profilePicture: `data:${e.target.files[0].type};base64,${base64}`
      });
    }
  };

  const handleAddSubject = () => {
    if (!editingStudent) return;
    const newRecord: AcademicRecord = {
      id: `SUB-${Date.now()}`,
      subjectName: '',
      mark: 0,
      gradeSymbol: '',
      teacherComment: ''
    };
    setEditingStudent({
      ...editingStudent,
      academicRecords: [...editingStudent.academicRecords, newRecord]
    });
  };

  const handleUpdateSubject = (index: number, field: keyof AcademicRecord, value: any) => {
    if (!editingStudent) return;
    const updatedRecords = [...editingStudent.academicRecords];
    updatedRecords[index] = { ...updatedRecords[index], [field]: value };
    setEditingStudent({ ...editingStudent, academicRecords: updatedRecords });
  };

  const handleRemoveSubject = (index: number) => {
    if (!editingStudent) return;
    const updatedRecords = editingStudent.academicRecords.filter((_, i) => i !== index);
    setEditingStudent({ ...editingStudent, academicRecords: updatedRecords });
  };

  const handleCloseProfile = async () => {
    if (editingStudent) {
      await saveNow(editingStudent);
    }
    setEditingStudent(null);
    setShowTranscriptPreview(false);
  };


  // Filter Logic for List View
  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesFilter = filterType === 'ALL'
        ? true
        : filterType === 'PAID' ? s.balance <= 0 : s.balance > 0;
      
      return matchesSearch && matchesFilter;
    });
  }, [students, searchQuery, filterType]);

  const totalOutstanding = useMemo(() => filteredStudents.reduce((acc, s) => acc + (s.balance || 0), 0), [filteredStudents]);


  // VIEW 1: STUDENT PROFILE PAGE
  if (editingStudent) {
    return (
      <div className="space-y-6 animate-in slide-in-from-right duration-300 relative">
         <div className="sticky top-0 z-30 bg-white/80 backdrop-blur-md p-4 -mx-4 md:mx-0 md:p-4 rounded-xl border-b border-slate-200 md:border md:shadow-sm mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <button 
               onClick={handleCloseProfile}
               className="p-2 hover:bg-slate-100 rounded-full text-slate-500 transition-colors"
             >
               <ChevronLeft className="w-5 h-5" />
             </button>
             <div>
               <h2 className="text-xl font-bold text-slate-800">{editingStudent.name}</h2>
               <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
                 <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">{editingStudent.id}</span>
                 <span>•</span>
                 <span>{editingStudent.gradeLevel}</span>
               </div>
             </div>
          </div>
          <div className="flex items-center gap-4 self-end md:self-auto">
             <SaveStatus status={status} />
             <Button variant="secondary" onClick={handleCloseProfile}>
                Done
             </Button>
          </div>
        </div>

        {showTranscriptPreview && editingStudent.transcriptUrl && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4" onClick={() => setShowTranscriptPreview(false)}>
                <div className="relative max-w-4xl max-h-[90vh] bg-slate-800 rounded-xl overflow-hidden shadow-2xl" onClick={e => e.stopPropagation()}>
                    <div className="flex justify-between items-center p-4 border-b border-slate-700 bg-slate-900">
                        <h3 className="font-bold text-slate-200">Scanned Result Slip</h3>
                        <button onClick={() => setShowTranscriptPreview(false)} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
                    </div>
                    <div className="p-4 flex items-center justify-center bg-black">
                         <img src={editingStudent.transcriptUrl} alt="Source" className="max-w-full max-h-[70vh] object-contain" />
                    </div>
                </div>
            </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
               <div className="h-24 bg-gradient-to-r from-blue-500 to-indigo-600 relative"></div>
               <div className="px-6 pb-6 relative">
                 <div className="absolute -top-12 left-1/2 -translate-x-1/2">
                    <div 
                      onClick={() => profilePicRef.current?.click()}
                      className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-white flex items-center justify-center cursor-pointer group overflow-hidden"
                    >
                       {editingStudent.profilePicture ? (
                         <img src={editingStudent.profilePicture} className="w-full h-full object-cover" alt="" />
                       ) : (
                         <User className="w-10 h-10 text-slate-300 group-hover:text-blue-500 transition-colors" />
                       )}
                       <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                         <Camera className="w-6 h-6 text-white" />
                       </div>
                       <input type="file" ref={profilePicRef} className="hidden" accept="image/*" onChange={handleProfilePicUpload} />
                    </div>
                 </div>
                 
                 <div className="mt-14 space-y-4">
                   <div>
                     <label className="text-xs font-semibold text-slate-500 uppercase">Full Name</label>
                     <input 
                       className="w-full px-3 py-2 border-b border-slate-200 focus:border-blue-500 outline-none font-medium text-slate-900 bg-transparent transition-colors"
                       value={editingStudent.name}
                       onChange={e => setEditingStudent({...editingStudent, name: e.target.value})}
                     />
                   </div>
                   
                   <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase">Grade Level</label>
                        <input 
                          className="w-full px-3 py-2 border-b border-slate-200 focus:border-blue-500 outline-none text-sm text-slate-700 bg-transparent"
                          value={editingStudent.gradeLevel}
                          onChange={e => setEditingStudent({...editingStudent, gradeLevel: e.target.value})}
                          placeholder="e.g. Form 4"
                        />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-500 uppercase">Class Name</label>
                        <input 
                          className="w-full px-3 py-2 border-b border-slate-200 focus:border-blue-500 outline-none text-sm text-slate-700 bg-transparent"
                          value={editingStudent.className}
                          onChange={e => setEditingStudent({...editingStudent, className: e.target.value})}
                          placeholder="e.g. 4A"
                        />
                      </div>
                   </div>
                   <div>
                      <label className="text-xs font-semibold text-slate-500 uppercase">Guardian Name</label>
                      <input 
                        className="w-full px-3 py-2 border-b border-slate-200 focus:border-blue-500 outline-none text-sm text-slate-700 bg-transparent"
                        value={editingStudent.guardianName || ''}
                        onChange={e => setEditingStudent({...editingStudent, guardianName: e.target.value})}
                        placeholder="Parent / Guardian Name"
                      />
                   </div>
                   <div className="pt-2 border-t border-slate-100">
                      <label className="text-xs font-semibold text-slate-400 uppercase flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-blue-400" /> Student ID
                      </label>
                      <input 
                        className="w-full px-3 py-2 border-b border-slate-200 focus:border-blue-500 outline-none text-xs font-mono text-slate-500 bg-transparent"
                        value={editingStudent.id}
                        onChange={e => setEditingStudent({...editingStudent, id: e.target.value})}
                        placeholder="ID"
                      />
                   </div>
                 </div>
               </div>
            </div>

            <div className={`rounded-xl border shadow-sm p-6 ${editingStudent.balance > 0 ? 'bg-red-50 border-red-100' : 'bg-green-50 border-green-100'}`}>
               <div className="flex items-center gap-3 mb-4">
                 <div className={`p-2 rounded-lg ${editingStudent.balance > 0 ? 'bg-red-100 text-red-600' : 'bg-green-100 text-green-600'}`}>
                    <DollarSign className="w-5 h-5" />
                 </div>
                 <h3 className={`font-bold ${editingStudent.balance > 0 ? 'text-red-800' : 'text-green-800'}`}>
                    {editingStudent.balance > 0 ? 'Outstanding Fees' : 'Fees Cleared'}
                 </h3>
               </div>
               
               <div className="relative">
                 <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-lg">{school?.currency || '$'}</span>
                 <input 
                   type="number"
                   className={`w-full pl-8 pr-4 py-3 rounded-lg border focus:ring-2 outline-none text-xl font-bold transition-all ${
                      editingStudent.balance > 0 
                      ? 'border-red-200 focus:border-red-500 focus:ring-red-200 text-red-900 bg-white' 
                      : 'border-green-200 focus:border-green-500 focus:ring-green-200 text-green-900 bg-white'
                   }`}
                   value={editingStudent.balance}
                   onChange={e => setEditingStudent({...editingStudent, balance: parseFloat(e.target.value) || 0})}
                 />
               </div>
               <p className={`text-xs mt-2 ${editingStudent.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                  {editingStudent.balance > 0 ? 'Student is owing fees.' : 'No outstanding balance.'}
               </p>
            </div>
            
            {/* View Original Scan Button */}
            {editingStudent.transcriptUrl && (
                <button 
                    onClick={() => setShowTranscriptPreview(true)}
                    className="w-full py-3 bg-slate-100 text-slate-600 font-medium rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
                >
                    <Eye className="w-4 h-4" /> View Source Scan
                </button>
            )}

          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 min-h-[500px] flex flex-col">
               <div className="flex items-center justify-between mb-6">
                 <h3 className="font-bold text-slate-800 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-blue-500" /> Academic Records
                 </h3>
                 <Button onClick={handleAddSubject} className="h-8 px-3 text-xs bg-blue-50 text-blue-600 hover:bg-blue-100 border-blue-100">
                    <Plus className="w-3 h-3 mr-1" /> Add Subject
                 </Button>
               </div>

               {editingStudent.academicRecords.length === 0 ? (
                 <div className="flex-1 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-100 rounded-xl p-8">
                    <FileSpreadsheet className="w-12 h-12 mb-3 opacity-20" />
                    <p className="text-sm font-medium">No results found.</p>
                    <p className="text-xs mt-1">Add manually or scan a transcript.</p>
                 </div>
               ) : (
                 <div className="space-y-3">
                    <div className="grid grid-cols-12 gap-4 text-xs font-bold text-slate-400 uppercase px-2 mb-1">
                       <div className="col-span-4">Subject</div>
                       <div className="col-span-2 text-center">Mark</div>
                       <div className="col-span-2 text-center">Grade</div>
                       <div className="col-span-3">Comment</div>
                       <div className="col-span-1"></div>
                    </div>
                    {editingStudent.academicRecords.map((record, index) => (
                      <div key={record.id} className="grid grid-cols-12 gap-4 items-center bg-slate-50 p-2 rounded-lg border border-slate-100 hover:border-blue-200 transition-colors group">
                         <div className="col-span-4">
                           <input 
                             className="w-full bg-transparent border-none outline-none font-medium text-slate-800 placeholder-slate-400"
                             placeholder="Subject Name"
                             value={record.subjectName}
                             onChange={e => handleUpdateSubject(index, 'subjectName', e.target.value)}
                           />
                         </div>
                         <div className="col-span-2">
                           <input 
                             type="number"
                             className="w-full text-center bg-white border border-slate-200 rounded py-1 text-sm font-bold text-slate-700 focus:border-blue-500 outline-none"
                             value={record.mark}
                             onChange={e => handleUpdateSubject(index, 'mark', parseFloat(e.target.value) || 0)}
                           />
                         </div>
                         <div className="col-span-2">
                           <input 
                             className="w-full text-center bg-white border border-slate-200 rounded py-1 text-sm font-bold text-slate-700 focus:border-blue-500 outline-none uppercase"
                             value={record.gradeSymbol}
                             onChange={e => handleUpdateSubject(index, 'gradeSymbol', e.target.value)}
                             placeholder="-"
                           />
                         </div>
                         <div className="col-span-3">
                           <input 
                             className="w-full bg-transparent border-b border-transparent focus:border-blue-200 outline-none text-xs text-slate-500 italic"
                             placeholder="Add comment..."
                             value={record.teacherComment || ''}
                             onChange={e => handleUpdateSubject(index, 'teacherComment', e.target.value)}
                           />
                         </div>
                         <div className="col-span-1 text-right opacity-0 group-hover:opacity-100 transition-opacity">
                           <button onClick={() => handleRemoveSubject(index)} className="text-red-400 hover:text-red-600 p-1">
                             <Trash2 className="w-4 h-4" />
                           </button>
                         </div>
                      </div>
                    ))}
                 </div>
               )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // VIEW 2: LIST & INGESTION
  return (
    <div className="space-y-6">
      
      {/* Header & Actions */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
           <h2 className="text-2xl font-bold text-slate-800">Student Records</h2>
           <p className="text-slate-500">Manage students, upload results, and track fees.</p>
        </div>
        <div className="flex items-center gap-3 w-full lg:w-auto">
           {/* Upload Options */}
           <div className="flex gap-2 w-full lg:w-auto">
             <div className="relative flex-1 lg:flex-none">
                <input 
                  type="file" 
                  ref={excelInputRef}
                  onChange={handleExcelUpload}
                  accept=".xlsx,.xls,.csv"
                  className="hidden"
                />
                <Button 
                  variant="secondary" 
                  className="w-full"
                  onClick={() => excelInputRef.current?.click()}
                  disabled={isUploading}
                >
                  <FileSpreadsheet className="w-4 h-4 mr-2" /> 
                  Import Excel
                </Button>
             </div>
             <div className="relative flex-1 lg:flex-none group">
               <input 
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  accept="image/*"
                  className="hidden"
                />
               <Button 
                 onClick={() => !allowAI ? null : fileInputRef.current?.click()}
                 isLoading={isUploading}
                 className={`w-full ${!allowAI ? 'opacity-50 cursor-not-allowed bg-slate-300' : ''}`}
                 title={!allowAI ? "Upgrade to Standard Plan" : "Scan Image"}
               >
                 <Camera className="w-4 h-4 mr-2" /> 
                 {allowAI ? 'AI Scan' : 'AI Locked'}
                 {!allowAI && <Lock className="w-3 h-3 ml-1" />}
               </Button>
               
               {/* Tooltip for Locked Feature */}
               {!allowAI && (
                 <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-48 bg-slate-800 text-white text-xs p-2 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 text-center shadow-xl">
                   {getUpgradeMessage('AI_EXTRACTION')}
                 </div>
               )}
             </div>
           </div>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 text-red-700 rounded-xl border border-red-100 flex items-start gap-3 animate-in slide-in-from-top-2">
           <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
           <div>
             <span className="font-bold block">Action Blocked</span>
             {error}
           </div>
        </div>
      )}

      {/* Stats Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
         <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-slate-500 text-xs font-bold uppercase mb-1">Total Students</div>
            <div className="text-2xl font-bold text-slate-800">{students.length}</div>
         </div>
         <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-slate-500 text-xs font-bold uppercase mb-1">Total Outstanding</div>
            <div className="text-2xl font-bold text-red-600">{school?.currency} {totalOutstanding.toLocaleString()}</div>
         </div>
         <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-slate-500 text-xs font-bold uppercase mb-1">Fully Paid</div>
            <div className="text-2xl font-bold text-green-600">
               {students.filter(s => s.balance <= 0).length}
            </div>
         </div>
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-slate-500 text-xs font-bold uppercase mb-1">Owing</div>
            <div className="text-2xl font-bold text-orange-600">
               {students.filter(s => s.balance > 0).length}
            </div>
         </div>
      </div>

      {/* Search & List */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px] flex flex-col">
         {/* Filter Bar */}
         <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-50">
            <div className="relative w-full md:w-96">
               <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
               <input 
                 className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-200 focus:border-blue-500 outline-none text-sm transition-all"
                 placeholder="Search by name or ID..."
                 value={searchQuery}
                 onChange={(e) => setSearchQuery(e.target.value)}
               />
            </div>
            <div className="flex bg-white p-1 rounded-lg border border-slate-200">
               <button 
                 onClick={() => setFilterType('ALL')}
                 className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${filterType === 'ALL' ? 'bg-slate-100 text-slate-800' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 ALL
               </button>
               <button 
                 onClick={() => setFilterType('PAID')}
                 className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${filterType === 'PAID' ? 'bg-green-50 text-green-700' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 PAID
               </button>
               <button 
                 onClick={() => setFilterType('OWING')}
                 className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${filterType === 'OWING' ? 'bg-red-50 text-red-700' : 'text-slate-400 hover:text-slate-600'}`}
               >
                 OWING
               </button>
            </div>
         </div>

         {/* Results List */}
         <div className="flex-1 overflow-y-auto">
            {filteredStudents.length > 0 ? (
               <div className="divide-y divide-slate-100">
                 {filteredStudents.map((s) => (
                   <div 
                     key={s.id} 
                     onClick={() => setEditingStudent(s)}
                     className="p-4 hover:bg-blue-50/50 cursor-pointer transition-colors flex items-center justify-between group"
                   >
                      <div className="flex items-center gap-4">
                         <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden border border-slate-200 text-slate-400 font-bold text-xs">
                            {s.profilePicture ? <img src={s.profilePicture} className="w-full h-full object-cover" /> : s.name.substring(0, 2).toUpperCase()}
                         </div>
                         <div>
                            <div className="font-bold text-slate-800 text-sm group-hover:text-blue-700 transition-colors">{s.name}</div>
                            <div className="text-xs text-slate-500 font-mono flex items-center gap-2">
                               <span>{s.id}</span>
                               <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                               <span>{s.gradeLevel}</span>
                            </div>
                         </div>
                      </div>
                      
                      <div className="text-right">
                         <div className={`font-bold text-sm ${s.balance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                            {school?.currency} {s.balance.toLocaleString()}
                         </div>
                         <div className="text-[10px] text-slate-400 uppercase font-semibold">
                            {s.balance > 0 ? 'Outstanding' : 'Paid'}
                         </div>
                      </div>
                   </div>
                 ))}
               </div>
            ) : (
               <div className="h-full flex flex-col items-center justify-center text-slate-400 p-8">
                  <Users className="w-12 h-12 mb-3 opacity-20" />
                  <p>No students found matching your filters.</p>
               </div>
            )}
         </div>
      </div>
    </div>
  );
};
