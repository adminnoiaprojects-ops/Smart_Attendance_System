import DashboardLayout from '../components/DashboardLayout'
import { Bell, AlertTriangle, CheckCircle2, Info, Settings, Trash2 } from 'lucide-react'

const notifications = [
  {
    id: 1,
    type: 'alert',
    title: 'Low Attendance Warning',
    message: '5 students in MECH department have fallen below the 75% threshold.',
    time: '10 minutes ago',
    read: false,
    icon: AlertTriangle,
    color: 'text-amber-500',
    bg: 'bg-amber-50'
  },
  {
    id: 2,
    type: 'success',
    title: 'System Update Complete',
    message: 'Facial recognition model v2.4 has been successfully deployed. Accuracy improved by 2.1%.',
    time: '2 hours ago',
    read: false,
    icon: CheckCircle2,
    color: 'text-green-500',
    bg: 'bg-green-50'
  },
  {
    id: 3,
    type: 'info',
    title: 'New Device Registered',
    message: 'A new biometric scanner was registered at Gate B.',
    time: 'Yesterday at 09:45 AM',
    read: true,
    icon: Info,
    color: 'text-blue-500',
    bg: 'bg-blue-50'
  },
  {
    id: 4,
    type: 'system',
    title: 'Database Backup Completed',
    message: 'Weekly automated backup of attendance logs has been stored in Firebase.',
    time: 'Sunday at 02:00 AM',
    read: true,
    icon: Database,
    color: 'text-purple-500',
    bg: 'bg-purple-50'
  }
]

import { Database } from 'lucide-react'

export default function NotificationsPage() {
  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 mb-1">Notifications Center</h1>
            <p className="text-gray-500 text-sm">Manage your system alerts and messages.</p>
          </div>
          <div className="flex gap-2">
            <button className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors" title="Notification Settings">
              <Settings size={20} />
            </button>
            <button className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Clear All">
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
            <div className="flex gap-4 text-sm font-medium">
              <button className="text-purple-600 border-b-2 border-purple-600 pb-1">All (4)</button>
              <button className="text-gray-500 hover:text-gray-700 pb-1">Unread (2)</button>
              <button className="text-gray-500 hover:text-gray-700 pb-1">System Alerts</button>
            </div>
            <button className="text-sm text-purple-600 font-medium hover:text-purple-700">Mark all as read</button>
          </div>
          
          <div className="divide-y divide-gray-100">
            {notifications.map((notif) => (
              <div key={notif.id} className={`p-6 hover:bg-gray-50 transition-colors flex gap-4 ${!notif.read ? 'bg-purple-50/30' : ''}`}>
                <div className={`w-12 h-12 rounded-full ${notif.bg} ${notif.color} flex items-center justify-center shrink-0`}>
                  <notif.icon size={24} />
                </div>
                <div className="flex-grow">
                  <div className="flex justify-between items-start mb-1">
                    <h3 className={`font-semibold ${!notif.read ? 'text-gray-900' : 'text-gray-700'}`}>{notif.title}</h3>
                    <span className="text-xs text-gray-500 whitespace-nowrap ml-4">{notif.time}</span>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed mb-2">{notif.message}</p>
                  {!notif.read && (
                    <div className="flex gap-3 mt-3">
                      <button className="text-xs font-semibold text-purple-600 hover:text-purple-700 bg-purple-50 px-3 py-1.5 rounded-lg transition-colors">View Details</button>
                      <button className="text-xs font-medium text-gray-500 hover:text-gray-700">Dismiss</button>
                    </div>
                  )}
                </div>
                {!notif.read && (
                  <div className="shrink-0 pt-2">
                    <div className="w-2.5 h-2.5 bg-purple-600 rounded-full"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

      </div>
    </DashboardLayout>
  )
}
