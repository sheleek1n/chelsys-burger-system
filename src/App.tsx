import { useState, useEffect } from 'react';
import {
  UtensilsCrossed,
  Package,
  Truck,
  ShoppingCart,
  FileText,
  Menu as MenuIcon,
  AlertTriangle,
  Settings as SettingsIcon,
} from 'lucide-react';
import { Login } from './pages/Login';
import { MenuManagement } from './components/MenuManagement';
import { InventoryManagement } from './components/InventoryManagement';
import { DeliveryManagement } from './components/DeliveryManagement';
import { OrderManagement } from './components/OrderManagement';
import { FinancialReports } from './components/FinancialReports';
import { POSPage } from './components/POSPage';
import { Settings } from './components/Settings';
import { ThemeProvider } from 'next-themes';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Toaster } from './components/ui/sonner';
import { ThemeToggle } from './components/ThemeToggle';
import { Sidebar } from './components/Sidebar';
import { DataProvider } from './context/DataContext';
import type { User } from './types';

type NavigationItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
  component: React.ReactNode;
};

// Navigation items are built inside App() so DeliveryManagement gets the currentUser prop.
// Other items don't need it, so they're defined statically here and combined in App.
const staticNavigationItems: Omit<NavigationItem, 'component'>[] = [
  { id: 'pos', label: 'POS / Create Order', icon: <ShoppingCart className="h-5 w-5" /> },
  { id: 'menu', label: 'Menu & Pricing', icon: <UtensilsCrossed className="h-5 w-5" /> },
  { id: 'inventory', label: 'Inventory', icon: <Package className="h-5 w-5" /> },
  { id: 'delivery', label: 'Delivery & PO', icon: <Truck className="h-5 w-5" /> },
  { id: 'orders', label: 'Orders & Payments', icon: <ShoppingCart className="h-5 w-5" /> },
  { id: 'reports', label: 'Financial Reports', icon: <FileText className="h-5 w-5" /> },
  { id: 'settings', label: 'Settings', icon: <SettingsIcon className="h-5 w-5" /> },
];

const STAFF_HIDDEN_NAV_IDS = ['menu', 'inventory', 'delivery', 'reports', 'settings'];

function Dashboard({ onNavigate }: { onNavigate: (view: string) => void }) {
  const [stats, setStats] = useState({
    totalRevenue: 0,
    todayOrders: 0,
    activeMenuItems: 0,
    lowStockCount: 0,
  });

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await window.electronAPI.getDashboardStats();
        if (mounted) setStats(data);
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const handleCreateOrder = () => {
    console.log('🛒 Quick Action: Create New Order clicked');
    onNavigate('pos');
  };

  const handleAddMenuItem = () => {
    console.log('🍕 Quick Action: Add Menu Item clicked');
    onNavigate('menu');
  };

  const handleCreatePurchaseOrder = () => {
    console.log('📦 Quick Action: Create Purchase Order clicked');
    onNavigate('delivery');
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-foreground">Dashboard</h1>
        <p className="text-muted-foreground">Chelsy's Burger Management System Overview</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <UtensilsCrossed className="h-5 w-5" />
              Menu Items
            </CardTitle>
            <CardDescription>Active menu items</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.activeMenuItems}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5" />
              Low Stock Alerts
            </CardTitle>
            <CardDescription>Ingredients at or below reorder level</CardDescription>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl ${stats.lowStockCount > 0 ? 'text-red-600 dark:text-red-400 font-semibold' : ''}`}>
              {stats.lowStockCount}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5" />
              Today's Orders
            </CardTitle>
            <CardDescription>Orders processed</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{stats.todayOrders}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Revenue
            </CardTitle>
            <CardDescription>Today's revenue</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl text-green-600 dark:text-green-400">
              ₱{stats.totalRevenue.toFixed(2)}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common tasks and operations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleCreateOrder}
            >
              <ShoppingCart className="h-4 w-4 mr-2" />
              Create New Order
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleAddMenuItem}
            >
              <UtensilsCrossed className="h-4 w-4 mr-2" />
              Add Menu Item
            </Button>
            <Button
              variant="outline"
              className="w-full justify-start"
              onClick={handleCreatePurchaseOrder}
            >
              <Truck className="h-4 w-4 mr-2" />
              Create Purchase Order
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Map of components by nav id — DeliveryManagement needs currentUser
  const componentMap: Record<string, React.ReactNode> = {
    pos: <POSPage />,
    menu: <MenuManagement />,
    inventory: <InventoryManagement />,
    delivery: <DeliveryManagement currentUser={currentUser!} />,
    orders: <OrderManagement />,
    reports: <FinancialReports />,
    settings: <Settings />,
  };

  const navigationItems: NavigationItem[] = staticNavigationItems.map((item) => ({
    ...item,
    component: componentMap[item.id],
  }));

  const visibleNavItems =
    currentUser?.role === 'staff'
      ? navigationItems.filter((item) => !STAFF_HIDDEN_NAV_IDS.includes(item.id))
      : navigationItems;

  if (currentUser === null) {
    return (
      <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
        <Login onLogin={setCurrentUser} />
      </ThemeProvider>
    );
  }

  const renderContent = () => {
    if (activeView === 'dashboard') {
      return <Dashboard onNavigate={setActiveView} />;
    }
    const item = navigationItems.find(i => i.id === activeView);
    return item?.component || <Dashboard onNavigate={setActiveView} />;
  };

  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <DataProvider>
        <div className="flex h-screen bg-background">
          <Toaster />

          {/* Sidebar */}
          <Sidebar
            onLogout={() => setCurrentUser(null)}
            visibleNavItems={visibleNavItems}
            activeView={activeView}
            setActiveView={setActiveView}
            sidebarOpen={sidebarOpen}
            setSidebarOpen={setSidebarOpen}
          />

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto bg-background">
            <div className="md:hidden p-4 bg-card border-b border-border">
              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSidebarOpen(true)}
                >
                  <MenuIcon className="h-5 w-5 mr-2" />
                  Menu
                </Button>
                <ThemeToggle />
              </div>
            </div>
            {renderContent()}
          </main>

          {/* Overlay for mobile */}
          {sidebarOpen && (
            <div
              className="fixed inset-0 bg-black/50 z-40 md:hidden"
              onClick={() => setSidebarOpen(false)}
            />
          )}
        </div>
      </DataProvider>
    </ThemeProvider>
  );
}
