import { useContext } from 'react';
import { AuthContext } from '../../context/AuthContext';
import { Pill, LayoutDashboard, Users, User, Calendar, Settings, LogOut, BookOpen } from 'lucide-react';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const { user, logout } = useContext(AuthContext);

  const adminLinks = [
    { id: 'stats', label: 'Dashboard Stats', icon: LayoutDashboard },
    { id: 'doctors', label: 'Manage Doctors', icon: Users },
    { id: 'patients', label: 'Manage Patients', icon: Users },
    { id: 'appointments', label: 'All Appointments', icon: Calendar },
  ];

  const doctorLinks = [
    { id: 'appointments', label: 'Patient Appointments', icon: Calendar },
    { id: 'blogs', label: 'My Blogs', icon: BookOpen },
    { id: 'profile', label: 'Edit Profile', icon: Settings },
  ];

  const patientLinks = [
    { id: 'appointments', label: 'My Appointments', icon: Calendar },
    { id: 'prescriptions', label: 'My Prescriptions', icon: Pill },
    { id: 'profile', label: 'My Profile', icon: User },
  ];

  const links = user?.role === 'admin' ? adminLinks : user?.role === 'doctor' ? doctorLinks : patientLinks;

  return (
    <div className="w-64 bg-white border-r border-gray-200 h-[calc(100vh-64px)] fixed left-0 top-16 flex flex-col shadow-sm">
      <div className="p-6">
        <h2 className="text-xl font-bold text-gray-800 capitalize">{user?.role} Panel</h2>
        <p className="text-sm text-gray-500 mt-1 truncate">{user?.email}</p>
      </div>

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = activeTab === link.id;
          return (
            <button
              key={link.id}
              onClick={() => setActiveTab(link.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium ${
                isActive
                  ? 'bg-primary text-white shadow-md'
                  : 'text-gray-600 hover:bg-sky-50 hover:text-primary'
              }`}
            >
              <Icon className="w-5 h-5" />
              {link.label}
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-gray-200">
        <button
          onClick={() => {
            logout();
            window.location.href = '/';
          }}
          className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all font-medium"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
