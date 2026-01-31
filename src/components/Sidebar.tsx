import { LayoutDashboard, Menu as MenuIcon, LogOut } from 'lucide-react';
import { Button } from './ui/button';
import { ThemeToggle } from './ThemeToggle';

type NavItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
};

type SidebarProps = {
  onLogout: () => void;
  visibleNavItems: NavItem[];
  activeView: string;
  setActiveView: (view: string) => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
};

export function Sidebar({
  onLogout,
  visibleNavItems,
  activeView,
  setActiveView,
  sidebarOpen,
  setSidebarOpen,
}: SidebarProps) {
  return (
    <aside
      className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:static inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transition-transform duration-300 ease-in-out flex flex-col`}
    >
      <div className="flex items-center justify-between p-6 border-b border-border shrink-0">
        <div className="flex items-center gap-2">
          <LayoutDashboard className="h-6 w-6 text-primary" />
          <h1 className="text-lg font-semibold">Chelsy's Burger MS</h1>
        </div>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <MenuIcon className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto p-4 space-y-1">
        <button
          onClick={() => {
            setActiveView('dashboard');
            setSidebarOpen(false);
          }}
          className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
            activeView === 'dashboard'
              ? 'bg-primary/10 text-primary'
              : 'text-foreground/70 hover:bg-accent hover:text-accent-foreground'
          }`}
        >
          <LayoutDashboard className="h-5 w-5" />
          <span>Dashboard</span>
        </button>

        {visibleNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => {
              setActiveView(item.id);
              setSidebarOpen(false);
            }}
            className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${
              activeView === item.id
                ? 'bg-primary/10 text-primary'
                : 'text-foreground/70 hover:bg-accent hover:text-accent-foreground'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-border shrink-0">
        <button
          onClick={() => {
            setSidebarOpen(false);
            onLogout();
          }}
          className="w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors text-destructive hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-5 w-5" />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
