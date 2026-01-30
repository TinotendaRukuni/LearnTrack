import React, { useState, useRef } from 'react';
import { useSchool } from '../SchoolContext';
import { Button } from '../Button';
import { GraduationCap, ArrowRight, ArrowLeft, Upload, Check, AlertCircle } from 'lucide-react';
import { SchoolType } from '../../types';
import { isPasswordStrong } from '../../utils/security';

const COLORS = [
  { name: 'Blue', hex: '#2563EB' },
  { name: 'Green', hex: '#16A34A' },
  { name: 'Red', hex: '#DC2626' },
  { name: 'Purple', hex: '#9333EA' },
  { name: 'Orange', hex: '#EA580C' },
];

export const Onboarding: React.FC = () => {
  const { register, checkEmailExists, checkSchoolNameExists } = useSchool();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    adminName: '',
    email: '',
    password: '',
    confirmPassword: '',
    schoolName: '',
    schoolType: 'HIGH_SCHOOL' as SchoolType,
    address: '',
    phone: '',
    color: COLORS[0].hex,
    motto: '',
    mission: '',
    vision: '',
  });
  const [logoFile, setLogoFile] = useState<File | undefined>(undefined);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const updateField = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError(null);
  };

  // Validation Logic
  const validateStep1 = () => {
    if (!formData.adminName || !formData.email || !formData.password) return "All fields required.";
    if (!/\S+@\S+\.\S+/.test(formData.email)) return "Invalid email format.";
    if (!isPasswordStrong(formData.password)) return "Password must be at least 8 characters and include a number.";
    if (formData.password !== formData.confirmPassword) return "Passwords do not match.";
    if (checkEmailExists(formData.email)) return "Email already registered.";
    return null;
  };

  const validateStep2 = () => {
    if (!formData.schoolName || !formData.address || !formData.phone) return "All fields required.";
    if (checkSchoolNameExists(formData.schoolName)) return "School name already registered.";
    return null;
  };

  const handleNext = () => {
    let err = null;
    if (step === 1) err = validateStep1();
    if (step === 2) err = validateStep2();

    if (err) {
      setError(err);
    } else {
      setStep(prev => prev + 1);
      setError(null);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    try {
      await register({
        ...formData,
        logoFile
      });
      // Context update will trigger redirect in parent
    } catch (e: any) {
      setError(e.message || "Registration failed.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="max-w-xl w-full bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden flex flex-col">
        
        {/* Progress Bar */}
        <div className="bg-slate-50 p-6 border-b border-slate-100">
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-xl font-bold text-slate-800">
              {step === 1 && "Create Admin Account"}
              {step === 2 && "School Details"}
              {step === 3 && "Branding & Identity"}
            </h2>
            <span className="text-sm font-medium text-slate-400">Step {step} of 3</span>
          </div>
          <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
            <div 
              className="h-full bg-blue-600 transition-all duration-500 ease-out" 
              style={{ width: `${(step / 3) * 100}%` }}
            />
          </div>
        </div>

        <div className="p-8 flex-1 overflow-y-auto max-h-[70vh]">
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 text-sm rounded-lg flex items-start gap-2 animate-in slide-in-from-top-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          {/* STEP 1: ADMIN INFO */}
          {step === 1 && (
            <div className="space-y-5 animate-in slide-in-from-right-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.adminName}
                  onChange={e => updateField('adminName', e.target.value)}
                  placeholder="e.g. John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.email}
                  onChange={e => updateField('email', e.target.value)}
                  placeholder="admin@school.edu"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.password}
                    onChange={e => updateField('password', e.target.value)}
                  />
                  <p className="text-xs text-slate-400 mt-1">Min 8 chars, 1 number.</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
                  <input
                    type="password"
                    className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                    value={formData.confirmPassword}
                    onChange={e => updateField('confirmPassword', e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: SCHOOL INFO */}
          {step === 2 && (
            <div className="space-y-5 animate-in slide-in-from-right-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">School Name</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.schoolName}
                  onChange={e => updateField('schoolName', e.target.value)}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">School Type</label>
                <select
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  value={formData.schoolType}
                  onChange={e => updateField('schoolType', e.target.value)}
                >
                  <option value="PRIMARY">Primary School</option>
                  <option value="HIGH_SCHOOL">High School</option>
                  <option value="COLLEGE">College / University</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Physical Address</label>
                <input
                  type="text"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.address}
                  onChange={e => updateField('address', e.target.value)}
                  placeholder="Street, City, Country"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
                  value={formData.phone}
                  onChange={e => updateField('phone', e.target.value)}
                />
              </div>
            </div>
          )}

          {/* STEP 3: BRANDING */}
          {step === 3 && (
            <div className="space-y-6 animate-in slide-in-from-right-4">
              <div className="flex gap-4 items-start">
                <div 
                  onClick={() => logoInputRef.current?.click()}
                  className="w-24 h-24 shrink-0 rounded-lg border-2 border-dashed border-slate-300 flex items-center justify-center cursor-pointer hover:bg-slate-50 transition-colors overflow-hidden relative"
                >
                  {logoFile ? (
                    <img src={URL.createObjectURL(logoFile)} alt="Logo" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-2">
                       <Upload className="w-6 h-6 mx-auto text-slate-400 mb-1" />
                       <span className="text-[10px] text-slate-500">Logo</span>
                    </div>
                  )}
                  <input 
                    type="file" 
                    ref={logoInputRef} 
                    className="hidden" 
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files?.[0]) setLogoFile(e.target.files[0]);
                    }}
                  />
                </div>
                <div className="flex-1 space-y-4">
                   <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Motto</label>
                    <input
                      type="text"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      value={formData.motto}
                      onChange={e => updateField('motto', e.target.value)}
                      placeholder="e.g. Excellence in all things"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">Primary Color</label>
                    <div className="flex gap-2">
                      {COLORS.map((c) => (
                        <button
                          key={c.hex}
                          type="button"
                          onClick={() => updateField('color', c.hex)}
                          className={`w-8 h-8 rounded-full border-2 transition-transform ${formData.color === c.hex ? 'border-slate-800 scale-110' : 'border-transparent'}`}
                          style={{ backgroundColor: c.hex }}
                          title={c.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Mission Statement</label>
                <textarea
                  rows={2}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  value={formData.mission}
                  onChange={e => updateField('mission', e.target.value)}
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Vision</label>
                <textarea
                  rows={2}
                  className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                  value={formData.vision}
                  onChange={e => updateField('vision', e.target.value)}
                />
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
          {step > 1 ? (
            <button 
              onClick={() => setStep(prev => prev - 1)}
              className="flex items-center gap-2 text-slate-600 hover:text-slate-900 font-medium px-2 py-1"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div></div> // Spacer
          )}

          {step < 3 ? (
            <Button onClick={handleNext}>
              Next Step <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button onClick={handleSubmit} isLoading={isLoading}>
              Complete Registration <Check className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>

      </div>
    </div>
  );
};
