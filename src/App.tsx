import { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  UtensilsCrossed,
  Users,
  Package,
  Truck,
  MessageSquare,
  ShoppingCart,
  Box,
  FileText,
  Menu as MenuIcon
} from 'lucide-react';
import { MenuManagement } from './components/MenuManagement';
import { StaffManagement } from './components/StaffManagement';
import { InventoryManagement } from './components/InventoryManagement';
import { DeliveryManagement } from './components/DeliveryManagement';
import { ComplaintManagement } from './components/ComplaintManagement';
import { OrderManagement } from './components/OrderManagement';
import { RawMaterialsManagement } from './components/RawMaterialsManagement';
import { FinancialReports } from './components/FinancialReports';
import { ThemeProvider } from 'next-themes';
import { Button } from './components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './components/ui/card';
import { Toaster } from './components/ui/sonner';
import { ThemeToggle } from './components/ThemeToggle';
import { DataProvider, useData } from './context/DataContext';
import { StaffStatus } from './types/schema';

type NavigationItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
  component: React.ReactNode;
};

const navigationItems: NavigationItem[] = [
  {
    id: 'menu',
    label: 'Menu & Pricing',
    icon: <UtensilsCrossed className="h-5 w-5" />,
    component: <MenuManagement />
  },
  {
    id: 'staff',
    label: 'Staff Management',
    icon: <Users className="h-5 w-5" />,
    component: <StaffManagement />
  },
  {
    id: 'inventory',
    label: 'Inventory',
    icon: <Package className="h-5 w-5" />,
    component: <InventoryManagement />
  },
  {
    id: 'delivery',
    label: 'Delivery & PO',
    icon: <Truck className="h-5 w-5" />,
    component: <DeliveryManagement />
  },
  {
    id: 'complaints',
    label: 'Complaints',
    icon: <MessageSquare className="h-5 w-5" />,
    component: <ComplaintManagement />
  },
  {
    id: 'orders',
    label: 'Orders & Payments',
    icon: <ShoppingCart className="h-5 w-5" />,
    component: <OrderManagement />
  },
  {
    id: 'raw-materials',
    label: 'Raw Materials',
    icon: <Box className="h-5 w-5" />,
    component: <RawMaterialsManagement />
  },
  {
    id: 'reports',
    label: 'Financial Reports',
    icon: <FileText className="h-5 w-5" />,
    component: <FinancialReports />
  }
];

function Dashboard({ onNavigate }: { onNavigate: (view: string) => void }) {
  const { menuItems, staff, orders } = useData();
  const [metrics, setMetrics] = useState({
    menuItemsCount: 0,
    staffCount: 0,
    todayOrdersCount: 0,
    todayRevenue: 0,
  });

  useEffect(() => {
    try {
      // Calculate menu items count (only available items)
      const availableMenuItems = menuItems.filter(item => item.Availability === true);
      const menuItemsCount = availableMenuItems.length;
      console.log('📊 Menu Items Count:', menuItemsCount, 'Total:', menuItems.length, 'Available:', availableMenuItems.length);

      // Calculate active staff count
      const activeStaff = staff.filter(s => s.Status === StaffStatus.Active);
      const staffCount = activeStaff.length;
      console.log('👥 Staff Count:', staffCount, 'Total:', staff.length, 'Active:', activeStaff.length);

      // Calculate today's orders
      const today = new Date().toISOString().split('T')[0];
      const todayOrders = orders.filter(order => order.OrderDate === today);
      const todayOrdersCount = todayOrders.length;
      console.log('🛒 Today\'s Orders Count:', todayOrdersCount, 'Date:', today, 'Orders:', todayOrders);

      // Calculate today's revenue
      const todayRevenue = todayOrders.reduce((sum, order) => sum + (order.TotalAmount || 0), 0);
      console.log('💰 Today\'s Revenue:', todayRevenue, 'from', todayOrdersCount, 'orders');

      setMetrics({
        menuItemsCount,
        staffCount,
        todayOrdersCount,
        todayRevenue,
      });
    } catch (error) {
      console.error('Error calculating dashboard metrics:', error);
    }
  }, [menuItems, staff, orders]);

  const handleCreateOrder = () => {
    console.log('🛒 Quick Action: Create New Order clicked');
    onNavigate('orders');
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
            <div className="text-2xl">{metrics.menuItemsCount}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Staff Members
            </CardTitle>
            <CardDescription>Active employees</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-2xl">{metrics.staffCount}</div>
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
            <div className="text-2xl">{metrics.todayOrdersCount}</div>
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
              ₱{metrics.todayRevenue.toFixed(2)}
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
  const [activeView, setActiveView] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
          <aside className={`${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 fixed md:static inset-y-0 left-0 z-50 w-64 bg-card border-r border-border transition-transform duration-300 ease-in-out`}>
            <div className="flex items-center justify-between p-6 border-b border-border">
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

            <nav className="p-4 space-y-1 overflow-y-auto h-[calc(100vh-80px)]">
              <button
                onClick={() => {
                  setActiveView('dashboard');
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${activeView === 'dashboard'
                    ? 'bg-primary/10 text-primary'
                    : 'text-foreground/70 hover:bg-accent hover:text-accent-foreground'
                  }`}
              >
                <LayoutDashboard className="h-5 w-5" />
                <span>Dashboard</span>
              </button>

              {navigationItems.map(item => (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveView(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg transition-colors ${activeView === item.id
                      ? 'bg-primary/10 text-primary'
                      : 'text-foreground/70 hover:bg-accent hover:text-accent-foreground'
                    }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
          </aside>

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
