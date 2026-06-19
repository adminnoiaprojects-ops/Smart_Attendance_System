import React from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@mui/material'
import { Camera, BarChart3, BrainCircuit, ShieldCheck, PlayCircle, ArrowRight, Twitter, Linkedin } from 'lucide-react'

const features = [
  { icon: Camera, title: 'Face Recognition', desc: 'Lightning-fast 3D facial biometric scanning with 99.9% accuracy.' },
  { icon: BarChart3, title: 'Real-Time Reports', desc: 'Instant attendance syncing and beautiful analytics dashboards.' },
  { icon: BrainCircuit, title: 'AI Analytics', desc: 'Identify patterns, predict absenteeism, and get smart insights.' },
  { icon: ShieldCheck, title: 'Secure Authentication', desc: 'Enterprise-grade security with encrypted biometric data storage.' }
]

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 overflow-hidden">
      {/* Navbar */}
      <nav className="fixed w-full z-50 glass-panel border-b-0 rounded-none bg-white/70">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center text-white font-bold shadow-lg shadow-purple-500/30">
              <Camera size={20} />
            </div>
            <span className="text-xl font-bold text-gray-800 tracking-tight">SmartAttend<span className="text-purple-600">.ai</span></span>
          </div>
          
          <div className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
            <a href="#" className="hover:text-purple-600 transition-colors">Home</a>
            <a href="#features" className="hover:text-purple-600 transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-purple-600 transition-colors">How It Works</a>
            <a href="#about-us" className="hover:text-purple-600 transition-colors">About Us</a>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/auth">
              <Button variant="text" color="primary" className="font-semibold">Login</Button>
            </Link>
            <Link to="/admin">
              <Button variant="contained" color="primary" className="shadow-lg shadow-purple-500/30 rounded-xl px-6 py-2">
                Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="flex-grow pt-32 pb-20 relative">
        {/* Background Gradients */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-purple-400/20 rounded-full blur-[120px] -z-10" />
        <div className="absolute top-40 -right-20 w-[400px] h-[400px] bg-violet-400/20 rounded-full blur-[100px] -z-10" />

        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center">
          
          {/* Hero Content */}
          <div className="space-y-8 relative z-10">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-medium border border-purple-200">
              <BrainCircuit size={16} />
              <span>Gemini AI Integration Active</span>
            </div>
            
            <h1 className="text-5xl lg:text-7xl font-extrabold text-gray-900 leading-[1.1] tracking-tight">
              Automate Attendance with <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-violet-500">
                AI Face Recognition
              </span>
            </h1>
            
            <p className="text-lg text-gray-600 max-w-xl leading-relaxed">
              Secure, fast, and accurate attendance tracking system for schools, colleges, and modern organizations. Say goodbye to manual roll calls.
            </p>
            
            <div className="flex flex-wrap items-center gap-4 pt-4">
              <Link to="/attendance">
                <Button 
                  variant="contained" 
                  size="large" 
                  className="bg-gradient-primary rounded-xl px-8 py-3.5 shadow-xl shadow-purple-500/30 flex gap-2 items-center"
                >
                  Get Started <ArrowRight size={18} />
                </Button>
              </Link>
              <a href="https://www.youtube.com/watch?v=dQw4w9WgXcQ" target="_blank" rel="noreferrer">
                <Button 
                  variant="outlined" 
                  size="large" 
                  color="primary"
                  className="rounded-xl px-8 py-3.5 border-2 hover:bg-purple-50 flex gap-2 items-center bg-white"
                >
                  <PlayCircle size={20} /> Watch Demo
                </Button>
              </a>
            </div>
          </div>

          {/* Hero Illustration / Visuals */}
          <div className="relative z-10 flex justify-center">
            <div className="relative w-full max-w-md aspect-[4/5] rounded-[2.5rem] p-4 glass-card overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-violet-100/50 -z-10" />
              
              {/* Mock AI Scanning Interface */}
              <div className="w-full h-full rounded-[2rem] bg-gray-900 relative overflow-hidden shadow-2xl border border-gray-800">
                <img 
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=800" 
                  alt="Face Scanning" 
                  className="w-full h-full object-cover opacity-60"
                />
                
                {/* Scanning Overlay */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-64 h-64 border-2 border-green-400 rounded-xl relative shadow-[0_0_30px_rgba(74,222,128,0.3)]">
                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-green-400" />
                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-green-400" />
                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-green-400" />
                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-green-400" />
                    
                    {/* Scanning Line Animation Mock */}
                    <div className="absolute top-0 left-0 right-0 h-0.5 bg-green-400 shadow-[0_0_10px_#4ade80] animate-[scan_2s_ease-in-out_infinite]" />
                    
                    <style dangerouslySetInnerHTML={{__html: `
                      @keyframes scan {
                        0%, 100% { top: 5%; opacity: 0; }
                        10%, 90% { opacity: 1; }
                        50% { top: 95%; }
                      }
                    `}} />
                  </div>
                </div>

                {/* Floating UI Elements */}
                <div className="absolute bottom-6 left-6 right-6 p-4 glass-panel bg-white/10 border-white/20 text-white rounded-xl backdrop-blur-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center border border-green-500/50">
                      <ShieldCheck className="text-green-400" size={20} />
                    </div>
                    <div>
                      <p className="text-sm font-medium">Match Found: 98.2%</p>
                      <p className="text-xs text-gray-300">Identity Verified • Just now</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Features Section */}
      <section id="features" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Enterprise-Grade Architecture</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Built with React, Firebase, and Gemini AI to provide a seamless and highly scalable attendance management experience.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feat, i) => (
              <div key={i} className="p-8 rounded-3xl bg-gray-50 border border-gray-100 hover:shadow-xl hover:shadow-purple-500/10 transition-all group">
                <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feat.icon size={24} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feat.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feat.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-24 bg-slate-50 relative border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How SmartAttend Works</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">A streamlined 4-step process to automate your attendance tracking entirely.</p>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center relative">
              <div className="w-16 h-16 rounded-full bg-white border border-purple-200 text-purple-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/10 text-xl font-bold z-10 relative">1</div>
              <div className="hidden md:block absolute top-8 left-[60%] w-[80%] border-t-2 border-dashed border-gray-200"></div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Register Profile</h3>
              <p className="text-sm text-gray-600">Users sign up and securely register their 3D facial biometrics once.</p>
            </div>
            <div className="text-center relative">
              <div className="w-16 h-16 rounded-full bg-white border border-purple-200 text-purple-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/10 text-xl font-bold z-10 relative">2</div>
              <div className="hidden md:block absolute top-8 left-[60%] w-[80%] border-t-2 border-dashed border-gray-200"></div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Live Kiosk</h3>
              <p className="text-sm text-gray-600">A live camera feed runs at the entrance of your facility or classroom.</p>
            </div>
            <div className="text-center relative">
              <div className="w-16 h-16 rounded-full bg-white border border-purple-200 text-purple-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/10 text-xl font-bold z-10 relative">3</div>
              <div className="hidden md:block absolute top-8 left-[60%] w-[80%] border-t-2 border-dashed border-gray-200"></div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">AI Verification</h3>
              <p className="text-sm text-gray-600">Advanced AI instantly identifies and authenticates individuals in milliseconds.</p>
            </div>
            <div className="text-center relative">
              <div className="w-16 h-16 rounded-full bg-white border border-purple-200 text-purple-600 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-purple-500/10 text-xl font-bold z-10 relative">4</div>
              <h3 className="text-lg font-bold text-gray-900 mb-2">Analytics</h3>
              <p className="text-sm text-gray-600">Real-time attendance logs and predictive insights are pushed to your dashboard.</p>
            </div>
          </div>
        </div>
      </section>

      {/* About Us Section */}
      <section id="about-us" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-16 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-100 text-purple-700 text-sm font-medium border border-purple-200 mb-2">
              Our Mission
            </div>
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Pioneering the Future of Identity Verification</h2>
            <p className="text-gray-600 leading-relaxed text-lg">
              We are a dedicated team of AI engineers and educators who believe that administrative tasks shouldn't get in the way of what truly matters. 
              SmartAttend was built to eliminate the friction of roll calls, buddy-punching, and tedious record keeping.
            </p>
            <p className="text-gray-600 leading-relaxed">
              By combining cutting-edge facial recognition models with Gemini's predictive analytics, we provide an enterprise-grade solution that is deeply secure, remarkably fast, and beautifully simple to use. Our goal is to empower schools and modern workplaces with data-driven insights.
            </p>
          </div>
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-purple-100 to-violet-50 rounded-[2.5rem] transform rotate-3 scale-105 -z-10"></div>
            <div className="bg-gray-900 rounded-[2.5rem] overflow-hidden aspect-[4/3] shadow-2xl relative">
              <img 
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80&w=800" 
                alt="Our Team" 
                className="w-full h-full object-cover opacity-80"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 border-t border-gray-800 mt-auto">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <Camera size={24} className="text-purple-500" />
            <span className="text-xl font-bold text-white tracking-tight">SmartAttend<span className="text-purple-500">.ai</span></span>
          </div>
          <p className="text-sm">© 2026 Smart Attendance System. All rights reserved.</p>
          <div className="flex gap-4">
            <a href="#" className="hover:text-white transition-colors"><Twitter size={20} /></a>
            <a href="#" className="hover:text-white transition-colors"><Linkedin size={20} /></a>
          </div>
        </div>
      </footer>
    </div>
  )
}
