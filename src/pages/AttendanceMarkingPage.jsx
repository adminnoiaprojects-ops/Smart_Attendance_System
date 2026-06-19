import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { Button } from '@mui/material'
import { Camera, MapPin, Clock, CheckCircle2, ShieldCheck, Activity } from 'lucide-react'
import Webcam from 'react-webcam'
import * as faceapi from '@vladmandic/face-api'
import { db } from '../firebase'
import { collection, getDocs, addDoc } from 'firebase/firestore'

export default function AttendanceMarkingPage() {
  const [isScanning, setIsScanning] = useState(true)
  const [matchFound, setMatchFound] = useState(false)
  const [matchedUser, setMatchedUser] = useState(null)
  const [modelsLoaded, setModelsLoaded] = useState(false)
  const [registeredFaces, setRegisteredFaces] = useState([])
  const webcamRef = useRef(null)
  const timerRef = useRef(null)

  const [debugInfo, setDebugInfo] = useState('Initializing...')

  useEffect(() => {
    const initSystem = async () => {
      setDebugInfo('Loading models...')
      try {
        const MODEL_URL = 'https://vladmandic.github.io/face-api/model/';
        await Promise.all([
          faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
          faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
          faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
        ])
        setModelsLoaded(true)
        setDebugInfo('Models loaded. Fetching users...')
      } catch (err) {
        setDebugInfo("Error loading models: " + err.message)
      }

      try {
        const usersSnapshot = await getDocs(collection(db, 'users'))
        const faces = []
        usersSnapshot.forEach(doc => {
          const data = doc.data()
          let descriptors = data.faceDescriptors
          if (typeof descriptors === 'string') {
            try {
              descriptors = JSON.parse(descriptors)
            } catch (e) {
              console.error("Error parsing descriptors for user", data.uid, e)
              descriptors = []
            }
          }
          if (descriptors && descriptors.length > 0) {
            const float32Descriptors = descriptors.map(desc => new Float32Array(desc))
            const labeledDescriptor = new faceapi.LabeledFaceDescriptors(data.uid, float32Descriptors)
            faces.push({ labeledDescriptor, data })
          }
        })
        setRegisteredFaces(faces)
        setDebugInfo(`Ready. Registered faces: ${faces.length}`)
      } catch (err) {
        setDebugInfo("Error fetching users: " + err.message)
      }
    }

    initSystem()
    
    return () => clearInterval(timerRef.current)
  }, [])

  useEffect(() => {
    if (modelsLoaded && isScanning && registeredFaces.length > 0) {
      setDebugInfo(`Scanning... (DB Size: ${registeredFaces.length})`)
      
      timerRef.current = setInterval(async () => {
        if (!webcamRef.current) return;
        
        const video = webcamRef.current.video;
        if (!video || video.readyState !== 4) return;

        try {
          const detection = await faceapi.detectSingleFace(video).withFaceLandmarks().withFaceDescriptor()
          
          if (detection) {
            const labeledDescriptors = registeredFaces.map(rf => rf.labeledDescriptor)
            // Increased threshold to 0.60 for better matching
            const faceMatcher = new faceapi.FaceMatcher(labeledDescriptors, 0.60) 
            
            const bestMatch = faceMatcher.findBestMatch(detection.descriptor)
            setDebugInfo(`Detected face. Best match: ${bestMatch.label} (Distance: ${bestMatch.distance.toFixed(2)})`)
            
            if (bestMatch.label !== 'unknown') {
              clearInterval(timerRef.current)
              setIsScanning(false)
              setMatchFound(true)
              
              const userObj = registeredFaces.find(rf => rf.data.uid === bestMatch.label)
              setMatchedUser(userObj.data)
              
              await addDoc(collection(db, 'attendance_logs'), {
                uid: bestMatch.label,
                displayName: userObj.data.displayName,
                department: userObj.data.department || 'Unassigned',
                role: userObj.data.role || 'student',
                studentId: userObj.data.studentId || 'N/A',
                timestamp: new Date().toISOString(),
                method: 'AI Face Recognition',
                confidence: (1 - bestMatch.distance).toFixed(2),
                status: 'Present'
              })
            }
          } else {
            setDebugInfo(`No face detected in frame.`)
          }
        } catch (err) {
          setDebugInfo("Detection error: " + err.message)
        }
      }, 1000)
    } else if (modelsLoaded && registeredFaces.length === 0) {
      setDebugInfo('Error: No registered faces found in database.')
    }

    return () => clearInterval(timerRef.current)
  }, [modelsLoaded, isScanning, registeredFaces])

  const handleNextScan = () => {
    setIsScanning(true)
    setMatchFound(false)
    setMatchedUser(null)
  }

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col relative overflow-hidden">
      {/* Dynamic Background */}
      <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-purple-900/30 rounded-full blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 px-6 py-4 flex justify-between items-center border-b border-white/10 bg-black/20 backdrop-blur-md">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-white">
          <Camera size={24} className="text-purple-400" /> SmartAttend
        </Link>
        <div className="flex items-center gap-4 text-sm text-gray-300">
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full ${modelsLoaded ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`} />
            {modelsLoaded ? 'Live System Active' : 'Loading Models...'}
          </div>
          <Link to="/admin">
            <Button variant="outlined" sx={{ color: 'white', borderColor: 'rgba(255,255,255,0.3)' }} size="small">Exit Kiosk</Button>
          </Link>
        </div>
      </header>

      <main className="flex-grow flex items-center justify-center p-6 relative z-10">
        <div className="w-full max-w-5xl grid lg:grid-cols-12 gap-8">
          
          {/* Main Camera Feed */}
          <div className="lg:col-span-8">
            <div className="relative rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl bg-black aspect-video flex items-center justify-center">
              <Webcam 
                audio={false}
                ref={webcamRef}
                className={`w-full h-full object-cover transition-all duration-1000 ${matchFound ? 'opacity-50 blur-sm' : 'opacity-90'}`}
              />

              {/* AI Detection Overlay */}
              {isScanning && (
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="w-64 h-64 border-2 border-dashed border-green-400/50 rounded-2xl relative shadow-[0_0_50px_rgba(74,222,128,0.2)]">
                    {/* Corner accents */}
                    <div className="absolute -top-1 -left-1 w-6 h-6 border-t-4 border-l-4 border-green-400" />
                    <div className="absolute -top-1 -right-1 w-6 h-6 border-t-4 border-r-4 border-green-400" />
                    <div className="absolute -bottom-1 -left-1 w-6 h-6 border-b-4 border-l-4 border-green-400" />
                    <div className="absolute -bottom-1 -right-1 w-6 h-6 border-b-4 border-r-4 border-green-400" />
                    
                    {/* Scanning Line */}
                    <div className="absolute top-0 left-0 right-0 h-1 bg-green-400 shadow-[0_0_15px_#4ade80] animate-[scan_2s_ease-in-out_infinite]" />
                  </div>
                  
                  {/* Status Text */}
                  <div className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur-md px-6 py-2 rounded-full border border-white/10 flex items-center gap-3">
                    <Activity size={18} className="text-purple-400 animate-pulse" />
                    <span className="text-white text-sm font-medium tracking-widest uppercase">Analyzing Biometrics...</span>
                  </div>

                  {/* Debug Text */}
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-xs text-green-300 font-mono bg-black/80 px-3 py-1 rounded">
                    {debugInfo}
                  </div>
                </div>
              )}

              {/* Success Overlay */}
              {matchFound && (
                <div className="absolute inset-0 flex items-center justify-center animate-in fade-in zoom-in duration-500">
                  <div className="text-center">
                    <div className="w-24 h-24 bg-green-500/20 border border-green-400 rounded-full flex items-center justify-center mx-auto mb-4 shadow-[0_0_50px_rgba(74,222,128,0.3)]">
                      <CheckCircle2 size={48} className="text-green-400" />
                    </div>
                    <h2 className="text-3xl font-bold text-white mb-2 shadow-black drop-shadow-md">Attendance Marked!</h2>
                    <p className="text-green-300 font-medium bg-black/40 px-4 py-1 rounded-full backdrop-blur-sm">Match Found</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Side Panel - Recognition Status & Profile */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Status Card */}
            <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl p-6 shadow-xl">
              <h3 className="text-white font-semibold flex items-center gap-2 mb-6">
                <ShieldCheck className="text-purple-400" /> System Status
              </h3>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Current Time</span>
                  <span className="text-white flex items-center gap-1"><Clock size={14}/> {new Date().toLocaleTimeString()}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Location</span>
                  <span className="text-white flex items-center gap-1"><MapPin size={14}/> Main Entrance, Gate A</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">Network</span>
                  <span className="text-green-400 flex items-center gap-1"><div className="w-2 h-2 bg-green-500 rounded-full" /> Connected</span>
                </div>
              </div>
            </div>

            {/* Profile Card (Revealed on match) */}
            <div className={`transition-all duration-700 transform ${matchFound ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'}`}>
              {matchedUser && (
                <div className="bg-gradient-to-b from-purple-900/80 to-slate-900/80 backdrop-blur-xl border border-purple-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/20 rounded-full blur-2xl" />
                  
                  <h3 className="text-purple-200 text-sm font-medium mb-4 tracking-wider uppercase">User Profile Identified</h3>
                  
                  <div className="flex items-center gap-4 mb-6 relative z-10">
                    <div className="w-16 h-16 rounded-full border-2 border-purple-400 overflow-hidden shrink-0 shadow-lg shadow-purple-500/20 bg-purple-800 flex items-center justify-center text-white text-2xl font-bold">
                      {matchedUser.photoURL ? (
                        <img src={matchedUser.photoURL} alt="Profile" className="w-full h-full object-cover" />
                      ) : (
                        matchedUser.displayName?.charAt(0) || 'U'
                      )}
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-white">{matchedUser.displayName}</h4>
                      <p className="text-purple-300 text-sm">ID: {matchedUser.uid.substring(0, 8)}</p>
                    </div>
                  </div>

                  <div className="space-y-3 relative z-10">
                    <div className="bg-black/30 rounded-lg p-3 flex justify-between items-center border border-white/5">
                      <span className="text-gray-400 text-sm">Email</span>
                      <span className="text-white font-medium text-sm truncate max-w-[150px]">{matchedUser.email}</span>
                    </div>
                    <div className="bg-black/30 rounded-lg p-3 flex justify-between items-center border border-white/5">
                      <span className="text-gray-400 text-sm">Status</span>
                      <span className="text-green-400 font-bold bg-green-400/10 px-2 py-0.5 rounded">Present</span>
                    </div>
                    <div className="bg-black/30 rounded-lg p-3 flex justify-between items-center border border-white/5">
                      <span className="text-gray-400 text-sm">Entry Time</span>
                      <span className="text-white font-medium">{new Date().toLocaleTimeString()}</span>
                    </div>
                  </div>

                  {matchFound && (
                    <Button 
                      fullWidth 
                      variant="contained" 
                      color="primary"
                      sx={{ mt: 4, borderRadius: '12px', background: 'linear-gradient(to right, #9333ea, #8b5cf6)' }}
                      onClick={handleNextScan}
                    >
                      Scan Next Person
                    </Button>
                  )}
                </div>
              )}
            </div>

          </div>
        </div>
      </main>
    </div>
  )
}
