import React from 'react'
import DashboardLayout from '../components/DashboardLayout'
import { 
  GraduationCap, Calendar, Clock, Award, 
  BookOpen, ChevronRight, AlertTriangle, CheckCircle2 
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useAuth } from '../contexts/AuthContext'
import { useAttendanceData } from '../hooks/useAttendanceData'
import { CircularProgress } from '@mui/material'

export default function StudentDashboard() {
  const { userProfile } = useAuth();
  const { data, loading } = useAttendanceData();

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
          <CircularProgress color="secondary" />
          <p className="text-gray-500">Loading student data...</p>
        </div>
      </DashboardLayout>
    )
  }

  // Find the current student's specific stats
  const studentStats = data.studentsList.find(s => s.uid === userProfile?.uid) || {
    attendanceValue: 0,
    presentToday: false
  };

  // Filter logs to only this student's logs
  const myLogs = data.logs.filter(log => log.uid === userProfile?.uid);

  // Compute total unique days the school had classes vs unique days the student attended
  const globalUniqueDays = new Set(data.logs.map(log => new Date(log.timestamp).toDateString())).size;
  const totalClasses = Math.max(globalUniqueDays, 1);

  // Generate monthly attendance trend data
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const trendMap = {};
  
  myLogs.forEach(log => {
    const d = new Date(log.timestamp);
    const m = months[d.getMonth()];
    if (!trendMap[m]) trendMap[m] = { total: 0, present: 0 };
    trendMap[m].present++;
  });

  // Just mock total days per month for the chart context or just use absolute counts
  const attendanceData = Object.keys(trendMap).map(m => ({
    month: m,
    attendance: Math.min(Math.round((trendMap[m].present / 20) * 100), 100) // Rough approx for 20 working days
  }));

  if (attendanceData.length === 0) {
    attendanceData.push({ month: months[new Date().getMonth()], attendance: 0 });
  }

  const isGoodStanding = studentStats.attendanceValue >= 75;

  return (
    <DashboardLayout>
      <div className="space-y-8">
        
        {/* Student Profile Header */}
        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-full bg-gradient-to-l from-purple-50 to-transparent pointer-events-none"></div>
          
          <div className="w-24 h-24 rounded-full bg-purple-100 p-1 shrink-0 border-4 border-white shadow-md relative z-10">
            {userProfile?.photoURL ? (
              <img src={userProfile.photoURL} alt="Student" className="w-full h-full rounded-full object-cover" />
            ) : (
              <div className="w-full h-full rounded-full bg-purple-600 flex items-center justify-center text-white font-bold text-3xl">
                {userProfile?.displayName?.charAt(0) || 'S'}
              </div>
            )}
          </div>
          
          <div className="flex-grow text-center md:text-left relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-bold mb-2">
              <GraduationCap size={14} /> Student Portal
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-1">{userProfile?.displayName || 'Student'}</h1>
            <p className="text-gray-500 font-medium">{userProfile?.department || 'General'} Department • ID: {userProfile?.uid?.substring(0, 8).toUpperCase()}</p>
          </div>

          <div className="flex gap-4 relative z-10">
            <div className="text-center px-6 py-3 bg-gray-50 rounded-xl border border-gray-100">
              <p className="text-sm text-gray-500 font-medium mb-1">Total Classes</p>
              <p className="text-2xl font-bold text-gray-900">{totalClasses}</p>
            </div>
            <div className="text-center px-6 py-3 bg-purple-50 rounded-xl border border-purple-100">
              <p className="text-sm text-purple-600 font-medium mb-1">Attendance</p>
              <p className="text-2xl font-bold text-purple-700">{studentStats.attendanceValue}%</p>
            </div>
          </div>
        </div>

        {/* Status Alert */}
        {isGoodStanding ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
            <CheckCircle2 className="text-green-600 mt-0.5 shrink-0" size={20} />
            <div>
              <h3 className="font-bold text-green-900">Good Standing</h3>
              <p className="text-green-700 text-sm">Your attendance is above the 75% minimum requirement. Keep up the good work!</p>
            </div>
          </div>
        ) : (
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle className="text-red-600 mt-0.5 shrink-0" size={20} />
            <div>
              <h3 className="font-bold text-red-900">Warning</h3>
              <p className="text-red-700 text-sm">Your attendance has fallen below the 75% minimum requirement. Please attend classes regularly.</p>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Trend Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Monthly Attendance Trend</h3>
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={attendanceData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} domain={[0, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="attendance" stroke="#8b5cf6" strokeWidth={3} dot={{r: 4, fill: '#8b5cf6', strokeWidth: 2, stroke: '#fff'}} activeDot={{r: 6}} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent History */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col h-[350px]">
            <h3 className="text-lg font-bold text-gray-900 mb-6 shrink-0">Recent Scans</h3>
            <div className="space-y-4 overflow-y-auto flex-grow pr-2">
              {myLogs.slice(0, 8).map((log, i) => {
                const dateObj = new Date(log.timestamp);
                const timeStr = dateObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                const dateStr = dateObj.toLocaleDateString([], { month: 'short', day: 'numeric' });
                
                return (
                  <div key={log.id || i} className="flex gap-4">
                    <div className="w-20 text-xs font-bold text-gray-500 pt-1 text-right shrink-0">{dateStr}<br/>{timeStr}</div>
                    <div className={`flex-grow p-3 rounded-xl border ${log.status === 'present' || log.status === 'Present' || log.status === 'success' || !log.status ? 'bg-green-50 border-green-100' : 'bg-gray-50 border-gray-100'}`}>
                      <h4 className={`font-semibold text-sm ${log.status === 'present' || log.status === 'Present' || log.status === 'success' || !log.status ? 'text-green-900' : 'text-gray-900'}`}>Attendance Logged</h4>
                      <p className={`text-xs ${log.status === 'present' || log.status === 'Present' || log.status === 'success' || !log.status ? 'text-green-600' : 'text-gray-500'}`}>{userProfile?.department || 'General'} Dept</p>
                    </div>
                  </div>
                )
              })}
              {myLogs.length === 0 && (
                <p className="text-center text-gray-500 text-sm mt-8">No attendance records found.</p>
              )}
            </div>
          </div>
          
        </div>
      </div>
    </DashboardLayout>
  )
}
