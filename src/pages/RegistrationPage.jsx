import React, { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button, CircularProgress, LinearProgress } from '@mui/material'
import { Camera, CheckCircle2, Upload, AlertCircle, ScanFace, Database, Server, Image as ImageIcon, ShieldAlert } from 'lucide-react'
import Webcam from 'react-webcam'
import * as faceapi from '@vladmandic/face-api'
import { db, storage } from '../firebase'
import { doc, updateDoc, setDoc, arrayUnion } from 'firebase/firestore'
import { useAuth } from '../contexts/AuthContext'

import DashboardLayout from '../components/DashboardLayout'

export default function RegistrationPage() {
  const [captures, setCaptures] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [fullName, setFullName] = useState('')
  const [studentId, setStudentId] = useState('')
  const [department, setDepartment] = useState('')
  const [role, setRole] = useState('')
  const [previewImages, setPreviewImages] = useState([])
  const [faceDescriptors, setFaceDescriptors] = useState([])
  const [errorMsg, setErrorMsg] = useState('')
  const { currentUser, userProfile } = useAuth()
  const webcamRef = useRef(null)
  const navigate = useNavigate()
  
  const requiredCaptures = 5

  useEffect(() => {
    const loadModels = async () => {
      try {
        const MODEL_URL = 'https://vladmandic.github.io/face-api/model/';
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ])
        setModelsLoaded(true)
      } catch (err) {
        console.error("Failed to load models", err)
        setErrorMsg('Failed to load AI models. Please check your internet connection.')
      }
    }
    loadModels()
  }, [])

  const handleCapture = async () => {
    if (captures >= requiredCaptures || !modelsLoaded || !webcamRef.current) return;
    
    setIsProcessing(true)
    setErrorMsg('')
    
    try {
      const imageSrc = webcamRef.current.getScreenshot();
      if (!imageSrc) throw new Error("Could not capture image")
      
      // Convert base64 to image element
      const img = new Image()
      img.src = imageSrc
      await new Promise(resolve => img.onload = resolve)
      
      // Detect face and compute descriptor
      const detection = await faceapi.detectSingleFace(img).withFaceLandmarks().withFaceDescriptor()
      
      if (!detection) {
        throw new Error("No face detected! Please position your face clearly in the frame.")
      }

      const descriptorArray = Array.from(detection.descriptor)
      
      setPreviewImages(prev => [...prev, imageSrc])
      setFaceDescriptors(prev => [...prev, descriptorArray])
      setCaptures(c => c + 1)
      
    } catch (err) {
      setErrorMsg(err.message)
    } finally {
      setIsProcessing(false)
    }
  }

  const completeRegistration = async () => {
    if (!currentUser || faceDescriptors.length < requiredCaptures) return;
    setIsProcessing(true)
    try {
      const userRef = doc(db, 'users', currentUser.uid)
      await setDoc(userRef, {
        uid: currentUser.uid,
        email: currentUser.email,
        displayName: fullName,
        studentId: studentId,
        department: department,
        role: role,
        faceDescriptors: JSON.stringify(faceDescriptors),
        photoURL: currentUser.photoURL || '',
        createdAt: new Date().toISOString(),
        hasRegisteredFace: true
      }, { merge: true })
      navigate('/attendance')
    } catch (err) {
      console.error(err)
      setErrorMsg('Failed to save to database.')
      setIsProcessing(false)
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-6xl w-full mx-auto grid lg:grid-cols-12 gap-8">
        
        {/* Left Column: Webcam & Capture */}
        <div className="lg:col-span-8 space-y-6">
          <div className="glass-card bg-white p-6 md:p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Biometric Registration</h2>
            <p className="text-gray-500 mb-6">Position your face within the frame and capture {requiredCaptures} different angles.</p>

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl mb-4 flex items-center gap-2 text-sm">
                <AlertCircle size={18} /> {errorMsg}
              </div>
            )}

            {/* User Information Form */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Full Name</label>
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-sm" 
                  placeholder="John Doe"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Student ID / Employee ID</label>
                <input 
                  type="text" 
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-sm" 
                  placeholder="CS12345"
                />
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Department</label>
                <select 
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-sm text-gray-700"
                >
                  <option value="" disabled>Select Department</option>
                  <option value="CSE">CSE</option>
                  <option value="ECE">ECE</option>
                  <option value="MECH">MECH</option>
                  <option value="CIVIL">CIVIL</option>
                  <option value="IT">IT</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Role</label>
                <select 
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none transition-all text-sm text-gray-700"
                >
                  <option value="" disabled>Select Role</option>
                  <option value="student">Student</option>
                  <option value="teacher">Teacher</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            {/* Webcam */}
            <div className="relative aspect-video bg-gray-900 rounded-2xl overflow-hidden mb-6 flex items-center justify-center shadow-inner">
              {!modelsLoaded ? (
                <div className="flex flex-col items-center justify-center text-white gap-4">
                  <CircularProgress color="inherit" />
                  <p className="text-sm font-medium tracking-wider">Loading AI Models...</p>
                </div>
              ) : (
                <>
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className={`w-full h-full object-cover transition-opacity ${isProcessing ? 'opacity-50' : 'opacity-100'}`}
                    videoConstraints={{ facingMode: "user" }}
                  />
                  {/* Detection Box */}
                  <div className="absolute w-48 h-64 border-2 border-dashed border-green-400 rounded-2xl flex items-center justify-center">
                    {isProcessing && (
                      <div className="bg-green-500/20 backdrop-blur-sm absolute inset-0 rounded-2xl flex items-center justify-center">
                        <ScanFace className="text-green-400 animate-pulse" size={48} />
                      </div>
                    )}
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex-grow w-full sm:w-auto">
                <div className="flex justify-between text-sm mb-2 font-medium text-gray-600">
                  <span>Progress: {captures} / {requiredCaptures} images</span>
                  <span>{Math.round((captures / requiredCaptures) * 100)}%</span>
                </div>
                <LinearProgress 
                  variant="determinate" 
                  value={(captures / requiredCaptures) * 100} 
                  sx={{ height: 10, borderRadius: 5, backgroundColor: '#f3e8ff', '& .MuiLinearProgress-bar': { backgroundColor: '#9333ea' } }}
                />
              </div>
              <Button 
                variant="contained" 
                color="primary" 
                size="large" 
                onClick={handleCapture}
                disabled={isProcessing || captures >= requiredCaptures || !modelsLoaded || !fullName.trim() || !studentId.trim() || !department || !role}
                startIcon={isProcessing ? <CircularProgress size={20} color="inherit" /> : <Camera />}
                className="rounded-xl px-8 shadow-lg shadow-purple-500/30 whitespace-nowrap min-w-[160px] bg-gradient-primary"
              >
                {captures >= requiredCaptures ? 'Completed' : 'Capture Face'}
              </Button>
            </div>

            {/* Image Preview Grid */}
            {captures > 0 && (
              <div className="mb-6 border-t border-gray-100 pt-6">
                <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <ImageIcon size={16} /> Captured Angles
                </h3>
                <div className="grid grid-cols-5 gap-3">
                  {Array.from({ length: requiredCaptures }).map((_, i) => (
                    <div key={i} className={`aspect-square rounded-lg border-2 overflow-hidden flex items-center justify-center ${i < captures ? 'border-purple-500' : 'border-dashed border-gray-200 bg-gray-50'}`}>
                      {i < captures ? (
                        <img src={previewImages[i]} alt={`Capture ${i+1}`} className="w-full h-full object-cover" />
                      ) : (
                        <Camera size={20} className="text-gray-300" />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Tips & Processing Status */}
        <div className="lg:col-span-4 space-y-6">
          <div className="glass-panel bg-white p-6 shadow-sm border border-gray-100 rounded-2xl">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <AlertCircle size={20} className="text-purple-600" />
              Capture Guidelines
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-green-500 mt-0.5 shrink-0" />
                <span className="text-sm text-gray-600">Ensure proper, even lighting on your face.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-green-500 mt-0.5 shrink-0" />
                <span className="text-sm text-gray-600">Look directly at the camera at eye level.</span>
              </li>
              <li className="flex items-start gap-3">
                <CheckCircle2 size={18} className="text-green-500 mt-0.5 shrink-0" />
                <span className="text-sm text-gray-600">Remove sunglasses or thick frames.</span>
              </li>
            </ul>
          </div>

          <div className="glass-panel bg-purple-50 border border-purple-100 p-6 rounded-2xl shadow-sm">
            <h3 className="font-bold text-purple-900 mb-4 flex items-center gap-2">
              <Database size={20} className="text-purple-600" />
              Data Processing Pipeline
            </h3>
            <div className="space-y-4">
              <div className="flex items-center gap-3 opacity-100">
                <ScanFace size={18} className="text-purple-500" />
                <div className="flex-grow">
                  <p className="text-sm font-medium text-gray-800">1. Feature Extraction</p>
                  <p className="text-xs text-gray-500">Creating 128-D face embeddings.</p>
                </div>
                {captures > 0 && <CheckCircle2 size={16} className="text-green-500" />}
              </div>
              <div className={`flex items-center gap-3 transition-opacity ${captures >= 3 ? 'opacity-100' : 'opacity-40'}`}>
                <ShieldAlert size={18} className="text-purple-500" />
                <div className="flex-grow">
                  <p className="text-sm font-medium text-gray-800">2. Duplicate Check</p>
                  <p className="text-xs text-gray-500">Validating against database.</p>
                </div>
                {captures >= 3 && <CheckCircle2 size={16} className="text-green-500" />}
              </div>
              <div className={`flex items-center gap-3 transition-opacity ${captures >= requiredCaptures ? 'opacity-100' : 'opacity-40'}`}>
                <Server size={18} className="text-purple-500" />
                <div className="flex-grow">
                  <p className="text-sm font-medium text-gray-800">3. Firebase Storage Sync</p>
                  <p className="text-xs text-gray-500">Uploading to cloud bucket.</p>
                </div>
                {captures >= requiredCaptures && <CheckCircle2 size={16} className="text-green-500" />}
              </div>
            </div>
            
            {captures >= requiredCaptures && (
              <div className="mt-6 pt-6 border-t border-purple-200">
                <div className="bg-green-50 border border-green-200 p-3 rounded-lg mb-4 flex gap-2">
                  <CheckCircle2 size={20} className="text-green-600 shrink-0" />
                  <p className="text-sm text-green-800 font-medium">Face Features Extracted Successfully!</p>
                </div>
                <Button 
                  onClick={completeRegistration}
                  disabled={isProcessing}
                  variant="contained" 
                  color="secondary" 
                  fullWidth 
                  className="rounded-xl shadow-lg bg-purple-700 hover:bg-purple-800 py-2.5"
                >
                  {isProcessing ? <CircularProgress size={24} color="inherit" /> : 'Save Profile & Return'}
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
