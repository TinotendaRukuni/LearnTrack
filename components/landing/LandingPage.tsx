
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  CheckCircle, Zap, Users, ArrowRight, LayoutDashboard, 
  ScanLine, CreditCard, GraduationCap, Menu, X, 
  Mail, Phone, MapPin, ChevronRight, ShieldCheck 
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLogin: () => void;
}

// Fix for type errors on motion.div props
const MotionDiv = motion.div as any;

export const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted, onLogin }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const scrollToSection = (id: string) => {
    setIsMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans overflow-x-hidden selection:bg-emerald-200">
      
      {/* ----------------------------
          HEADER
      ---------------------------- */}
      <header className="fixed w-full z-50 top-0 left-0 bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all duration-300">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <div className="w-10 h-10 bg-emerald-600 rounded-lg flex items-center justify-center text-white shadow-emerald-200 shadow-lg">
              <GraduationCap className="w-6 h-6" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900">LearnTrack</span>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors">Home</button>
            <button onClick={() => scrollToSection('features')} className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors">Features</button>
            <button onClick={() => scrollToSection('pricing')} className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors">Pricing</button>
            <button onClick={() => scrollToSection('how-it-works')} className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors">How It Works</button>
            <button onClick={() => scrollToSection('contact')} className="text-sm font-medium text-slate-600 hover:text-emerald-600 transition-colors">Contact</button>
          </nav>

          {/* Desktop Buttons */}
          <div className="hidden md:flex items-center gap-4">
            <button 
              onClick={onLogin}
              className="text-sm font-bold text-slate-700 hover:text-emerald-700 transition-colors px-4 py-2"
            >
              Login
            </button>
            <button 
              onClick={onGetStarted}
              className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold px-6 py-2.5 rounded-full transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              Register School
            </button>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="md:hidden p-2 text-slate-600 hover:bg-slate-100 rounded-lg"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-20 left-0 w-full bg-white border-b border-slate-200 shadow-xl p-6 flex flex-col gap-4 animate-in slide-in-from-top-5">
            <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} className="text-left py-2 font-medium text-slate-700">Home</button>
            <button onClick={() => scrollToSection('features')} className="text-left py-2 font-medium text-slate-700">Features</button>
            <button onClick={() => scrollToSection('pricing')} className="text-left py-2 font-medium text-slate-700">Pricing</button>
            <button onClick={() => scrollToSection('how-it-works')} className="text-left py-2 font-medium text-slate-700">How It Works</button>
            <button onClick={() => scrollToSection('contact')} className="text-left py-2 font-medium text-slate-700">Contact</button>
            <div className="h-px bg-slate-100 my-2"></div>
            <button onClick={onLogin} className="w-full py-3 font-bold text-slate-700 border border-slate-200 rounded-xl hover:bg-slate-50">Login</button>
            <button onClick={onGetStarted} className="w-full py-3 font-bold text-white bg-emerald-600 rounded-xl hover:bg-emerald-700">Register School</button>
          </div>
        )}
      </header>

      {/* ----------------------------
          HERO SECTION
      ---------------------------- */}
      <section className="relative pt-32 pb-20 lg:pt-48 lg:pb-32 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <MotionDiv 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-8 relative z-10"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100/50 border border-emerald-200 text-emerald-700 text-xs font-bold uppercase tracking-wider">
              <Zap className="w-3 h-3" /> AI-Powered School Management
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-slate-900 leading-[1.1]">
              Manage your school with <span className="text-emerald-600">intelligence</span>, not paperwork.
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed max-w-lg">
              Automate grading, track fees instantly, and connect with parents using our low-bandwidth, AI-first platform designed for modern schools.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                onClick={onGetStarted}
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-lg px-8 py-4 rounded-xl shadow-lg shadow-emerald-600/20 transition-all transform hover:scale-105"
              >
                Register Your School <ArrowRight className="w-5 h-5" />
              </button>
              <button 
                onClick={() => scrollToSection('how-it-works')}
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 font-bold text-lg px-8 py-4 rounded-xl transition-all"
              >
                How it Works
              </button>
            </div>

            <div className="flex items-center gap-4 text-sm text-slate-500 pt-4">
              <div className="flex -space-x-2">
                 {[1,2,3].map(i => (
                   <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold overflow-hidden">
                     <img src={`https://i.pravatar.cc/100?img=${i + 10}`} alt="" className="w-full h-full object-cover" />
                   </div>
                 ))}
              </div>
              <p>Trusted by forward-thinking administrators.</p>
            </div>
          </MotionDiv>

          {/* FLOATING IMAGE / HERO VISUAL (PRESERVED) */}
          <MotionDiv 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-300/30 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDuration: '4s' }}></div>
            <div className="absolute bottom-0 left-10 w-72 h-72 bg-blue-300/20 rounded-full blur-3xl -z-10 animate-pulse" style={{ animationDuration: '6s' }}></div>

            <MotionDiv
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
              className="relative z-10"
            >
               <div className="relative rounded-3xl overflow-hidden shadow-2xl border-8 border-white">
                  <img 
                    src="https://images.unsplash.com/photo-1577896851231-70ef18881754?q=80&w=2000&auto=format&fit=crop" 
                    alt="Students in classroom" 
                    className="w-full h-auto object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent"></div>
                  
                  <div className="absolute bottom-6 left-6 text-white max-w-xs">
                    <div className="font-bold text-lg">Empowering Education</div>
                    <div className="text-sm opacity-90">Streamlining operations for better learning outcomes.</div>
                  </div>
               </div>
            </MotionDiv>

            {/* Floating Context Card - Top Left */}
            <MotionDiv 
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="absolute -top-6 -left-6 md:top-10 md:-left-12 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/50 max-w-[180px]"
            >
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                  <ScanLine className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-500">SCANNING</div>
                  <div className="text-sm font-bold text-slate-900">Processing...</div>
                </div>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500 w-2/3 animate-[pulse_2s_infinite]"></div>
              </div>
            </MotionDiv>

            {/* Floating Context Card - Bottom Right */}
            <MotionDiv 
              animate={{ y: [0, -12, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
              className="absolute -bottom-10 -right-4 md:bottom-10 md:-right-8 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-white/50"
            >
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="text-xs font-bold text-slate-400 uppercase">Paid</div>
                  <div className="text-xl font-bold text-emerald-600">85%</div>
                </div>
                <div className="w-px h-8 bg-slate-200"></div>
                <div className="text-center">
                   <div className="text-xs font-bold text-slate-400 uppercase">Owing</div>
                   <div className="text-xl font-bold text-red-500">15%</div>
                </div>
              </div>
            </MotionDiv>
          </MotionDiv>
        </div>
      </section>

      {/* ----------------------------
          FEATURES SECTION
      ---------------------------- */}
      <div id="features">
        <FeatureSection 
          direction="ltr"
          badge="Smart Digitization"
          title="Turn Paper into Data in Seconds"
          description="Stop typing manually. Upload a photo of student results or payment slips, and our AI instantly extracts the data with 99% accuracy."
          visual={
            <div className="w-full h-64 md:h-80 bg-slate-100 rounded-2xl border border-slate-200 flex items-center justify-center relative overflow-hidden group shadow-lg">
               <img 
                 src="https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=2000&auto=format&fit=crop" 
                 alt="Students studying" 
                 className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
               />
               <div className="absolute inset-0 bg-emerald-900/10 group-hover:bg-transparent transition-colors"></div>
               <div className="absolute top-0 left-0 w-full h-full">
                  <div className="w-full h-1 bg-emerald-400 shadow-[0_0_20px_rgba(52,211,153,0.8)] animate-[scan_3s_linear_infinite] opacity-80"></div>
               </div>
               <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/80 to-transparent">
                  <div className="flex items-center gap-2 text-white/90 text-sm font-medium">
                     <ScanLine className="w-4 h-4 animate-pulse" />
                     <span>Analyzing handwriting...</span>
                  </div>
               </div>
            </div>
          }
          features={['Recognizes handwriting', 'Validates against student IDs', 'Works with low-quality phone cameras']}
        />

        <FeatureSection 
          direction="rtl"
          badge="Financial Control"
          title="Track Every Cent, Automatically"
          description="Monitor school fees in real-time. See who paid, who owes, and generate reports instantly. Secure, tamper-proof, and audit-ready."
          visual={
            <div className="w-full h-64 md:h-80 bg-white rounded-2xl border border-slate-200 shadow-xl p-6 relative">
              <div className="flex justify-between items-center mb-6">
                <div className="h-4 w-24 bg-slate-100 rounded"></div>
                <div className="h-8 w-8 bg-emerald-100 rounded-full flex items-center justify-center">
                   <CreditCard className="w-4 h-4 text-emerald-600" />
                </div>
              </div>
              <div className="space-y-4">
                {[1,2,3].map(i => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-slate-200 overflow-hidden">
                         <img src={`https://i.pravatar.cc/100?img=${i + 20}`} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div className="space-y-1">
                        <div className="h-3 w-20 bg-slate-300 rounded"></div>
                        <div className="h-2 w-12 bg-slate-200 rounded"></div>
                      </div>
                    </div>
                    <div className="h-6 w-16 bg-emerald-100 rounded text-emerald-700 text-xs font-bold flex items-center justify-center">PAID</div>
                  </div>
                ))}
                <div className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-100">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-red-200 flex items-center justify-center text-red-400 font-bold text-xs">JD</div>
                      <div className="space-y-1">
                        <div className="h-3 w-20 bg-red-300 rounded"></div>
                        <div className="h-2 w-12 bg-red-200 rounded"></div>
                      </div>
                    </div>
                    <div className="h-6 w-16 bg-white rounded border border-red-200 text-red-600 text-xs font-bold flex items-center justify-center">OWING</div>
                </div>
              </div>
            </div>
          }
          features={['Real-time debtor lists', 'Automated payment reminders', 'Nostro & EcoCash support']}
        />

        <FeatureSection 
          direction="ltr"
          badge="Parent Connection"
          title="Give Parents Secure Access"
          description="Reduce office foot traffic. Parents can view report cards and fee balances instantly using just their child's Student ID. No passwords to forget."
          visual={
            <div className="w-full h-64 md:h-80 bg-slate-900 rounded-2xl shadow-2xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-emerald-500 to-purple-500"></div>
               <GraduationCap className="w-12 h-12 text-white mb-4" />
               <h4 className="text-white font-bold text-xl mb-1">Parent Portal</h4>
               <p className="text-slate-400 text-sm mb-6">Enter Student ID to view report</p>
               <div className="w-full max-w-[200px] bg-slate-800 rounded-lg h-10 flex items-center px-3 mb-2 border border-slate-700">
                 <span className="text-slate-500 text-xs mr-2">ID:</span>
                 <div className="h-4 w-20 bg-slate-600 rounded animate-pulse"></div>
               </div>
               <div className="w-full max-w-[200px] bg-emerald-600 rounded-lg h-10"></div>
            </div>
          }
          features={['Mobile-friendly view', 'Read-only secure access', 'Downloadable PDF reports']}
        />
      </div>

      {/* ----------------------------
          HOW IT WORKS SECTION
      ---------------------------- */}
      <section id="how-it-works" className="py-24 px-6 bg-white relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">How It Works</h2>
            <p className="text-slate-600 max-w-2xl mx-auto text-lg">Get your school up and running in less than 10 minutes.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <StepCard number="1" title="Register" desc="Create your school admin account in 2 minutes." icon={<LayoutDashboard />} />
            <StepCard number="2" title="Upload" desc="Scan spreadsheets or paper records via camera." icon={<ScanLine />} />
            <StepCard number="3" title="Analyze" desc="AI validates and organizes data automatically." icon={<Zap />} />
            <StepCard number="4" title="Publish" desc="Parents access reports instantly via portal." icon={<Users />} />
          </div>
        </div>
      </section>

      {/* ----------------------------
          PRICING SECTION
      ---------------------------- */}
      <section id="pricing" className="py-24 px-6 bg-slate-50 border-t border-slate-200">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
             <div className="inline-block px-3 py-1 bg-emerald-100 rounded-full text-emerald-700 text-xs font-bold uppercase tracking-wider mb-4">
               Flexible Plans
             </div>
             <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Pricing for Every School</h2>
             <p className="text-slate-600 max-w-2xl mx-auto text-lg">Choose the right plan for your institution. No hidden fees.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            
            {/* Basic Plan */}
            <PricingCard 
              name="Basic"
              price="1.99"
              features={[
                'Student profile management',
                'Excel upload (results + fees)',
                'Manual grading entry',
                'Parent portal (School Link)',
                'Fees balance indicators'
              ]}
              cta="Get Started"
              onCta={onGetStarted}
            />

            {/* Standard Plan (Popular) */}
            <PricingCard 
              name="Standard"
              price="4.99"
              isPopular
              features={[
                'Everything in Basic',
                'AI extraction from images',
                'Custom grading symbols',
                'Teacher comments',
                'Class & grade ranking',
                'Basic fees analytics'
              ]}
              cta="Choose Standard"
              onCta={onGetStarted}
            />

            {/* Premium Plan */}
            <PricingCard 
              name="Premium"
              price="10.99"
              features={[
                'Everything in Standard',
                'Full Branding (Logo, Colors)',
                'Advanced Analytics Dashboard',
                'Export full reports (PDF)',
                'Mass parent messaging',
                'Admin audit logs'
              ]}
              cta="Go Premium"
              onCta={onGetStarted}
            />

          </div>
        </div>
      </section>

      {/* ----------------------------
          CONTACT SECTION
      ---------------------------- */}
      <section id="contact" className="py-24 px-6 bg-white border-t border-slate-200">
         <div className="max-w-4xl mx-auto bg-slate-900 rounded-3xl p-8 md:p-12 text-center text-white relative overflow-hidden">
            {/* Abstract bg shapes */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl -z-0"></div>
            <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl -z-0"></div>
            
            <div className="relative z-10">
              <h2 className="text-3xl font-bold mb-4">Ready to modernize your school?</h2>
              <p className="text-slate-300 text-lg mb-8 max-w-xl mx-auto">
                Join hundreds of schools using LearnTrack to save time, reduce errors, and improve parent communication.
              </p>
              
              <div className="flex flex-col sm:flex-row justify-center gap-6 mb-12">
                 <button 
                   onClick={onGetStarted}
                   className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-8 rounded-xl transition-colors shadow-lg shadow-emerald-900/50"
                 >
                   Register Now
                 </button>
                 <button className="bg-white/10 hover:bg-white/20 text-white font-bold py-3 px-8 rounded-xl transition-colors backdrop-blur-sm border border-white/10">
                   Schedule Demo
                 </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-slate-400 border-t border-white/10 pt-8">
                 <div className="flex flex-col items-center gap-2">
                    <Mail className="w-5 h-5 text-emerald-400" />
                    <span>support@learntrack.co.zw</span>
                 </div>
                 <div className="flex flex-col items-center gap-2">
                    <Phone className="w-5 h-5 text-emerald-400" />
                    <span>+263 77 123 4567</span>
                 </div>
                 <div className="flex flex-col items-center gap-2">
                    <MapPin className="w-5 h-5 text-emerald-400" />
                    <span>Harare, Zimbabwe</span>
                 </div>
              </div>
            </div>
         </div>
      </section>

      {/* ----------------------------
          FOOTER
      ---------------------------- */}
      <footer className="bg-slate-50 border-t border-slate-200 pt-16 pb-8 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
             
             {/* Product Column */}
             <div>
                <h4 className="font-bold text-slate-900 mb-6">Product</h4>
                <ul className="space-y-3 text-sm text-slate-500">
                   <li><button onClick={() => scrollToSection('features')} className="hover:text-emerald-600 transition-colors">Features</button></li>
                   <li><button onClick={() => scrollToSection('pricing')} className="hover:text-emerald-600 transition-colors">Pricing</button></li>
                   <li><button onClick={() => scrollToSection('how-it-works')} className="hover:text-emerald-600 transition-colors">How It Works</button></li>
                   <li><button className="hover:text-emerald-600 transition-colors">Parent Portal</button></li>
                   <li><button className="hover:text-emerald-600 transition-colors">Success Stories</button></li>
                </ul>
             </div>

             {/* Company Column */}
             <div>
                <h4 className="font-bold text-slate-900 mb-6">Company</h4>
                <ul className="space-y-3 text-sm text-slate-500">
                   <li><a href="#" className="hover:text-emerald-600 transition-colors">About Us</a></li>
                   <li><a href="#" className="hover:text-emerald-600 transition-colors">Careers</a></li>
                   <li><a href="#" className="hover:text-emerald-600 transition-colors">Press</a></li>
                   <li><button onClick={() => scrollToSection('contact')} className="hover:text-emerald-600 transition-colors">Contact Us</button></li>
                   <li><a href="#" className="hover:text-emerald-600 transition-colors">Support Center</a></li>
                </ul>
             </div>

             {/* Legal Column */}
             <div>
                <h4 className="font-bold text-slate-900 mb-6">Legal</h4>
                <ul className="space-y-3 text-sm text-slate-500">
                   <li><a href="#" className="hover:text-emerald-600 transition-colors">Privacy Policy</a></li>
                   <li><a href="#" className="hover:text-emerald-600 transition-colors">Terms of Service</a></li>
                   <li><a href="#" className="hover:text-emerald-600 transition-colors">Data Protection</a></li>
                   <li><a href="#" className="hover:text-emerald-600 transition-colors">Security</a></li>
                </ul>
             </div>

             {/* Contact Info Column */}
             <div>
                <h4 className="font-bold text-slate-900 mb-6">Contact</h4>
                <div className="space-y-4 text-sm text-slate-500">
                   <div className="flex gap-3">
                      <Mail className="w-5 h-5 text-slate-400 shrink-0" />
                      <span>hello@learntrack.co.zw</span>
                   </div>
                   <div className="flex gap-3">
                      <Phone className="w-5 h-5 text-slate-400 shrink-0" />
                      <span>+263 77 877 6443</span>
                   </div>
                   <div className="flex gap-3">
                      <MapPin className="w-5 h-5 text-slate-400 shrink-0" />
                      <span>Innovation Hub, Harare, Zimbabwe</span>
                   </div>
                </div>
             </div>
          </div>

          <div className="border-t border-slate-200 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
             <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-slate-800 rounded flex items-center justify-center text-white">
                  <GraduationCap className="w-4 h-4" />
                </div>
                <span className="font-bold text-slate-800 text-sm">LearnTrack</span>
                <span className="text-slate-400 text-xs ml-2">© 2026 LearnTrack. All rights reserved.</span>
             </div>
             <div className="text-xs font-medium text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-100">
                Built for African schools 🌍
             </div>
          </div>
        </div>
      </footer>

    </div>
  );
};

// --- Sub-Components ---

const FeatureSection: React.FC<{ 
  direction: 'ltr' | 'rtl'; 
  badge: string; 
  title: string; 
  description: string; 
  visual: React.ReactNode;
  features: string[];
}> = ({ direction, badge, title, description, visual, features }) => {
  return (
    <section className="py-20 px-6 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className={`flex flex-col lg:flex-row items-center gap-16 ${direction === 'rtl' ? 'lg:flex-row-reverse' : ''}`}>
          
          {/* Text Side */}
          <MotionDiv 
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="flex-1 space-y-6"
          >
            <div className="inline-block px-3 py-1 bg-slate-100 rounded-full text-slate-600 text-xs font-bold uppercase tracking-wider">
              {badge}
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900">{title}</h2>
            <p className="text-lg text-slate-600 leading-relaxed">{description}</p>
            <ul className="space-y-3 pt-2">
              {features.map((f, i) => (
                <li key={i} className="flex items-center gap-3 text-slate-700 font-medium">
                  <div className="p-0.5 rounded-full bg-emerald-100 text-emerald-600">
                     <CheckCircle className="w-4 h-4" />
                  </div>
                  {f}
                </li>
              ))}
            </ul>
          </MotionDiv>

          {/* Visual Side */}
          <MotionDiv 
             initial={{ opacity: 0, scale: 0.95 }}
             whileInView={{ opacity: 1, scale: 1 }}
             viewport={{ once: true }}
             transition={{ duration: 0.7, delay: 0.2 }}
             className="flex-1 w-full"
          >
            {visual}
          </MotionDiv>

        </div>
      </div>
    </section>
  );
};

const StepCard: React.FC<{ number: string; title: string; desc: string; icon: any }> = ({ number, title, desc, icon }) => (
  <div className="bg-slate-50 rounded-xl p-6 border border-slate-100 hover:border-emerald-200 hover:bg-white hover:shadow-lg transition-all group text-left">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-white rounded-lg shadow-sm text-slate-400 group-hover:text-emerald-600 transition-colors border border-slate-100">
        {icon}
      </div>
      <span className="text-4xl font-bold text-slate-200 group-hover:text-emerald-100 transition-colors">{number}</span>
    </div>
    <h3 className="font-bold text-slate-900 text-lg mb-2">{title}</h3>
    <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
  </div>
);

const PricingCard: React.FC<{ 
  name: string; 
  price: string; 
  features: string[]; 
  isPopular?: boolean; 
  cta: string;
  onCta: () => void;
}> = ({ name, price, features, isPopular, cta, onCta }) => (
  <div className={`rounded-2xl p-8 flex flex-col transition-all ${isPopular ? 'bg-white shadow-xl border-2 border-emerald-500 relative transform md:-translate-y-2' : 'bg-white border border-slate-200 shadow-sm hover:shadow-md'}`}>
    {isPopular && (
      <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-emerald-500 text-white px-4 py-1 rounded-full text-xs font-bold uppercase tracking-wide shadow-sm">
        Most Popular
      </div>
    )}
    <div className="mb-6">
       <h3 className="text-lg font-bold text-slate-900">{name}</h3>
       <div className="mt-2 flex items-baseline gap-1">
          <span className="text-4xl font-bold text-slate-900">${price}</span>
          <span className="text-sm text-slate-500 font-medium">/ student / term</span>
       </div>
    </div>
    <ul className="space-y-4 mb-8 flex-1">
       {features.map((f, i) => (
         <li key={i} className="flex items-start gap-3 text-sm text-slate-600">
            <CheckCircle className={`w-5 h-5 shrink-0 ${isPopular ? 'text-emerald-500' : 'text-slate-400'}`} />
            <span className="leading-tight">{f}</span>
         </li>
       ))}
    </ul>
    <button 
      onClick={onCta}
      className={`w-full py-3 px-4 rounded-xl font-bold text-sm transition-colors flex items-center justify-center gap-2 ${isPopular ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-lg shadow-emerald-200' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
    >
      {cta} {isPopular && <ArrowRight className="w-4 h-4" />}
    </button>
  </div>
);
