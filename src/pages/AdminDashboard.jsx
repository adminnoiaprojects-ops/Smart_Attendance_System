import React from 'react'
import { Link } from 'react-router-dom'
import { 
  Users, CalendarCheck, FileText, BarChart2, 
  Building2, Settings, Bell, Search, UserCheck, UserMinus, 
  TrendingUp, Activity, MoreVertical, BrainCircuit, Layers
} from 'lucide-react'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

import DashboardLayout from '../components/DashboardLayout'
import { useAuth } from '../contexts/AuthContext'
import { useAttendanceData } from '../hooks/useAttendanceData'
import { CircularProgress } from '@mui/material'

export default function AdminDashboard() {
  const { userProfile } = useAuth();
  const { data, loading, error } = useAttendanceData();

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
          <CircularProgress color="secondary" />
          <p className="text-gray-500">Loading live dashboard data...</p>
        </div>
      </DashboardLayout>
    )
  }

  const { totalStudents, presentStudents, absentStudents, attendancePercentage, weeklyTrends, departments, logs, studentsList } = data;
  
  // Convert departments object to array for chart
  const deptData = Object.values(departments).map(d => ({
    name: d.name,
    attendance: d.attendancePercentage
  }));
  
  // Generate Dynamic AI Insights
  const lowAttendanceCount = studentsList.filter(s => s.attendanceValue < 75).length;
  let patternText = 'Attendance is consistently high across all active departments.';
  let recommendationText = 'Keep up the excellent monitoring. No immediate action required.';
  
  if (totalStudents === 0) {
    patternText = 'No active students found in the database.';
    recommendationText = 'Please ask students to register their face biometric profiles.';
  } else if (lowAttendanceCount > 0) {
    patternText = `${lowAttendanceCount} student${lowAttendanceCount > 1 ? 's are' : ' is'} showing attendance below the 75% threshold.`;
    recommendationText = `Consider sending automated alerts to these ${lowAttendanceCount} at-risk student${lowAttendanceCount > 1 ? 's' : ''}.`;
  } else {
    // Check if any department is significantly lower
    const deptKeys = Object.keys(departments);
    if (deptKeys.length > 0) {
      let lowestDept = deptKeys[0];
      deptKeys.forEach(dept => {
        if (departments[dept].attendancePercentage < departments[lowestDept].attendancePercentage) {
          lowestDept = dept;
        }
      });
      if (departments[lowestDept].attendancePercentage < 80) {
        patternText = `${lowestDept} department is currently showing lower attendance averages (${departments[lowestDept].attendancePercentage}%).`;
        recommendationText = `Review the recent absence logs for ${lowestDept} to identify any systemic issues.`;
      }
    }
  }

  // Deduplicate recent scans (show latest scan per user for the UI)
  const uniqueLogsMap = new Map();
  logs.forEach(log => {
    if (!uniqueLogsMap.has(log.uid)) {
      uniqueLogsMap.set(log.uid, log);
    }
  });
  const recentUniqueLogs = Array.from(uniqueLogsMap.values()).slice(0, 5);
  
  return (
    <DashboardLayout>
        {/* Dashboard Content */}
        <div className="space-y-8">
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <div className="w-16 h-16 rounded-full bg-gradient-primary p-0.5 shrink-0 shadow-lg shadow-purple-500/30">
                {userProfile?.photoURL ? (
                  <img src={userProfile.photoURL} alt="Admin" className="w-full h-full rounded-full border-2 border-white object-cover" />
                ) : (
                  <div className="w-full h-full rounded-full border-2 border-white bg-purple-700 flex items-center justify-center text-white font-bold text-xl">
                    {userProfile?.displayName?.charAt(0) || 'A'}
                  </div>
                )}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-1">Welcome back, {userProfile?.displayName || 'Admin'}! 👋</h1>
                <p className="text-gray-500 font-medium">Here's what's happening today in your institution.</p>
              </div>
            </div>
            <span className="text-sm text-gray-500 bg-white px-3 py-1 rounded-full border border-gray-200 shadow-sm">
              Today: {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
            </span>
          </div>

          {/* Stats Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <Users size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Total Users</p>
                <h3 className="text-2xl font-bold text-gray-900">{totalStudents}</h3>
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
                <UserCheck size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Present Today</p>
                <div className="flex items-end gap-2">
                  <h3 className="text-2xl font-bold text-gray-900">{presentStudents}</h3>
                </div>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0">
                <UserMinus size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Absent Today</p>
                <h3 className="text-2xl font-bold text-gray-900">{absentStudents}</h3>
              </div>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4 relative overflow-hidden">
              <div className="absolute right-0 bottom-0 w-24 h-24 bg-purple-50 rounded-tl-full -z-10" />
              <div className="w-12 h-12 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                <Activity size={24} />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-500">Live Counter</p>
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                  <h3 className="text-2xl font-bold text-purple-600">{attendancePercentage}%</h3>
                </div>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            
            {/* Chart Area */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-900">Weekly Attendance Trends</h3>
                <button className="text-gray-400 hover:text-gray-600"><MoreVertical size={20} /></button>
              </div>
              <div className="h-[300px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={weeklyTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorPresent" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#9333ea" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#9333ea" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                    <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                    <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                    <Tooltip 
                      contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    />
                    <Area type="monotone" dataKey="present" stroke="#9333ea" strokeWidth={3} fillOpacity={1} fill="url(#colorPresent)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Recent Scans</h3>
              
              <div className="space-y-6">
                {recentUniqueLogs.map((log, i) => {
                  const studentInfo = studentsList.find(s => s.uid === log.uid) || { name: log.displayName || 'Unknown User', dept: log.department || 'Unknown' };
                  const timeStr = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  return (
                    <div key={log.id || i} className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center shrink-0 text-purple-600 font-bold">
                        {studentInfo.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex-grow">
                        <h4 className="text-sm font-semibold text-gray-900">{studentInfo.name}</h4>
                        <p className="text-xs text-gray-500">{studentInfo.dept} • {timeStr}</p>
                      </div>
                      {log.status === 'present' || log.status === 'Present' || log.status === 'success' || !log.status ? (
                        <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                      ) : (
                        <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                      )}
                    </div>
                  );
                })}
                {recentUniqueLogs.length === 0 && (
                  <p className="text-gray-500 text-sm text-center py-4">No recent scans found.</p>
                )}
              </div>
              
              <button className="w-full mt-6 py-2 text-sm font-medium text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                View All Activity
              </button>
            </div>

            {/* Department-wise Attendance */}
            <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg font-bold text-gray-900">Department-wise Breakdown</h3>
                <button className="text-gray-400 hover:text-gray-600"><Layers size={20} /></button>
              </div>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={deptData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#f1f5f9" />
                    <XAxis type="number" hide />
                    <YAxis dataKey="name" type="category" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} width={60} />
                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                    <Bar dataKey="attendance" fill="#8b5cf6" radius={[0, 8, 8, 0]} barSize={24} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI Insights Widget */}
            <div className="bg-gradient-to-br from-purple-600 to-indigo-700 rounded-2xl shadow-lg p-6 text-white relative overflow-hidden">
              <div className="absolute -right-4 -top-4 opacity-10">
                <BrainCircuit size={100} />
              </div>
              <div className="flex items-center gap-2 mb-4 relative z-10">
                <BrainCircuit size={20} className="text-purple-200" />
                <h3 className="text-lg font-bold">AI Insights</h3>
              </div>
              <div className="space-y-4 relative z-10">
                <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20">
                  <h4 className="font-semibold text-sm mb-1 text-purple-100">Pattern Detected</h4>
                  <p className="text-sm">{patternText}</p>
                </div>
                <div className="bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/20">
                  <h4 className="font-semibold text-sm mb-1 text-purple-100">Recommendation</h4>
                  <p className="text-sm">{recommendationText}</p>
                </div>
              </div>
            </div>
            
          </div>
        </div>
    </DashboardLayout>
  )
}
