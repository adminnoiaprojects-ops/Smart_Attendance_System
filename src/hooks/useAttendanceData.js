import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs } from 'firebase/firestore';

export function useAttendanceData() {
  const [data, setData] = useState({
    users: [],
    logs: [],
    totalStudents: 0,
    presentStudents: 0,
    absentStudents: 0,
    attendancePercentage: 0,
    studentsList: [],
    departments: {}
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        const logsSnap = await getDocs(collection(db, 'attendance_logs'));
        
        const users = [];
        usersSnap.forEach(doc => users.push(doc.data()));
        
        const logs = [];
        logsSnap.forEach(doc => logs.push({ id: doc.id, ...doc.data() }));
        
        // Sort logs newest first for activity feeds
        logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

        // Filter to students only (assuming users without a role are also students for demo purposes)
        const students = users.filter(u => u.role === 'student' || !u.role);
        
        // Find total unique days attendance has been recorded globally
        const uniqueDays = new Set(logs.map(log => new Date(log.timestamp).toDateString())).size;
        const totalDays = Math.max(uniqueDays, 1); // Avoid division by zero
        
        const today = new Date().toDateString();
        
        // Calculate attendance per student
        const studentsList = students.map(student => {
          const userLogs = logs.filter(log => log.uid === student.uid);
          const presentToday = userLogs.some(log => new Date(log.timestamp).toDateString() === today);
          const uniqueUserDays = new Set(userLogs.map(log => new Date(log.timestamp).toDateString())).size;
          const attendancePercent = Math.round((uniqueUserDays / totalDays) * 100);

          const assignedDept = student.department || 'Unassigned';

          return {
            id: student.uid ? student.uid.substring(0, 8).toUpperCase() : 'UNKNOWN',
            uid: student.uid,
            name: student.displayName || 'Unknown Student',
            dept: assignedDept,
            attendance: `${attendancePercent}%`,
            attendanceValue: attendancePercent,
            presentToday: presentToday
          };
        });

        const totalStudents = studentsList.length;
        const presentStudents = studentsList.filter(s => s.presentToday).length;
        const absentStudents = totalStudents - presentStudents;
        
        const avgAttendance = totalStudents > 0 
          ? Math.round(studentsList.reduce((acc, curr) => acc + curr.attendanceValue, 0) / totalStudents)
          : 0;

        // Group by department
        const departments = {};
        studentsList.forEach(student => {
          if (!departments[student.dept]) {
            departments[student.dept] = {
              name: student.dept,
              totalStudents: 0,
              presentToday: 0,
              attendanceSum: 0
            };
          }
          departments[student.dept].totalStudents++;
          if (student.presentToday) departments[student.dept].presentToday++;
          departments[student.dept].attendanceSum += student.attendanceValue;
        });

        // Compute department percentages
        Object.keys(departments).forEach(key => {
          departments[key].attendancePercentage = Math.round(departments[key].attendanceSum / departments[key].totalStudents);
        });

        // Compute weekly global trends (last 5 days)
        const weeklyTrends = [];
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        for (let i = 4; i >= 0; i--) {
          const d = new Date();
          d.setDate(d.getDate() - i);
          const dateStr = d.toDateString();
          const presentCount = new Set(logs.filter(l => new Date(l.timestamp).toDateString() === dateStr).map(l => l.uid)).size;
          const totalCount = studentsList.length;
          const presentPercent = totalCount > 0 ? Math.round((presentCount / totalCount) * 100) : 0;
          
          weeklyTrends.push({
            name: dayNames[d.getDay()],
            present: presentPercent,
            absent: 100 - presentPercent,
            presentCount,
            absentCount: totalCount - presentCount
          });
        }

        setData({
          users,
          logs,
          totalStudents,
          presentStudents,
          absentStudents,
          attendancePercentage: avgAttendance,
          studentsList,
          departments,
          weeklyTrends
        });
        
      } catch (err) {
        console.error("Error fetching data:", err);
        setError(err);
      } finally {
        setLoading(false);
      }
    }
    
    fetchData();
  }, []);

  return { data, loading, error };
}
