
import React, { useState, useRef, useCallback } from 'react';
import { useSchool } from '../SchoolContext';
import { Button } from '../Button';
import { Upload, Camera, Palette, Building2, MapPin, Phone, CreditCard, Hash, Link as LinkIcon, Download, RefreshCw, Copy, Check, Lock, Sparkles } from 'lucide-react';
import { fileToBase64 } from '../../utils/fileUtils';
import { useAutoSave } from '../../hooks/useAutoSave';
import { SaveStatus } from '../SaveStatus';
import { canAccess, getUpgradeMessage } from '../../utils/permissions';

export const Settings: React.FC = () => {
  const { school, updateSchool, updateExpectedFees, regeneratePortalLink, toggleIdFormat, downloadStudentList } = useSchool();
  const [activeTab, setActiveTab] = useState<'BRANDING' | 'DETAILS' | 'SYSTEM'>('SYSTEM');
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [copied, setCopied] = useState(false);

  // Form State initialized from school context
  const [formData, setFormData] = useState({
    name: school?.name || '',
    address: school?.address || '',
    phoneNumber: school?.phoneNumber || '',
    motto: school?.motto || '',
    mission: school?.mission || '',
    vision: school?.vision || '',
    primaryColor: school?.primaryColor || '#2563EB',
    backgroundColor: school?.backgroundColor || '#f8fafc',
    theme: school?.theme || 'LIGHT',
    currency: school?.currency || 'USD',
    logoUrl: school?.logoUrl
  });

  // Permission Check
  const plan = school?.plan || 'FREE';
  const allowBranding = canAccess(plan, 'CUSTOM_BRANDING');

  const portalLink = school ? `${window.location.origin}/?portal=${school.id}&access=${school.portalAccessCode}` : '';

  const handleCopyLink = () => {
    navigator.clipboard.writeText(portalLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Auto-save integration
  const handleAutoSave = useCallback(async (data: typeof formData) => {
    if (activeTab === 'BRANDING' && !allowBranding) return; // Block save if restricted
    updateSchool(data);
  }, [updateSchool, activeTab, allowBranding]);

  const { status } = useAutoSave(formData, handleAutoSave, 1500);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!allowBranding) return;
    const file = e.target.files?.[0];
    if (file) {
      try {
        const base64 = await fileToBase64(file);
        const dataUrl = `data:${file.type};base64,${base64}`;
        // Updating state triggers auto-save
        setFormData(prev => ({ ...prev, logoUrl: dataUrl }));
      } catch (err) {
        console.error("Logo upload failed", err);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sticky top-0 z-30 bg-white/80 backdrop-blur-md p-4 -mx-4 md:mx-0 md:p-0 md:bg-transparent rounded-b-xl border-b border-slate-200 md:border-0 shadow-sm md:shadow-none">
        <div>
           <h2 className="text-xl font-bold text-slate-800">School Settings</h2>
           <p className="text-sm text-slate-500">Customize your school's appearance and operations.</p>
        </div>
        <div className="flex items-center gap-4">
           <SaveStatus status={status} />
           <div className="flex bg-white p-1 rounded-lg border border-slate-200">
             <button 
               onClick={() => setActiveTab('SYSTEM')}
               className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'SYSTEM' ? 'bg-slate-100 text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
               System
             </button>
             <button 
               onClick={() => setActiveTab('BRANDING')}
               className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'BRANDING' ? 'bg-slate-100 text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
               Branding
             </button>
             <button 
               onClick={() => setActiveTab('DETAILS')}
               className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'DETAILS' ? 'bg-slate-100 text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
             >
               Details
             </button>
           </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Form Area */}
        <div className="lg:col-span-2 space-y-6">

          {activeTab === 'SYSTEM' && (
             <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-8 animate-in slide-in-from-left-2">
                {/* ... (Existing System Settings Content) ... */}
                {/* Reusing existing code structure for System Tab */}
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase mb-4 flex items-center gap-2">
                    <CreditCard className="w-4 h-4 text-emerald-500" /> Financial Goals
                  </h3>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                     <label className="block text-sm font-medium text-slate-700 mb-2">Expected Total Fees Per Term</label>
                     <div className="flex items-center gap-3">
                        <span className="text-slate-400 font-bold">{school?.currency}</span>
                        <input 
                           type="number"
                           className="flex-1 px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-emerald-500 outline-none"
                           value={school?.expectedTotalFees || 0}
                           onChange={(e) => updateExpectedFees(parseFloat(e.target.value) || 0)}
                        />
                     </div>
                     <p className="text-xs text-slate-500 mt-2">
                       Set the target revenue for the current term. Used for dashboard analytics comparisons.
                     </p>
                  </div>
                </div>

                {/* ID Management */}
                <div>
                  <h3 className="text-sm font-bold text-slate-800 uppercase mb-4 flex items-center gap-2">
                    <Hash className="w-4 h-4 text-blue-500" /> Student ID Management
                  </h3>
                  <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">
                     <div>
                       <div className="font-medium text-slate-800">
                         {school?.studentIdFormat === 'AUTO_SEQUENTIAL' ? 'Auto-Generate IDs' : 'Manual ID Entry'}
                       </div>
                       <div className="text-xs text-slate-500 mt-1">
                         {school?.studentIdFormat === 'AUTO_SEQUENTIAL' 
                           ? 'System assigns IDs (e.g., STU-2024-0001) automatically.' 
                           : 'Admin manually enters ID for each student.'}
                       </div>
                     </div>
                     <button 
                       onClick={toggleIdFormat}
                       className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${school?.studentIdFormat === 'AUTO_SEQUENTIAL' ? 'bg-blue-600' : 'bg-slate-300'}`}
                     >
                       <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${school?.studentIdFormat === 'AUTO_SEQUENTIAL' ? 'translate-x-6' : 'translate-x-1'}`} />
                     </button>
                  </div>
                </div>

                {/* Data Export */}
                <div>
                   <h3 className="text-sm font-bold text-slate-800 uppercase mb-4 flex items-center gap-2">
                    <Download className="w-4 h-4 text-orange-500" /> Data Management
                  </h3>
                  <div className="flex items-center justify-between bg-slate-50 p-4 rounded-xl border border-slate-100">
                     <div className="text-sm text-slate-700">Export all student records to CSV</div>
                     <Button variant="secondary" onClick={downloadStudentList} className="text-sm h-9">
                        <Download className="w-4 h-4 mr-2" /> Download List
                     </Button>
                  </div>
                </div>

                {/* Portal Link */}
                <div>
                   <h3 className="text-sm font-bold text-slate-800 uppercase mb-4 flex items-center gap-2">
                    <LinkIcon className="w-4 h-4 text-purple-500" /> Parent Portal Access
                  </h3>
                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-3">
                     <div className="text-sm font-medium text-slate-700">Shareable Link</div>
                     <div className="flex gap-2">
                        <input 
                          readOnly 
                          value={portalLink}
                          className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-500 font-mono"
                        />
                        <button 
                          onClick={handleCopyLink}
                          className="p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                          title="Copy Link"
                        >
                          {copied ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4 text-slate-500" />}
                        </button>
                     </div>
                     <div className="flex justify-between items-center pt-2">
                        <span className="text-xs text-slate-400">Unique Code: {school?.portalAccessCode}</span>
                        <button 
                           onClick={regeneratePortalLink}
                           className="text-xs text-red-500 hover:text-red-700 hover:underline flex items-center gap-1"
                        >
                           <RefreshCw className="w-3 h-3" /> Regenerate Link
                        </button>
                     </div>
                     <p className="text-xs text-slate-500 italic border-t border-slate-200 pt-2 mt-2">
                        Warning: Regenerating the link will invalidate all previous shared links.
                     </p>
                  </div>
                </div>

             </div>
          )}
          
          {activeTab === 'BRANDING' && (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-8 animate-in slide-in-from-left-2 relative overflow-hidden">
              
              {!allowBranding && (
                <div className="absolute inset-0 z-10 bg-white/60 backdrop-blur-[2px] flex flex-col items-center justify-center p-8 text-center">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                        <Lock className="w-8 h-8 text-slate-400" />
                    </div>
                    <h3 className="text-xl font-bold text-slate-800">Premium Feature</h3>
                    <p className="text-slate-600 max-w-sm mt-2 mb-6">Custom branding (Logo, Colors, Motto) is exclusive to the Premium plan.</p>
                    <div className="inline-block bg-slate-900 text-white px-4 py-2 rounded-lg text-sm font-bold">
                        Upgrade to Unlock
                    </div>
                </div>
              )}

              {/* Logo Section */}
              <div className={!allowBranding ? 'opacity-50 pointer-events-none filter blur-sm' : ''}>
                <h3 className="text-sm font-bold text-slate-800 uppercase mb-4 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-blue-500" /> School Logo
                </h3>
                <div className="flex items-center gap-6">
                  <div 
                    onClick={() => allowBranding && logoInputRef.current?.click()}
                    className="w-24 h-24 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center cursor-pointer hover:border-blue-500 hover:bg-slate-50 transition-all relative overflow-hidden group"
                  >
                    {formData.logoUrl ? (
                      <img src={formData.logoUrl} alt="Preview" className="w-full h-full object-contain p-2" />
                    ) : (
                      <Upload className="w-8 h-8 text-slate-300 group-hover:text-blue-500" />
                    )}
                    <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={handleLogoUpload} />
                  </div>
                  <div className="space-y-2">
                    <Button variant="secondary" onClick={() => allowBranding && logoInputRef.current?.click()} className="text-sm h-9 px-3">
                      Upload New Logo
                    </Button>
                    <p className="text-xs text-slate-400">Recommended: 200x200px PNG or JPG.</p>
                  </div>
                </div>
              </div>

              <div className="border-t border-slate-100"></div>

              {/* Colors Section */}
              <div className={!allowBranding ? 'opacity-50 pointer-events-none filter blur-sm' : ''}>
                 <h3 className="text-sm font-bold text-slate-800 uppercase mb-4 flex items-center gap-2">
                  <Palette className="w-4 h-4 text-purple-500" /> Color Theme
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div>
                     <label className="block text-sm font-medium text-slate-700 mb-2">Primary Brand Color</label>
                     <div className="flex gap-3 items-center">
                       <input 
                         type="color" 
                         value={formData.primaryColor}
                         onChange={e => setFormData({...formData, primaryColor: e.target.value})}
                         className="h-10 w-16 p-1 rounded border border-slate-200 cursor-pointer"
                       />
                       <span className="text-sm font-mono text-slate-500 uppercase">{formData.primaryColor}</span>
                     </div>
                     <p className="text-xs text-slate-400 mt-2">Used for buttons, headers, and highlights.</p>
                   </div>
                   
                   <div>
                     <label className="block text-sm font-medium text-slate-700 mb-2">Page Background Color</label>
                     <div className="flex gap-3 items-center">
                       <input 
                         type="color" 
                         value={formData.backgroundColor}
                         onChange={e => setFormData({...formData, backgroundColor: e.target.value})}
                         className="h-10 w-16 p-1 rounded border border-slate-200 cursor-pointer"
                       />
                       <span className="text-sm font-mono text-slate-500 uppercase">{formData.backgroundColor}</span>
                     </div>
                     <p className="text-xs text-slate-400 mt-2">Main background for public portal and app.</p>
                   </div>
                </div>
              </div>

              <div className="border-t border-slate-100"></div>

              {/* Identity Section */}
              <div className={`space-y-4 ${!allowBranding ? 'opacity-50 pointer-events-none filter blur-sm' : ''}`}>
                 <h3 className="text-sm font-bold text-slate-800 uppercase mb-2">School Identity</h3>
                 
                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Motto</label>
                    <input 
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      value={formData.motto}
                      onChange={e => setFormData({...formData, motto: e.target.value})}
                      placeholder="e.g. Excellence in Education"
                    />
                 </div>

                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Mission Statement</label>
                    <textarea 
                      rows={3}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      value={formData.mission}
                      onChange={e => setFormData({...formData, mission: e.target.value})}
                      placeholder="What is your school's primary goal?"
                    />
                 </div>

                 <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Vision</label>
                    <textarea 
                      rows={2}
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      value={formData.vision}
                      onChange={e => setFormData({...formData, vision: e.target.value})}
                      placeholder="Future outlook..."
                    />
                 </div>
              </div>

            </div>
          )}

          {activeTab === 'DETAILS' && (
             <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6 animate-in slide-in-from-right-2">
                <h3 className="text-sm font-bold text-slate-800 uppercase mb-4 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-orange-500" /> Contact Information
                </h3>
                
                <div className="grid grid-cols-1 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">School Name</label>
                    <input 
                      className="w-full px-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                      value={formData.name}
                      onChange={e => setFormData({...formData, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Physical Address</label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input 
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        value={formData.address}
                        onChange={e => setFormData({...formData, address: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number</label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input 
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        value={formData.phoneNumber}
                        onChange={e => setFormData({...formData, phoneNumber: e.target.value})}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Currency Symbol</label>
                    <div className="relative">
                      <CreditCard className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                      <input 
                        className="w-full pl-10 pr-4 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none text-sm"
                        value={formData.currency}
                        onChange={e => setFormData({...formData, currency: e.target.value})}
                        placeholder="USD, ZWG, etc."
                      />
                    </div>
                  </div>
                </div>
             </div>
          )}

        </div>

        {/* Live Preview Sidebar */}
        <div className="lg:col-span-1">
           <div className="sticky top-24">
              <h3 className="text-xs font-bold text-slate-500 uppercase mb-3 ml-1">Live Preview</h3>
              <div 
                className="rounded-xl border border-slate-200 shadow-lg overflow-hidden transform scale-95 origin-top"
                style={{ backgroundColor: formData.backgroundColor }}
              >
                 {/* Header Preview */}
                 <div className="h-16 flex items-center px-4" style={{ backgroundColor: formData.primaryColor }}>
                    <div className="w-8 h-8 rounded-full bg-white/20 mr-3 overflow-hidden">
                       {formData.logoUrl && <img src={formData.logoUrl} className="w-full h-full object-cover" />}
                    </div>
                    <div className="space-y-1">
                       <div className="h-2 w-24 bg-white/40 rounded"></div>
                       <div className="h-1.5 w-16 bg-white/20 rounded"></div>
                    </div>
                 </div>
                 
                 {/* Body Preview */}
                 <div className="p-4 space-y-3">
                    <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-100">
                       <div className="flex items-center gap-3 mb-2">
                          <div className="w-10 h-10 bg-slate-100 rounded-full overflow-hidden">
                            {formData.logoUrl && <img src={formData.logoUrl} className="w-full h-full object-cover" />}
                          </div>
                          <div className="flex-1">
                             <div className="font-bold text-slate-800 text-sm">{formData.name || 'School Name'}</div>
                             <div className="text-[10px] text-slate-500">{formData.motto || 'Motto goes here...'}</div>
                          </div>
                       </div>
                    </div>
                    
                    <div className="bg-white p-3 rounded-lg shadow-sm border border-slate-100">
                       <div className="text-[10px] font-bold text-slate-400 uppercase mb-2">Mission</div>
                       <div className="text-xs text-slate-600 italic">"{formData.mission || 'Mission statement...'}"</div>
                    </div>

                    <div className="flex justify-center mt-2">
                       <button 
                         className="text-xs px-3 py-1.5 rounded text-white font-medium"
                         style={{ backgroundColor: formData.primaryColor }}
                       >
                         Action Button
                       </button>
                    </div>
                 </div>
              </div>
              <p className="text-center text-xs text-slate-400 mt-3">Preview of Parent Portal & App Cards</p>
           </div>
        </div>

      </div>
    </div>
  );
};
