import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, Users, CalendarCheck, FileText, BarChart2, 
  Building2, Settings, ScanFace, GraduationCap, Presentation, Bell, LogOut
} from 'lucide-react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

export default function Sidebar() {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Error signing out: ", error);
    }
  };

  const navItems = [
    { name: 'Admin Dashboard', path: '/admin', icon: LayoutDashboard },
    { name: 'Student Dashboard', path: '/student', icon: GraduationCap },
    { name: 'Teacher Dashboard', path: '/teacher', icon: Presentation },
    { name: 'Face Registration', path: '/admin/register-face', icon: ScanFace },
    { name: 'Attendance', path: '/attendance', icon: CalendarCheck },
    { name: 'Reports', path: '/admin/reports', icon: FileText },
    { name: 'AI Analytics', path: '/admin/insights', icon: BarChart2 },
    { name: 'Departments', path: '/admin/departments', icon: Building2 },
    { name: 'Notifications', path: '/notifications', icon: Bell },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full z-20 hidden md:flex">
      <div className="h-16 flex items-center px-6 border-b border-gray-100">
        <span className="text-xl font-bold text-gray-800 tracking-tight">
          SmartAttend<span className="text-purple-600">.ai</span>
        </span>
      </div>
      
      <nav className="flex-grow py-6 px-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.name}
              to={item.path} 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
                isActive 
                  ? 'bg-purple-50 text-purple-700' 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <item.icon size={20} /> {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-100 bg-white space-y-1">
        <Link 
          to="/settings" 
          className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-colors ${
            location.pathname === '/settings'
              ? 'bg-purple-50 text-purple-700' 
              : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          <Settings size={20} /> Settings
        </Link>
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-red-600 hover:bg-red-50 transition-colors"
        >
          <LogOut size={20} /> Logout
        </button>
      </div>
    </aside>
  );
}
