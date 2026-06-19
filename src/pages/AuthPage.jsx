import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, TextField, Divider } from '@mui/material'
import { Camera, Github, Mail, Lock, User, ArrowRight } from 'lucide-react'
import { signInWithPopup, createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth'
import { auth, googleProvider, db } from '../firebase'
import { doc, setDoc, getDoc } from 'firebase/firestore'

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleGoogleSignIn = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      console.log('User signed in with Google:', result.user);
      
      const userRef = doc(db, 'users', result.user.uid);
      const userSnap = await getDoc(userRef);
      if (userSnap.exists()) {
        const userData = userSnap.data();
        if (userData.role === 'teacher') navigate('/teacher');
        else if (userData.role === 'student') navigate('/student');
        else navigate('/admin');
      } else {
        navigate('/admin');
      }
    } catch (error) {
      console.error('Error signing in with Google:', error);
      setErrorMsg(error.message);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setLoading(true)
    try {
      if (isLogin) {
        const userCredential = await signInWithEmailAndPassword(auth, email, password)
        const userRef = doc(db, 'users', userCredential.user.uid);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          const userData = userSnap.data();
          if (userData.role === 'teacher') navigate('/teacher');
          else if (userData.role === 'student') navigate('/student');
          else navigate('/admin');
        } else {
          navigate('/admin');
        }
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password)
        const user = userCredential.user
        
        // Write to users collection
        const userRef = doc(db, 'users', user.uid)
        await setDoc(userRef, {
          uid: user.uid,
          email: user.email,
          displayName: fullName,
          createdAt: new Date().toISOString()
        })
        navigate('/admin')
      }
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col relative overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-purple-400/30 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-violet-400/20 rounded-full blur-[100px] -z-10" />

      {/* Header */}
      <header className="px-6 py-4 flex justify-between items-center relative z-10">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-gray-800">
          <div className="w-8 h-8 rounded-lg bg-gradient-primary flex items-center justify-center text-white shadow-lg">
            <Camera size={16} />
          </div>
          SmartAttend<span className="text-purple-600">.ai</span>
        </Link>
        <Link to="/">
          <Button variant="text" className="text-gray-600 hover:text-gray-900">Back to Home</Button>
        </Link>
      </header>

      <main className="flex-grow flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-md">
          {/* Card */}
          <div className="bg-white/80 backdrop-blur-xl border border-white rounded-[2.5rem] p-8 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.1)]">
            
            {/* Toggle */}
            <div className="flex bg-gray-100/80 p-1 rounded-2xl mb-8">
              <button 
                onClick={() => setIsLogin(true)}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${isLogin ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Sign In
              </button>
              <button 
                onClick={() => setIsLogin(false)}
                className={`flex-1 py-2.5 text-sm font-semibold rounded-xl transition-all ${!isLogin ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Sign Up
              </button>
            </div>

            <div className="text-center mb-8">
              <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
                {isLogin ? 'Welcome back' : 'Create an account'}
              </h1>
              <p className="text-gray-500 text-sm">
                {isLogin ? 'Enter your details to access your account.' : 'Join us to automate your attendance tracking.'}
              </p>
            </div>

            {errorMsg && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium mb-6 text-center border border-red-100">
                {errorMsg}
              </div>
            )}

            {/* Social Logins */}
            <div className="space-y-3 mb-8">
              <Button 
                variant="outlined" 
                fullWidth 
                onClick={handleGoogleSignIn}
                className="py-3 rounded-xl border-gray-200 text-gray-700 font-semibold hover:bg-gray-50 flex items-center justify-center gap-3 normal-case text-base"
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                </svg>
                Continue with Google
              </Button>
            </div>

            <div className="flex items-center gap-4 mb-8">
              <div className="flex-1 h-px bg-gray-200"></div>
              <span className="text-sm text-gray-400 font-medium">Or continue with email</span>
              <div className="flex-1 h-px bg-gray-200"></div>
            </div>

            {/* Form */}
            <form className="space-y-4" onSubmit={handleSubmit}>
              {!isLogin && (
                <div className="space-y-1">
                  <label className="text-sm font-medium text-gray-700 pl-1">Full Name</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User size={18} className="text-gray-400" />
                    </div>
                    <input 
                      type="text" 
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-sm" 
                      placeholder="John Doe"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700 pl-1">Email Address</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail size={18} className="text-gray-400" />
                  </div>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-sm" 
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center pl-1">
                  <label className="text-sm font-medium text-gray-700">Password</label>
                  {isLogin && <a href="#" className="text-xs font-semibold text-purple-600 hover:text-purple-700">Forgot password?</a>}
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock size={18} className="text-gray-400" />
                  </div>
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-sm" 
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <div className="pt-4">
                <Button 
                  type="submit"
                  variant="contained" 
                  fullWidth 
                  size="large"
                  disabled={loading || (!isLogin && !fullName.trim())}
                  className="bg-gradient-primary rounded-xl py-3.5 shadow-lg shadow-purple-500/30 normal-case text-base font-semibold"
                >
                  {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Create Account')} {!loading && <ArrowRight size={18} className="ml-2" />}
                </Button>
              </div>
            </form>

          </div>
          
          <p className="text-center text-gray-500 text-sm mt-8">
            By continuing, you agree to SmartAttend's <br/>
            <a href="#" className="text-purple-600 font-semibold hover:underline">Terms of Service</a> and <a href="#" className="text-purple-600 font-semibold hover:underline">Privacy Policy</a>.
          </p>
        </div>
      </main>
    </div>
  )
}
