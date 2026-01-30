
import React, { useState, useRef, useEffect } from 'react';
import { useSchool } from '../SchoolContext';
import { Button } from '../Button';
import { CheckCircle, Upload, Clock, Phone, AlertCircle, XCircle, FileText, ExternalLink } from 'lucide-react';
import { PlanType, PaymentRecord } from '../../types';

const PLANS = [
  { 
    id: 'BASIC', 
    name: 'Basic', 
    price: 1.99, 
    features: [
      'Student profile management',
      'Excel upload (results + fees)',
      'Manual grading entry',
      'Fees balance indicators',
      'Parent portal (School Link + ID)',
      'Download unpaid students list'
    ] 
  },
  { 
    id: 'STANDARD', 
    name: 'Standard', 
    price: 4.99, 
    features: [
      'Everything in Basic',
      'AI extraction from images',
      'Custom grading symbols',
      'Teacher comments per subject',
      'Class & grade ranking',
      'Basic analytics (Fees vs Expected)'
    ] 
  },
  { 
    id: 'PREMIUM', 
    name: 'Premium', 
    price: 10.99, 
    features: [
      'Everything in Standard',
      'Full Branding (Logo, Colors)',
      'Advanced Analytics Dashboard',
      'Export full reports (PDF/Excel)',
      'Mass parent messaging',
      'Admin activity logs'
    ] 
  },
];

export const SubscriptionGate: React.FC = () => {
  const { school, students, submitPayment, simulateAdminApproval, logout } = useSchool();
  
  const latestPayment = school?.paymentHistory && school.paymentHistory.length > 0 
    ? school.paymentHistory[school.paymentHistory.length - 1] 
    : null;

  const isPending = school?.subscriptionStatus === 'PENDING_APPROVAL';
  const isRejected = latestPayment?.status === 'REJECTED';

  const [step, setStep] = useState<'SELECT' | 'PENDING'>(isPending ? 'PENDING' : 'SELECT');
  
  const [selectedPlan, setSelectedPlan] = useState<PlanType>('STANDARD');
  const [studentCount, setStudentCount] = useState(students.length || 50); 
  const [paymentMethod, setPaymentMethod] = useState('ECOCASH');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (students.length > 0) setStudentCount(students.length);
  }, [students]);

  // If status changes externally (e.g. approved), parent component unmounts this.
  // But if rejected, we want to stay here and show error.
  useEffect(() => {
    if (school?.subscriptionStatus === 'PENDING_APPROVAL') {
      setStep('PENDING');
    } else if (school?.subscriptionStatus === 'SUSPENDED' || latestPayment?.status === 'REJECTED') {
      setStep('SELECT');
    }
  }, [school?.subscriptionStatus, latestPayment]);

  // Clean up object URL
  useEffect(() => {
    return () => {
      if (proofPreviewUrl) URL.revokeObjectURL(proofPreviewUrl);
    };
  }, [proofPreviewUrl]);

  const calculateTotal = () => {
    const plan = PLANS.find(p => p.id === selectedPlan);
    return (plan ? plan.price * studentCount : 0).toFixed(2);
  };

  const validateFile = (file: File): string | null => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    if (!validTypes.includes(file.type)) return "Invalid file type. Please upload JPG, PNG or PDF.";
    if (file.size > 5 * 1024 * 1024) return "File size too large. Max 5MB.";
    return null;
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      const error = validateFile(file);
      if (error) {
        setValidationError(error);
        setProofFile(null);
        setProofPreviewUrl(null);
      } else {
        setValidationError(null);
        setProofFile(file);
        if (file.type.startsWith('image/')) {
            setProofPreviewUrl(URL.createObjectURL(file));
        } else {
            setProofPreviewUrl(null);
        }
      }
    }
  };

  const handleUpload = async () => {
    if (!proofFile) return;
    setIsSubmitting(true);
    try {
      await submitPayment(
        selectedPlan,
        studentCount,
        parseFloat(calculateTotal()),
        paymentMethod,
        proofFile
      );
      setStep('PENDING');
    } catch (e) {
      console.error(e);
      setValidationError("Failed to submit payment. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (step === 'PENDING') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-xl border border-slate-100 p-8 text-center animate-in zoom-in-95 duration-300">
          <div className="w-16 h-16 bg-yellow-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <Clock className="w-8 h-8 text-yellow-600 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold text-slate-800 mb-2">Payment Under Review</h2>
          <p className="text-slate-500 mb-6">
            We are verifying your payment for the <strong>{latestPayment?.plan || selectedPlan}</strong> plan.
            <br/>
            <span className="text-xs text-slate-400">Ref: {latestPayment?.id}</span>
          </p>

          <div className="bg-slate-50 rounded-lg p-4 mb-6 border border-slate-100 text-left">
            <h4 className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">Submitted Details</h4>
            <div className="space-y-2 text-sm">
               <div className="flex justify-between">
                 <span className="text-slate-600">Amount</span>
                 <span className="font-medium text-slate-900">${latestPayment?.totalAmount.toFixed(2)}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-slate-600">Method</span>
                 <span className="font-medium text-slate-900">{latestPayment?.method}</span>
               </div>
               <div className="flex justify-between">
                 <span className="text-slate-600">Date</span>
                 <span className="font-medium text-slate-900">{latestPayment ? new Date(latestPayment.date).toLocaleDateString() : '-'}</span>
               </div>
            </div>
          </div>

          <div className="space-y-3">
            <a href="https://wa.me/263778776443" target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 w-full py-2 bg-green-50 text-green-700 rounded-lg font-medium hover:bg-green-100 transition-colors">
              <Phone className="w-4 h-4" /> Speed up on WhatsApp
            </a>
            
            <Button onClick={logout} variant="secondary" className="w-full">
              Sign Out
            </Button>
          </div>
          
          <div className="pt-8 mt-4 border-t border-slate-100">
             <button 
                onClick={simulateAdminApproval}
                className="text-xs text-slate-300 hover:text-blue-600 transition-colors"
              >
                [Dev: Simulate Approval]
              </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center justify-between mb-8">
           <div>
             <h1 className="text-2xl font-bold text-slate-900">Subscription & Billing</h1>
             <p className="text-slate-500">Secure your access to LearnTrack</p>
           </div>
           <button onClick={logout} className="text-sm text-red-600 hover:underline">Log Out</button>
        </div>

        {isRejected && (
          <div className="mb-8 bg-red-50 border border-red-100 rounded-xl p-4 flex items-start gap-3 animate-in slide-in-from-top-2">
            <XCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-red-800">Previous Payment Rejected</h3>
              <p className="text-sm text-red-700 mt-1">
                 {latestPayment?.rejectionReason ? `Reason: "${latestPayment.rejectionReason}"` : "Your proof could not be verified. Please verify details and try again."}
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left: Plan Selection */}
          <div className="lg:col-span-2 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {PLANS.map((plan) => (
                <div 
                  key={plan.id}
                  onClick={() => setSelectedPlan(plan.id as PlanType)}
                  className={`cursor-pointer rounded-xl p-5 border-2 transition-all relative ${selectedPlan === plan.id ? 'border-blue-600 bg-blue-50 ring-1 ring-blue-600 shadow-md' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                >
                  {selectedPlan === plan.id && (
                    <div className="absolute top-2 right-2 text-blue-600">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                  )}
                  <h3 className="font-bold text-slate-800">{plan.name}</h3>
                  <div className="mt-2 mb-4">
                    <span className="text-2xl font-bold text-slate-900">${plan.price}</span>
                    <span className="text-xs text-slate-500"> / student / term</span>
                  </div>
                  <ul className="space-y-2">
                    {plan.features.map((f, i) => (
                      <li key={i} className="text-xs text-slate-600 flex items-start gap-1.5">
                        <CheckCircle className="w-3.5 h-3.5 text-green-600 shrink-0 mt-0.5" />
                        <span className="leading-tight">{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* Calculator */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-4 text-sm uppercase tracking-wide">1. Billing Details</h3>
              <div className="flex items-center gap-6">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Number of Students</label>
                  <input 
                    type="number" 
                    min="1"
                    value={studentCount}
                    onChange={(e) => setStudentCount(parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                  />
                  <p className="text-xs text-slate-400 mt-1">Updates automatically from student list</p>
                </div>
                <div className="text-right bg-slate-50 px-6 py-3 rounded-lg border border-slate-100">
                  <div className="text-xs text-slate-500 uppercase font-semibold">Total Due</div>
                  <div className="text-3xl font-bold text-slate-900 tracking-tight">${calculateTotal()}</div>
                </div>
              </div>
            </div>
            
            {/* Payment Methods */}
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <h3 className="font-semibold text-slate-800 mb-4 text-sm uppercase tracking-wide">2. Select Payment Method</h3>
              <div className="space-y-3">
                <MethodOption 
                  id="ECOCASH" 
                  name="EcoCash" 
                  detail="Send to 077 877 6443 (LearnTrack)" 
                  selected={paymentMethod === 'ECOCASH'} 
                  onSelect={() => setPaymentMethod('ECOCASH')}
                  extraAction={
                    <a href="https://wa.me/263778776443" target="_blank" rel="noreferrer" className="text-xs text-green-600 font-bold hover:underline flex items-center gap-1 mt-1">
                      <ExternalLink className="w-3 h-3" /> Pay & Verify on WhatsApp
                    </a>
                  }
                />
                <MethodOption 
                  id="INNBUCKS" 
                  name="InnBucks" 
                  detail="Account: 0778776443" 
                  selected={paymentMethod === 'INNBUCKS'} 
                  onSelect={() => setPaymentMethod('INNBUCKS')} 
                />
                <MethodOption 
                  id="NOSTRO" 
                  name="NMB Nostro" 
                  detail="Account: 09240013102001" 
                  selected={paymentMethod === 'NOSTRO'} 
                  onSelect={() => setPaymentMethod('NOSTRO')} 
                />
              </div>
            </div>
          </div>

          {/* Right: Upload Proof */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-lg sticky top-6">
              <h3 className="font-semibold text-slate-800 mb-4 text-sm uppercase tracking-wide">3. Confirm Payment</h3>
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-lg flex flex-col items-center justify-center text-center cursor-pointer transition-colors overflow-hidden relative ${
                    proofFile ? 'border-green-500 bg-green-50' : validationError ? 'border-red-300 bg-red-50' : 'border-slate-300 hover:bg-slate-50'
                }`}
                style={{ minHeight: '200px' }}
              >
                {proofPreviewUrl ? (
                    <div className="relative w-full h-full group">
                        <img src={proofPreviewUrl} alt="Preview" className="w-full h-full object-cover max-h-[250px]" />
                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="text-white text-sm font-medium">Click to replace</span>
                        </div>
                    </div>
                ) : proofFile ? (
                  <div className="p-8">
                    <FileText className="w-10 h-10 text-green-600 mb-2 mx-auto" />
                    <span className="text-sm font-medium text-green-800 break-all px-2 block">{proofFile.name}</span>
                    <span className="text-xs text-green-600 mt-1 block">Click to replace</span>
                  </div>
                ) : (
                  <div className="p-8">
                    <Upload className={`w-10 h-10 mb-2 mx-auto ${validationError ? 'text-red-400' : 'text-slate-400'}`} />
                    <span className={`text-sm font-medium block ${validationError ? 'text-red-600' : 'text-slate-600'}`}>
                      {validationError || "Upload Proof of Payment"}
                    </span>
                    <span className={`text-xs mt-1 block ${validationError ? 'text-red-400' : 'text-slate-400'}`}>
                      Screenshot or PDF (Max 5MB)
                    </span>
                  </div>
                )}
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  accept="image/*,application/pdf"
                  className="hidden" 
                  onChange={handleFileSelect}
                />
              </div>

              <div className="mt-6 space-y-4">
                 <div className="flex justify-between text-sm border-b border-slate-100 pb-2">
                   <span className="text-slate-500">Selected Plan</span>
                   <span className="font-medium text-slate-900">{PLANS.find(p => p.id === selectedPlan)?.name}</span>
                 </div>
                 <div className="flex justify-between text-sm border-b border-slate-100 pb-2">
                   <span className="text-slate-500">Student Count</span>
                   <span className="font-medium text-slate-900">{studentCount}</span>
                 </div>
                 <div className="flex justify-between items-center pt-2">
                   <span className="font-bold text-slate-800">Total Payable</span>
                   <span className="text-xl font-bold text-blue-600">${calculateTotal()}</span>
                 </div>
              </div>

              <Button 
                onClick={handleUpload} 
                className="w-full mt-6"
                disabled={!proofFile || studentCount < 1}
                isLoading={isSubmitting}
              >
                Submit for Approval
              </Button>
              
              <p className="text-xs text-slate-400 text-center mt-3 leading-relaxed">
                By submitting, you confirm the details are correct. 
                Approvals are processed manually 8am-5pm.
              </p>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

const MethodOption: React.FC<{ id: string; name: string; detail: string; selected: boolean; onSelect: () => void; extraAction?: React.ReactNode }> = ({ id, name, detail, selected, onSelect, extraAction }) => (
  <label className={`flex items-center gap-3 p-3 border rounded-lg cursor-pointer transition-colors ${selected ? 'border-blue-500 bg-blue-50/50' : 'border-slate-200 hover:bg-slate-50'}`}>
    <input type="radio" name="method" checked={selected} onChange={onSelect} className="w-4 h-4 text-blue-600" />
    <div className="flex-1">
      <div className={`font-medium ${selected ? 'text-blue-900' : 'text-slate-800'}`}>{name}</div>
      <div className={`text-sm ${selected ? 'text-blue-700' : 'text-slate-500'}`}>{detail}</div>
      {selected && extraAction}
    </div>
  </label>
);
