import React from 'react'
import { Link } from 'react-router-dom'
import DashboardLayout from '../components/DashboardLayout'
import { 
  Users, Presentation, Calendar, Clock, 
  CheckCircle2, XCircle, MoreVertical, Download,
  Filter
} from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { useAuth } from '../contexts/AuthContext'
import { useAttendanceData } from '../hooks/useAttendanceData'
import { CircularProgress } from '@mui/material'
import * as XLSX from 'xlsx'

export default function TeacherDashboard() {
  const { userProfile } = useAuth();
  const { data, loading } = useAttendanceData();

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
          <CircularProgress color="secondary" />
          <p className="text-gray-500">Loading teacher dashboard...</p>
        </div>
      </DashboardLayout>
    )
  }

  // Teacher's department
  const teacherDept = userProfile?.department || 'CSE'; // Fallback to CSE if not set

  // Filter students in this department
  const deptStudents = data.studentsList.filter(s => s.dept === teacherDept);
  const totalDeptStudents = deptStudents.length;

  // Filter logs for this department
  const deptStudentIds = new Set(deptStudents.map(s => s.uid));
  const deptLogs = data.logs.filter(log => deptStudentIds.has(log.uid));

  // Compute stats for department
  const presentToday = deptStudents.filter(s => s.presentToday).length;
  const avgAttendance = totalDeptStudents > 0 
    ? Math.round(deptStudents.reduce((acc, curr) => acc + curr.attendanceValue, 0) / totalDeptStudents)
    : 0;

  const uniqueClassesToday = new Set(deptLogs.filter(log => new Date(log.timestamp).toDateString() === new Date().toDateString()).map(log => new Date(log.timestamp).getHours())).size || 1; // mock classes today based on distinct hours

  // Prepare chart data (Last 5 days for this department)
  const chartData = [];
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  for (let i = 4; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toDateString();
    
    const dayLogs = deptLogs.filter(log => new Date(log.timestamp).toDateString() === dateStr);
    const presentCount = new Set(dayLogs.map(l => l.uid)).size;
    const absentCount = totalDeptStudents - presentCount;
    
    chartData.push({
      name: days[d.getDay()],
      present: presentCount,
      absent: absentCount
    });
  }

  const exportCSV = () => {
    const sheetData = deptLogs.map(log => {
      const student = deptStudents.find(s => s.uid === log.uid) || { name: 'Unknown', id: 'N/A' };
      return {
        'Student ID': student.id,
        'Name': student.name,
        'Department': teacherDept,
        'Time': new Date(log.timestamp).toLocaleString(),
        'Method': log.method || 'Face Recognition',
        'Status': log.status === 'present' || log.status === 'Present' || log.status === 'success' || !log.status ? 'Present' : 'Failed'
      }
    });
    const worksheet = XLSX.utils.json_to_sheet(sheetData);
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", `${teacherDept}_attendance_logbook.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <DashboardLayout>
      <div className="space-y-8">
        
        {/* Teacher Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{userProfile?.displayName || 'Teacher'}</h1>
            <p className="text-gray-500 font-medium">Faculty • {teacherDept} Department</p>
          </div>
          <Link to="/attendance">
            <button className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2.5 rounded-xl font-medium shadow-md transition-colors flex items-center gap-2">
              <Presentation size={18} /> Start Live Session
            </button>
          </Link>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Users size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Total Dept Students</p>
              <h3 className="text-2xl font-bold text-gray-900">{totalDeptStudents}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <Calendar size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Classes Logged Today</p>
              <h3 className="text-2xl font-bold text-gray-900">{uniqueClassesToday}</h3>
            </div>
          </div>
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-green-50 text-green-600 flex items-center justify-center shrink-0">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-500">Avg Attendance</p>
              <h3 className="text-2xl font-bold text-green-600">{avgAttendance}%</h3>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Department Attendance Trend Chart */}
          <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-bold text-gray-900">Department Daily Trend</h3>
              <button className="text-gray-400 hover:text-gray-600"><MoreVertical size={20} /></button>
            </div>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b'}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b'}} />
                  <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Bar dataKey="present" name="Present" stackId="a" fill="#8b5cf6" radius={[0, 0, 4, 4]} barSize={40} />
                  <Bar dataKey="absent" name="Absent" stackId="a" fill="#f1f5f9" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Department Activity */}
          <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex flex-col h-[400px]">
            <h3 className="text-lg font-bold text-gray-900 mb-6 shrink-0">Recent Activity</h3>
            <div className="space-y-4 overflow-y-auto flex-grow pr-2">
              {deptLogs.slice(0, 5).map((log, i) => {
                const student = deptStudents.find(s => s.uid === log.uid) || { name: 'Unknown' };
                const timeStr = new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                return (
                  <div key={i} className={`p-4 rounded-xl border ${log.status === 'present' || log.status === 'Present' || log.status === 'success' || !log.status ? 'border-purple-200 bg-purple-50' : 'border-gray-100 bg-gray-50'}`}>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className={`font-bold ${log.status === 'present' || log.status === 'Present' || log.status === 'success' || !log.status ? 'text-purple-900' : 'text-gray-900'}`}>{student.name}</h4>
                    </div>
                    <p className="text-sm text-gray-500 mb-3">{student.id} • {timeStr}</p>
                    <div className="flex justify-between items-center text-sm">
                      <span className="font-medium text-gray-600">Status:</span>
                      <span className={`font-bold ${log.status === 'present' || log.status === 'Present' || log.status === 'success' || !log.status ? 'text-green-600' : 'text-red-600'}`}>
                        {log.status === 'present' || log.status === 'Present' || log.status === 'success' || !log.status ? 'Present' : 'Failed'}
                      </span>
                    </div>
                  </div>
                )
              })}
              {deptLogs.length === 0 && (
                <p className="text-gray-500 text-sm text-center mt-4">No recent activity.</p>
              )}
            </div>
          </div>
          
        </div>

        {/* Recent Attendance Logs */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center">
            <h3 className="text-lg font-bold text-gray-900">Live Attendance Logbook</h3>
            <div className="flex gap-2">
              <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 text-gray-600" title="Filter (UI Only)"><Filter size={18}/></button>
              <button onClick={exportCSV} className="p-2 border border-gray-200 rounded-lg hover:bg-purple-50 text-purple-600 border-purple-200" title="Download CSV"><Download size={18}/></button>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50 text-gray-500 text-sm uppercase tracking-wider">
                  <th className="px-6 py-4 font-medium">Student Info</th>
                  <th className="px-6 py-4 font-medium">Class/Dept</th>
                  <th className="px-6 py-4 font-medium">Time Logged</th>
                  <th className="px-6 py-4 font-medium">Method</th>
                  <th className="px-6 py-4 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {deptLogs.slice(0, 10).map((log, i) => {
                  const student = deptStudents.find(s => s.uid === log.uid) || { name: 'Unknown User', id: 'N/A' };
                  const timeObj = new Date(log.timestamp);
                  return (
                    <tr key={log.id || i} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-medium text-gray-900">{student.name}</div>
                        <div className="text-xs text-gray-500">{student.id}</div>
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{teacherDept}</td>
                      <td className="px-6 py-4 text-sm text-gray-600">
                        {timeObj.toLocaleDateString()} {timeObj.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-600">{log.method || 'Face Recognition'}</td>
                      <td className="px-6 py-4">
                        {log.status === 'present' || log.status === 'Present' || log.status === 'success' || !log.status ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-100 text-green-700 text-xs font-medium">
                            <CheckCircle2 size={14} /> Present
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-red-100 text-red-700 text-xs font-medium">
                            <XCircle size={14} /> Failed
                          </span>
                        )}
                      </td>
                    </tr>
                  )
                })}
                {deptLogs.length === 0 && (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                      No attendance logs found for your department.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </DashboardLayout>
  )
}
