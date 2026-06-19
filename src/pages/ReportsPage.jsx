import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  FileText, Download, Filter, ChevronDown, LayoutDashboard,
  BrainCircuit, AlertTriangle, TrendingDown
} from 'lucide-react'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import { Button, CircularProgress } from '@mui/material'
import jsPDF from 'jspdf'
import 'jspdf-autotable'
import * as XLSX from 'xlsx'

import DashboardLayout from '../components/DashboardLayout'
import { useAttendanceData } from '../hooks/useAttendanceData'

const COLORS = ['#9333ea', '#ef4444', '#f59e0b']

export default function ReportsPage() {
  const { data, loading, error } = useAttendanceData()
  const [deptFilter, setDeptFilter] = useState('All Departments')

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
          <CircularProgress color="secondary" />
          <p className="text-gray-500">Loading live database records...</p>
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

  // Map logs to include student details for legacy logs that lack them
  const enrichedLogs = data.logs.map(log => {
    const studentInfo = data.users.find(u => u.uid === log.uid) || {};
    return {
      ...log,
      department: log.department || studentInfo.department || 'Unassigned',
      role: log.role || studentInfo.role || 'student',
      studentId: log.studentId || studentInfo.studentId || 'N/A',
      displayName: log.displayName || studentInfo.displayName || 'Unknown'
    }
  });

  const filteredLogs = enrichedLogs.filter(log => 
    deptFilter === 'All Departments' || log.department === deptFilter
  )

  const presentFiltered = filteredStudents.filter(s => s.presentToday).length
  const absentFiltered = filteredStudents.length - presentFiltered
  const attendanceFiltered = filteredStudents.length > 0 
    ? Math.round(filteredStudents.reduce((acc, curr) => acc + curr.attendanceValue, 0) / filteredStudents.length)
    : 0

  const pieData = [
    { name: 'Present Today', value: presentFiltered },
    { name: 'Absent Today', value: absentFiltered }
  ]

  const lowAttendanceStudents = filteredStudents.filter(s => s.attendanceValue < 75)

  const exportPDF = () => {
    const doc = new jsPDF()
    doc.text(`Attendance Log Report - ${deptFilter}`, 14, 15)
    doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 14, 22)
    
    const tableData = filteredLogs.map(log => [
      log.displayName, 
      log.studentId, 
      log.department, 
      log.role,
      new Date(log.timestamp).toLocaleDateString(),
      new Date(log.timestamp).toLocaleTimeString(),
      log.confidence ? `${Math.round(log.confidence * 100)}%` : 'N/A',
      log.status || 'Present'
    ])
    
    doc.autoTable({
      head: [['Name', 'Student ID', 'Department', 'Role', 'Date', 'Time', 'Confidence', 'Status']],
      body: tableData,
      startY: 30,
      styles: { fontSize: 8 },
      headStyles: { fillColor: [147, 51, 234] }
    })
    doc.save(`attendance_logs_${new Date().getTime()}.pdf`)
  }

  const exportExcel = () => {
    const sheetData = filteredLogs.map(log => ({
      Name: log.displayName,
      'Student ID': log.studentId,
      Department: log.department,
      Role: log.role,
      Date: new Date(log.timestamp).toLocaleDateString(),
      Time: new Date(log.timestamp).toLocaleTimeString(),
      Confidence: log.confidence ? `${Math.round(log.confidence * 100)}%` : 'N/A',
      Status: log.status || 'Present'
    }))
    const worksheet = XLSX.utils.json_to_sheet(sheetData)
    const workbook = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(workbook, worksheet, "Logs")
    XLSX.writeFile(workbook, `attendance_logs.xlsx`)
  }

  const exportCSV = () => {
    const sheetData = filteredLogs.map(log => ({
      Name: log.displayName,
      'Student ID': log.studentId,
      Department: log.department,
      Role: log.role,
      Date: new Date(log.timestamp).toLocaleDateString(),
      Time: new Date(log.timestamp).toLocaleTimeString(),
      Confidence: log.confidence ? `${Math.round(log.confidence * 100)}%` : 'N/A',
      Status: log.status || 'Present'
    }))
    const worksheet = XLSX.utils.json_to_sheet(sheetData)
    const csv = XLSX.utils.sheet_to_csv(worksheet)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", `attendance_logs.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  return (
    <DashboardLayout>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-500 text-sm">Real-time attendance records from Firebase.</p>
          </div>
          <div className="flex gap-3 flex-wrap">
            <Button onClick={exportPDF} variant="outlined" startIcon={<Download size={18} />} sx={{ borderColor: '#d1d5db', color: '#374151' }}>
              Export PDF
            </Button>
            <Button onClick={exportExcel} variant="outlined" startIcon={<Download size={18} />} sx={{ borderColor: '#d1d5db', color: '#374151' }}>
              Export Excel
            </Button>
            <Button onClick={exportCSV} variant="outlined" startIcon={<Download size={18} />} sx={{ borderColor: '#d1d5db', color: '#374151' }}>
              Export CSV
            </Button>
          </div>
        </div>

        {/* Filters Panel */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm mb-8 flex flex-wrap gap-4 items-end">
          <div className="space-y-1.5 flex-grow max-w-sm">
            <label className="text-sm font-medium text-gray-700 flex items-center gap-2"><Filter size={14}/> Department Filter</label>
            <div className="relative">
              <select 
                value={deptFilter}
                onChange={(e) => setDeptFilter(e.target.value)}
                className="w-full appearance-none border border-gray-300 rounded-lg px-4 py-2 bg-gray-50 text-gray-700 focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="All Departments">All Departments</option>
                {Object.keys(data.departments).map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            </div>
          </div>
          
          <div className="flex-grow flex items-center gap-4 mt-6">
            <div className="bg-purple-50 text-purple-700 px-4 py-2 rounded-lg text-sm font-medium">
              Total Students: {filteredStudents.length}
            </div>
            <div className="bg-green-50 text-green-700 px-4 py-2 rounded-lg text-sm font-medium">
              Present Today: {presentFiltered}
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-8">
          
          {/* Pie Chart */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Today's Attendance</h3>
            <div className="h-[250px] relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    innerRadius={60}
                    outerRadius={90}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div className="text-center">
                  <span className="text-3xl font-bold text-gray-900">{attendanceFiltered}%</span>
                  <p className="text-xs text-gray-500">Overall Avg</p>
                </div>
              </div>
            </div>
            <div className="flex justify-center gap-6 mt-4">
              {pieData.map((entry, index) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index] }}></span>
                  <span className="text-gray-600">{entry.name} ({entry.value})</span>
                </div>
              ))}
            </div>
          </div>

          {/* AI Insights Reminder */}
          <div className="lg:col-span-2 bg-gradient-to-br from-purple-50 to-white p-6 rounded-2xl border border-purple-100 shadow-sm relative overflow-hidden flex flex-col justify-center">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <BrainCircuit size={120} />
            </div>
            
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-bold uppercase tracking-wider mb-4 border border-purple-200 self-start">
              <BrainCircuit size={14} /> AI Powered Analytics
            </div>
            
            <h3 className="text-xl font-bold text-gray-900 mb-2">Live Insights Available</h3>
            <p className="text-gray-600 mb-6 max-w-lg">
              Generate dynamic insights based on actual attendance records using Gemini AI. 
              Find out irregular attendance patterns, department performance, and detailed trends on the AI Analytics page.
            </p>
            
            <div>
              <Link to="/admin/insights">
                <Button variant="contained" color="primary" className="bg-gradient-primary rounded-xl px-6 py-2">
                  Go to AI Analytics
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Data Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-8">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-red-50/30">
            <h3 className="text-lg font-bold text-red-600 flex items-center gap-2">
              <AlertTriangle size={20} /> Low Attendance Watchlist (Below 75%)
            </h3>
            <span className="bg-red-100 text-red-700 text-xs font-bold px-3 py-1 rounded-full">
              {lowAttendanceStudents.length} Students
            </span>
          </div>
          <div className="overflow-x-auto">
            {lowAttendanceStudents.length > 0 ? (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                    <th className="px-6 py-4 font-medium">Student ID</th>
                    <th className="px-6 py-4 font-medium">Name</th>
                    <th className="px-6 py-4 font-medium">Department</th>
                    <th className="px-6 py-4 font-medium">Overall Attendance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {lowAttendanceStudents.map((student, i) => (
                    <tr key={i} className="hover:bg-red-50/50 transition-colors">
                      <td className="px-6 py-4 text-sm font-medium text-gray-900">{student.id}</td>
                      <td className="px-6 py-4 text-sm text-gray-600 font-medium">{student.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">{student.dept}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-red-600">{student.attendance}</span>
                          <div className="w-full h-1.5 bg-gray-200 rounded-full w-24">
                            <div className="h-full bg-red-500 rounded-full" style={{ width: student.attendance }}></div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="p-8 text-center text-gray-500">
                No students are currently falling below the 75% attendance threshold in this view.
              </div>
            )}
          </div>
        </div>

        {/* Full Directory Table */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-900">Attendance Scan Logs</h3>
            <span className="text-sm font-medium text-gray-500">{filteredLogs.length} Records</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Name</th>
                  <th className="px-6 py-4 font-medium">Student ID</th>
                  <th className="px-6 py-4 font-medium">Department</th>
                  <th className="px-6 py-4 font-medium">Role</th>
                  <th className="px-6 py-4 font-medium">Date & Time</th>
                  <th className="px-6 py-4 font-medium">Confidence</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredLogs.map((log, i) => (
                  <tr key={i} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-700 font-medium flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-purple-100 text-purple-700`}>
                        {log.displayName.charAt(0).toUpperCase()}
                      </div>
                      {log.displayName}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">{log.studentId}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{log.department}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 capitalize">{log.role}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      <div>{new Date(log.timestamp).toLocaleDateString()}</div>
                      <div className="text-xs text-gray-400">{new Date(log.timestamp).toLocaleTimeString()}</div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {log.confidence ? `${Math.round(log.confidence * 100)}%` : 'N/A'}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg font-medium text-xs border ${log.status === 'present' || log.status === 'Present' || log.status === 'success' || !log.status ? 'text-green-700 bg-green-50 border-green-100' : 'text-red-700 bg-red-50 border-red-100'}`}>
                        {log.status || 'Present'}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredLogs.length === 0 && (
                  <tr>
                    <td colSpan="7" className="px-6 py-8 text-center text-gray-500">
                      No attendance logs found for this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

    </DashboardLayout>
  )
}
