import React, { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import { User, Lock, Bell, Database, Shield, MonitorSmartphone } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

export default function SettingsPage() {
  const { userProfile, currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    { id: 'profile', icon: User, label: 'Profile Information' },
    { id: 'security', icon: Lock, label: 'Security & Passwords' },
    { id: 'notifications', icon: Bell, label: 'Notifications' },
    { id: 'firebase', icon: Database, label: 'Firebase Configuration' },
    { id: 'privacy', icon: Shield, label: 'Privacy & Data' },
    { id: 'kiosk', icon: MonitorSmartphone, label: 'Kiosk Mode' },
  ]

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-2xl font-bold text-gray-900 mb-1">Settings</h1>
          <p className="text-gray-500 text-sm">Manage your account and system preferences.</p>
        </div>

        <div className="grid md:grid-cols-12 gap-8">
          
          {/* Settings Sidebar */}
          <div className="md:col-span-4 space-y-1">
            {tabs.map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm text-left transition-colors ${
                  activeTab === tab.id 
                    ? 'bg-purple-50 text-purple-700' 
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <tab.icon size={18} /> {tab.label}
              </button>
            ))}
          </div>

          {/* Settings Content Area */}
          <div className="md:col-span-8 space-y-6">
            
            {activeTab === 'profile' && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-6 border-b border-gray-100 pb-4">Profile Information</h3>
                
                <div className="flex items-center gap-6 mb-8">
                  <div className="w-20 h-20 rounded-full bg-gradient-primary text-white flex items-center justify-center text-3xl font-bold shadow-md overflow-hidden">
                    {userProfile?.photoURL ? (
                      <img src={userProfile.photoURL} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      userProfile?.displayName?.charAt(0) || 'U'
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 text-lg">{userProfile?.displayName || 'User'}</h4>
                    <p className="text-gray-500 text-sm mb-3">{userProfile?.email || 'No email'}</p>
                    <div className="flex gap-2">
                      <button className="text-sm px-4 py-1.5 bg-gray-100 text-gray-700 hover:bg-gray-200 rounded-lg font-medium transition-colors">Change Avatar</button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1.5 col-span-2">
                    <label className="text-sm font-medium text-gray-700">Display Name</label>
                    <input type="text" defaultValue={userProfile?.displayName || ''} className="w-full border border-gray-200 rounded-lg px-4 py-2 bg-gray-50 text-gray-800 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition-colors" />
                  </div>
                  <div className="space-y-1.5 col-span-2">
                    <label className="text-sm font-medium text-gray-700">Email Address</label>
                    <input type="email" defaultValue={userProfile?.email || ''} readOnly className="w-full border border-gray-200 rounded-lg px-4 py-2 bg-gray-100 text-gray-500 outline-none transition-colors" />
                  </div>
                </div>
                
                <div className="mt-8 flex justify-end">
                  <button className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-xl font-medium shadow-md transition-colors">
                    Save Changes
                  </button>
                </div>
              </div>
            )}

            {activeTab === 'firebase' && (
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-2xl p-6 relative overflow-hidden">
                <Database className="absolute -right-4 -bottom-4 text-blue-200" size={100} />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-blue-800 font-bold mb-2">
                    <Database size={18} /> Firebase Project Connected
                  </div>
                  <p className="text-sm text-blue-600 mb-4 max-w-md">Your Smart Attendance System is currently linked to the <strong>{import.meta.env.VITE_FIREBASE_PROJECT_ID || 'Firebase Project'}</strong>.</p>
                  <div className="flex gap-4">
                    <div className="bg-white/60 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-900 border border-blue-200">Auth: Active ({currentUser?.uid ? 'Logged In' : 'None'})</div>
                    <div className="bg-white/60 px-3 py-1.5 rounded-lg text-xs font-semibold text-blue-900 border border-blue-200">Firestore: Active</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab !== 'profile' && activeTab !== 'firebase' && (
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 flex flex-col items-center justify-center text-center py-12">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center text-gray-400 mb-4">
                  <MonitorSmartphone size={32} />
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">Coming Soon</h3>
                <p className="text-gray-500 max-w-sm">This settings module is currently under development. Please check back later.</p>
              </div>
            )}

          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
