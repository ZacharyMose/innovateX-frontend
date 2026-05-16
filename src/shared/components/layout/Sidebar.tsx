import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Rocket, 
  ShieldCheck, 
  Handshake, 
  BarChart3, 
  LogOut,
  Settings,
  Users,
  ShoppingBag
} from 'lucide-react';
import { useLayoutStore } from '../../lib/layoutStore';
import { useAuthStore } from '../../lib/authStore';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: any[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
  { icon: Rocket, label: 'Pipeline', path: '/pipeline' },
  { icon: ShieldCheck, label: 'IP Management', path: '/ip' },
  { icon: Handshake, label: 'Commercialization', path: '/commercialization' },
  { icon: ShoppingBag, label: 'Marketplace', path: '/marketplace' },
  { icon: BarChart3, label: 'Impact', path: '/impact' },
  { icon: Users, label: 'User Management', path: '/users' },
];

export const Sidebar: React.FC = () => {
  const isSidebarOpen = useLayoutStore((state) => state.isSidebarOpen);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const filteredNavItems = navItems.filter(item => {
    const role = user?.role;
    switch (role) {
      case 'ADMIN':
        return true;
      case 'INNOVATOR':
        return ['Dashboard', 'Pipeline', 'IP Management', 'Commercialization'].includes(item.label);
      case 'MENTOR':
        return ['Dashboard', 'Pipeline', 'IP Management'].includes(item.label);
      case 'INVESTOR':
        return ['Dashboard', 'Marketplace', 'Impact'].includes(item.label);
      default:
        return item.label === 'Dashboard';
    }
  });

  return (
    <aside className={cn(
      "fixed left-0 top-0 h-screen bg-white border-r border-gray-200 transition-all duration-300 z-50",
      isSidebarOpen ? "w-64" : "w-20"
    )}>
      <div className="flex flex-col h-full">
        {/* Logo Section */}
        <div className="h-16 flex items-center px-6 border-b border-gray-100">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <Rocket className="text-white w-5 h-5" />
          </div>
          {isSidebarOpen && (
            <span className="ml-3 font-bold text-xl tracking-tight text-gray-900">
              Innovate<span className="text-primary">X</span>
            </span>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-6 px-3 space-y-1">
          {filteredNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => cn(
                "flex items-center px-3 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-primary text-white shadow-lg shadow-primary/20" 
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
              )}
            >
              <item.icon className={cn("w-5 h-5", isSidebarOpen ? "mr-3" : "mx-auto")} />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* Bottom Actions */}
        <div className="p-3 border-t border-gray-100 space-y-1">
          <button className="w-full flex items-center px-3 py-3 rounded-xl text-gray-500 hover:bg-gray-50 hover:text-gray-900 transition-all">
            <Settings className={cn("w-5 h-5", isSidebarOpen ? "mr-3" : "mx-auto")} />
            {isSidebarOpen && <span className="font-medium">Settings</span>}
          </button>
          <button 
            onClick={logout}
            className="w-full flex items-center px-3 py-3 rounded-xl text-red-500 hover:bg-red-50 transition-all"
          >
            <LogOut className={cn("w-5 h-5", isSidebarOpen ? "mr-3" : "mx-auto")} />
            {isSidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </div>
    </aside>
  );
};
