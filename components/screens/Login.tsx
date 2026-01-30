
import React, { useState } from 'react';
import { useSchool } from '../SchoolContext';
import { Button } from '../Button';
import { GraduationCap, AlertCircle, ArrowRight, UserCircle, ArrowLeft } from 'lucide-react';

interface LoginProps {
  onGoToParent: () => void;
  onBack: () => void;
}

export const Login: React.FC<LoginProps> = ({ onGoToParent, onBack }) => {
  const { login, school } = useSchool();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please enter both email and password.");
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      // Small artificial delay to prevent timing attacks and simulate network
      await new Promise(resolve => setTimeout(resolve, 600));
      await login(email, password);
    } catch (err: any) {
      setError(err.message || "Login failed.");
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 relative">
      
      {/* Back Button */}
      <button 
        onClick={onBack}
        className="absolute top-4 left-4 md:top-8 md:left-8 flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium text-sm bg-white/50 px-3 py-2 rounded-lg hover:bg-white"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Home
      </button>

      <div className="max-w-md w-full">
        
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center p-4 bg-white rounded-2xl shadow-sm border border-slate-100 mb-4">
            {school?.logoUrl ? (
              <img src={school.logoUrl} alt="Logo" className="w-12 h-12 object-contain" />
            ) : (
              <GraduationCap className="w-10 h-10" style={{ color: school?.primaryColor || '#2563EB' }} />
            )}
          </div>
          <h1 className="text-2xl font-bold text-slate-900">{school?.name || 'School Admin'}</h1>
          <p className="text-slate-500 mt-2 text-sm">Sign in to manage operations</p>
        </div>

        {/* Login Card */}
        <div className="bg-white rounded-xl shadow-lg border border-slate-100 overflow-hidden">
          <form onSubmit={handleSubmit} className="p-8 space-y-5">
            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg flex items-center gap-2 border border-red-100 animate-in slide-in-from-top-1">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="admin@school.edu"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-slate-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                placeholder="••••••••"
              />
            </div>

            <Button 
              type="submit" 
              className="w-full" 
              isLoading={isLoading}
              style={school?.primaryColor ? { backgroundColor: school.primaryColor } : undefined}
            >
              Sign In <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
            
            <div className="text-center pt-2">
              <a href="#" className="text-xs text-slate-400 hover:text-slate-600" onClick={(e) => e.preventDefault()}>
                Forgot your password?
              </a>
            </div>
          </form>

          {/* Parent Portal Link */}
          <div className="bg-slate-50 border-t border-slate-100 p-4 text-center">
            <button 
              onClick={onGoToParent}
              className="text-sm font-medium text-slate-600 hover:text-blue-600 flex items-center justify-center gap-2 w-full py-2"
            >
              <UserCircle className="w-4 h-4" />
              Access Parent Portal
            </button>
          </div>
        </div>
        
        <div className="mt-8 text-center text-xs text-slate-400">
          <p>Secure login provided by LearnTrack.</p>
        </div>

      </div>
    </div>
  );
};
