import React from 'react'
import { Building2, TrendingUp, TrendingDown, Users, CheckCircle2, XCircle } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { CircularProgress } from '@mui/material'

import DashboardLayout from '../components/DashboardLayout'
import { useAttendanceData } from '../hooks/useAttendanceData'

export default function DepartmentsPage() {
  const { data, loading, error } = useAttendanceData()

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
          <CircularProgress color="secondary" />
          <p className="text-gray-500">Loading department statistics...</p>
        </div>
      </DashboardLayout>
    )
  }

  if (error) {
    return (
      <DashboardLayout>
        <div className="bg-red-50 text-red-600 p-6 rounded-2xl border border-red-200">
          <h2 className="text-xl font-bold mb-2">Error loading data</h2>
          <p>{error.message}</p>
        </div>
      </DashboardLayout>
    )
  }

  const deptArray = Object.values(data.departments)
  
  const bestDept = deptArray.length > 0 
    ? deptArray.reduce((max, current) => current.attendancePercentage > max.attendancePercentage ? current : max)
    : null
    
  const lowestDept = deptArray.length > 0
    ? deptArray.reduce((min, current) => current.attendancePercentage < min.attendancePercentage ? current : min)
    : null

  // Chart data
  const chartData = deptArray.map(d => ({
    name: d.name,
    attendance: d.attendancePercentage,
    students: d.totalStudents
  }))

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Department Overview</h1>
        <p className="text-gray-500 text-sm">Real-time statistics across all academic departments.</p>
      </div>

      {deptArray.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl text-center text-gray-500 shadow-sm border border-gray-100">
          No department data available.
        </div>
      ) : (
        <>
          {/* Top Level Insights */}
          <div className="grid md:grid-cols-2 gap-6 mb-8">
            {/* Best Performing */}
            <div className="bg-gradient-to-br from-green-50 to-emerald-50/20 p-6 rounded-2xl border border-green-100 shadow-sm flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-green-500 text-white flex items-center justify-center shadow-lg shadow-green-500/20 shrink-0">
                <TrendingUp size={32} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-green-800 uppercase tracking-wider mb-1">Top Performing</h3>
                <p className="text-2xl font-black text-gray-900">{bestDept.name} Dept</p>
                <p className="text-sm text-green-700 font-medium">{bestDept.attendancePercentage}% Overall Attendance</p>
              </div>
            </div>

            {/* Lowest Performing */}
            <div className="bg-gradient-to-br from-red-50 to-rose-50/20 p-6 rounded-2xl border border-red-100 shadow-sm flex items-center gap-6">
              <div className="w-16 h-16 rounded-2xl bg-red-500 text-white flex items-center justify-center shadow-lg shadow-red-500/20 shrink-0">
                <TrendingDown size={32} />
              </div>
              <div>
                <h3 className="text-sm font-bold text-red-800 uppercase tracking-wider mb-1">Needs Attention</h3>
                <p className="text-2xl font-black text-gray-900">{lowestDept.name} Dept</p>
                <p className="text-sm text-red-700 font-medium">{lowestDept.attendancePercentage}% Overall Attendance</p>
              </div>
            </div>
          </div>

          {/* Department Chart */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-8">
            <h3 className="text-lg font-bold text-gray-900 mb-6 flex items-center gap-2">
              <Building2 size={20} className="text-purple-600" /> Attendance Comparison
            </h3>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} domain={[0, 100]} tickFormatter={(val) => `${val}%`} />
                  <Tooltip 
                    cursor={{ fill: '#f3e8ff' }} 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)' }} 
                  />
                  <Bar dataKey="attendance" radius={[6, 6, 0, 0]} maxBarSize={60}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.name === lowestDept.name ? '#ef4444' : entry.name === bestDept.name ? '#22c55e' : '#a855f7'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detailed Department Cards */}
          <h3 className="text-lg font-bold text-gray-900 mb-4">Department Details</h3>
          <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
            {deptArray.map((dept, i) => (
              <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all">
                <div className="flex justify-between items-start mb-6">
                  <div>
                    <h4 className="text-xl font-bold text-gray-900">{dept.name}</h4>
                    <p className="text-sm text-gray-500">Department</p>
                  </div>
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                    dept.attendancePercentage >= 75 ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                  }`}>
                    {dept.attendancePercentage}%
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gray-50 rounded-xl">
                    <span className="text-sm font-medium text-gray-600 flex items-center gap-2"><Users size={16}/> Total Students</span>
                    <span className="font-bold text-gray-900">{dept.totalStudents}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-green-50/50 rounded-xl">
                    <span className="text-sm font-medium text-green-700 flex items-center gap-2"><CheckCircle2 size={16}/> Present Today</span>
                    <span className="font-bold text-green-700">{dept.presentToday}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-red-50/50 rounded-xl">
                    <span className="text-sm font-medium text-red-700 flex items-center gap-2"><XCircle size={16}/> Absent Today</span>
                    <span className="font-bold text-red-700">{dept.totalStudents - dept.presentToday}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </DashboardLayout>
  )
}
