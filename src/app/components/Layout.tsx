import { Outlet, useNavigate, useLocation } from 'react-router';
import { motion } from 'motion/react';
import { Home, ClipboardList, BarChart3, Settings } from 'lucide-react';
import { StoreProvider } from './StoreContext';

const NAV_ITEMS = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/logs', icon: ClipboardList, label: 'Logs' },
  { path: '/progress', icon: BarChart3, label: 'Progress' },
  { path: '/settings', icon: Settings, label: 'Settings' },
];

export function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <StoreProvider>
      <div className="h-full flex flex-col bg-[#0a0a0a]">
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>

        {/* Bottom Navigation */}
        <div className="fixed bottom-0 left-0 right-0 z-50">
          <div className="bg-[#0a0a0a]/90 backdrop-blur-xl border-t border-[#1a1a1a]">
            <div className="max-w-lg mx-auto flex items-center justify-around py-2 px-6">
              {NAV_ITEMS.map(({ path, icon: Icon, label }) => {
                const isActive = location.pathname === path;
                return (
                  <button
                    key={path}
                    onClick={() => navigate(path)}
                    className="flex flex-col items-center gap-0.5 py-1 px-3 relative"
                  >
                    <div className="relative">
                      <Icon
                        size={22}
                        className={`transition-colors ${
                          isActive ? 'text-[#CCFF00]' : 'text-[#555]'
                        }`}
                      />
                      {isActive && (
                        <motion.div
                          layoutId="nav-glow"
                          className="absolute -inset-2 rounded-full bg-[#CCFF00]/10 -z-10"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                        />
                      )}
                    </div>
                    <span
                      className={`text-[10px] transition-colors ${
                        isActive ? 'text-[#CCFF00]' : 'text-[#444]'
                      }`}
                    >
                      {label}
                    </span>
                  </button>
                );
              })}
            </div>
            {/* Safe area for iPhone */}
            <div className="h-[env(safe-area-inset-bottom)]" />
          </div>
        </div>
      </div>
    </StoreProvider>
  );
}