import { createContext, useContext, useState, ReactNode } from 'react';
import { Menu, Staff, Order, PurchaseOrder, StaffRole, StaffStatus, OrderStatus, PurchaseOrderStatus } from '../types/schema';

interface DataContextType {
    // Menu data
    menuItems: Menu[];
    setMenuItems: (items: Menu[]) => void;

    // Staff data
    staff: Staff[];
    setStaff: (staff: Staff[]) => void;

    // Order data
    orders: Order[];
    setOrders: (orders: Order[]) => void;

    // Purchase Order data
    purchaseOrders: PurchaseOrder[];
    setPurchaseOrders: (pos: PurchaseOrder[]) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
    // Initialize with mock data (in production, this would come from an API)
    const [menuItems, setMenuItems] = useState<Menu[]>([
        { MenuID: 1, ItemName: 'Margherita Pizza', Category: 'Main Course', Description: 'Classic Italian pizza', BasePrice: 12.99, Availability: true, LastUpdated: '2025-11-05' },
        { MenuID: 2, ItemName: 'Caesar Salad', Category: 'Appetizer', Description: 'Fresh romaine lettuce', BasePrice: 8.50, Availability: true, LastUpdated: '2025-11-03' },
        { MenuID: 3, ItemName: 'Tiramisu', Category: 'Dessert', Description: 'Italian coffee dessert', BasePrice: 6.99, Availability: false, LastUpdated: '2025-11-01' },
    ]);

    const [staff, setStaff] = useState<Staff[]>([
        { StaffID: 1, FullName: 'John Smith', Role: StaffRole.Manager, Email: 'john@restaurant.com', PhoneNumber: '555-0101', Username: 'jsmith', Password: '***', HireDate: '2023-01-15', Status: StaffStatus.Active },
        { StaffID: 2, FullName: 'Sarah Johnson', Role: StaffRole.Cashier, Email: 'sarah@restaurant.com', PhoneNumber: '555-0102', Username: 'sjohnson', Password: '***', HireDate: '2023-03-20', Status: StaffStatus.Active },
        { StaffID: 3, FullName: 'Mike Chen', Role: StaffRole.KitchenStaff, Email: 'mike@restaurant.com', PhoneNumber: '555-0103', Username: 'mchen', Password: '***', HireDate: '2023-05-10', Status: StaffStatus.OnLeave },
    ]);

    const [orders, setOrders] = useState<Order[]>([
        { OrderID: 1, CustomerID: 1, OrderDate: new Date().toISOString().split('T')[0], TotalAmount: 45.50, Status: OrderStatus.Delivered, ServedByStaffID: 2 },
        { OrderID: 2, CustomerID: 2, OrderDate: new Date().toISOString().split('T')[0], TotalAmount: 32.00, Status: OrderStatus.Preparing, ServedByStaffID: 2 },
        { OrderID: 3, CustomerID: 1, OrderDate: '2025-11-07', TotalAmount: 28.50, Status: OrderStatus.Delivered, ServedByStaffID: 1 },
    ]);

    const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>([
        { PurchaseOrderID: 1, SupplierID: 1, OrderDate: '2025-11-01', ExpectedDeliveryDate: '2025-11-08', Status: PurchaseOrderStatus.Received, TotalAmount: 250.00, CreatedByStaffID: 1 },
        { PurchaseOrderID: 2, SupplierID: 2, OrderDate: '2025-11-05', ExpectedDeliveryDate: '2025-11-12', Status: PurchaseOrderStatus.Approved, TotalAmount: 450.00, CreatedByStaffID: 1 },
    ]);

    return (
        <DataContext.Provider
            value={{
                menuItems,
                setMenuItems,
                staff,
                setStaff,
                orders,
                setOrders,
                purchaseOrders,
                setPurchaseOrders,
            }}
        >
            {children}
        </DataContext.Provider>
    );
}

export function useData() {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
}
