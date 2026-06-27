import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '@/lib/AuthContext';
import { useQuery } from '@tanstack/react-query';
import { 
  LayoutDashboard, Wallet, ArrowDownToLine, ArrowUpFromLine, 
  Users, BarChart3, Headphones, Bell, Settings, LogOut, 
  TrendingUp, Menu, X, ChevronRight
} from 'lucide-react';
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Notification } from "@/api/entities";

const userLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'dashboard' },
  { to: '/dashboard/deposit', icon: ArrowDownToLine, label: 'deposit' },
  { to: '/dashboard/withdraw', icon: ArrowUpFromLine, label: 'withdraw' },
  { to: '/dashboard/traders', icon: Users, label: 'copy trading' },
  { to: '/dashboard/terminal', icon: BarChart3, label: 'terminal' },
  { to: '/dashboard/support', icon: Headphones, label: 'support' },
  { to: '/dashboard/notifications', icon: Bell, label: 'notifications' },
  { to: '/dashboard/settings', icon: Settings, label: 'settings' },
];

const adminLinks = [
  { to: '/admin', icon: LayoutDashboard, label: 'overview' },
  { to: '/admin/users', icon: Users, label: 'users' },
  { to: '/admin/deposits', icon: ArrowDownToLine, label: 'deposits' },
  { to: '/admin/withdrawals', icon: ArrowUpFromLine, label: 'withdrawals' },
  { to: '/admin/traders', icon: TrendingUp, label: 'traders' },
  { to: '/admin/support', icon: Headphones, label: 'support' },
  { to: '/admin/notifications', icon: Bell, label: 'notifications' },
];

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { user, logout } = useAuth();
  
  const isAdmin = location.pathname.startsWith('/admin');
  const links = isAdmin ? adminLinks : userLinks;

  const { data: unreadNotifs = [] } = useQuery({
    queryKey: ['unread-notifs', user?.id],
    queryFn: () => Notification.filter({ user_id: user?.id, is_read: false }),
    enabled: !!user?.id,
  });

  return (
    <div className="dark min-h-screen bg-navy-dark flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex w-64 flex-col bg-navy border-r border-white/[0.06] fixed inset-y-0 left-0 z-40">
        <div className="p-5 border-b border-white/[0.06]">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <TrendingUp className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-display font-bold text-white">bearfund</span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {links.map(link => {
            const active = location.pathname === link.to;
            return (
              <Link key={link.to} to={link.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  active ? 'bg-primary/10 text-primary' : 'text-white/50 hover:text-white hover:bg-white/[0.04]'
                }`}>
                <link.icon className="w-4 h-4" />
                {link.label}
                {link.label === 'notifications' && unreadNotifs.length > 0 && (
                  <Badge className="ml-auto bg-primary/20 text-primary text-[10px] px-1.5 py-0">{unreadNotifs.length}</Badge>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.06]">
          <div className="flex items-center gap-3 mb-3 px-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-xs font-semibold text-primary">{user?.full_name?.[0]?.toUpperCase() || 'U'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{user?.full_name || 'user'}</p>
              <p className="text-xs text-white/40 truncate">{user?.email}</p>
            </div>
          </div>
          <Button variant="ghost" className="w-full justify-start text-white/40 hover:text-red-400 hover:bg-red-400/5 text-sm"
            onClick={() => logout()}>
            <LogOut className="w-4 h-4 mr-2" /> sign out
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-navy/95 backdrop-blur-xl border-b border-white/[0.06]">
        <div className="flex items-center justify-between px-4 h-14">
          <button onClick={() => setSidebarOpen(true)} className="text-white"><Menu className="w-5 h-5" /></button>
          <Link to="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="text-base font-display font-bold text-white">bearfund</span>
          </Link>
          <Link to={isAdmin ? '/admin/notifications' : '/dashboard/notifications'} className="relative text-white">
            <Bell className="w-5 h-5" />
            {unreadNotifs.length > 0 && <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full text-[9px] font-bold flex items-center justify-center">{unreadNotifs.length}</span>}
          </Link>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/60" onClick={() => setSidebarOpen(false)} />
          <div className="relative w-72 bg-navy border-r border-white/[0.06] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-white/[0.06]">
              <span className="text-lg font-display font-bold text-white">bearfund</span>
              <button onClick={() => setSidebarOpen(false)} className="text-white/60"><X className="w-5 h-5" /></button>
            </div>
            <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
              {links.map(link => {
                const active = location.pathname === link.to;
                return (
                  <Link key={link.to} to={link.to} onClick={() => setSidebarOpen(false)}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      active ? 'bg-primary/10 text-primary' : 'text-white/50 hover:text-white hover:bg-white/[0.04]'
                    }`}>
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 lg:ml-64 pt-14 lg:pt-0 min-h-screen">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}