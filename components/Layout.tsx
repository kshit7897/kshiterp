import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Home, Users, Package, FileText, Settings, LogOut, Plus, Menu, X, ArrowUpRight, ArrowDownLeft, List } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Helper to determine active link
  const isActive = (path: string) => location.pathname === path;

  const handleLogout = () => {
    localStorage.removeItem('user_session');
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: <Home size={20} /> },
    { name: 'Transactions', path: '/transactions', icon: <List size={20} /> },
    { name: 'Parties', path: '/parties', icon: <Users size={20} /> },
    { name: 'Inventory', path: '/inventory', icon: <Package size={20} /> },
    { name: 'Reports', path: '/reports', icon: <FileText size={20} /> },
    { name: 'Settings', path: '/settings', icon: <Settings size={20} /> },
  ];

  const MobileNav = () => (
    <div className="md:hidden fixed bottom-0 left-0 w-full h-16 bg-white border-t border-slate-200 flex justify-around items-center z-40 px-2 shadow-[0_-2px_10px_rgba(0,0,0,0.05)] print:hidden">
      <button 
        onClick={() => navigate('/')} 
        className={`flex flex-col items-center p-2 ${isActive('/') ? 'text-blue-600' : 'text-slate-400'}`}
      >
        <Home size={24} />
        <span className="text-[10px] font-medium mt-1">Home</span>
      </button>

      <button 
        onClick={() => navigate('/parties')} 
        className={`flex flex-col items-center p-2 ${isActive('/parties') ? 'text-blue-600' : 'text-slate-400'}`}
      >
        <Users size={24} />
        <span className="text-[10px] font-medium mt-1">Parties</span>
      </button>

      {/* FAB - Central Action */}
      <div className="relative -top-6">
        <button 
          onClick={() => navigate('/transaction/new')}
          className="bg-blue-600 hover:bg-blue-700 text-white rounded-full p-4 shadow-lg shadow-blue-600/30 transition-transform active:scale-95"
        >
          <Plus size={28} />
        </button>
      </div>

      <button 
        onClick={() => navigate('/inventory')} 
        className={`flex flex-col items-center p-2 ${isActive('/inventory') ? 'text-blue-600' : 'text-slate-400'}`}
      >
        <Package size={24} />
        <span className="text-[10px] font-medium mt-1">Stock</span>
      </button>

      <button 
        onClick={() => navigate('/reports')} 
        className={`flex flex-col items-center p-2 ${isActive('/reports') ? 'text-blue-600' : 'text-slate-400'}`}
      >
        <FileText size={24} />
        <span className="text-[10px] font-medium mt-1">Reports</span>
      </button>
    </div>
  );

  const SidebarContent = () => (
    <>
      <div className="p-6 border-b border-slate-800 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-white tracking-wide">Gurukrupa ERP</h1>
          <p className="text-xs text-slate-500 mt-1">v1.1.0 • Enterprise</p>
        </div>
        {/* Close Button for Mobile Drawer */}
        <button onClick={() => setIsSidebarOpen(false)} className="md:hidden text-slate-400 hover:text-white">
          <X size={24} />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        
        {/* Quick Actions */}
        <div className="mb-6 px-4 grid grid-cols-2 gap-2">
            <button 
              onClick={() => { navigate('/transaction/new'); setIsSidebarOpen(false); }}
              className="flex flex-col items-center justify-center p-3 bg-green-600 hover:bg-green-700 text-white rounded-lg text-xs font-bold transition-colors"
            >
               <ArrowUpRight size={18} className="mb-1" />
               New Sale
            </button>
            <button 
               onClick={() => { navigate('/transaction/new'); setIsSidebarOpen(false); }}
               className="flex flex-col items-center justify-center p-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition-colors"
            >
               <ArrowDownLeft size={18} className="mb-1" />
               Purchase
            </button>
        </div>

        <div className="px-4 mb-2 text-xs font-bold text-slate-600 uppercase tracking-wider">Menu</div>
        
        {navItems.map((item) => (
          <button
            key={item.path}
            onClick={() => { navigate(item.path); setIsSidebarOpen(false); }}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              isActive(item.path) 
                ? 'bg-slate-800 text-white shadow-lg shadow-black/20' 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
            }`}
          >
            {item.icon}
            <span className="font-medium text-sm">{item.name}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-red-400 hover:bg-red-900/10 hover:text-red-300 transition-colors"
        >
          <LogOut size={20} />
          <span className="font-medium text-sm">Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-slate-50">
      
      {/* Mobile Header with Hamburger */}
      <div className="md:hidden h-14 bg-white border-b border-slate-200 flex items-center px-4 justify-between sticky top-0 z-30 print:hidden shadow-sm">
          <div className="flex items-center gap-3">
            <button onClick={() => setIsSidebarOpen(true)} className="text-slate-700 active:bg-slate-100 p-1 rounded">
              <Menu size={24} />
            </button>
            <span className="font-bold text-slate-800 text-lg">Gurukrupa ERP</span>
          </div>
          <button onClick={handleLogout} className="text-slate-500"><LogOut size={18}/></button>
      </div>

      {/* Mobile Drawer Overlay */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside 
        className={`fixed inset-y-0 left-0 z-50 w-[280px] bg-[#0f172a] text-slate-300 transform transition-transform duration-300 ease-in-out print:hidden ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 md:static md:float-left md:h-screen`}
      >
        <SidebarContent />
      </aside>

      {/* Main Content Area */}
      <div className="md:ml-[280px] pb-24 md:pb-0 min-h-screen transition-all">
        <main className="p-4 md:p-8 max-w-7xl mx-auto animate-fade-in">
          {children}
        </main>
      </div>

      <MobileNav />
    </div>
  );
};

export default Layout;