import React, { useState, useCallback, useMemo, useEffect } from 'react';
import { initialItems } from './constants';
import { Item, ItemStatus, UserRole, Notification } from './types';
import LoginScreen from './components/LoginScreen';
import AdminDashboard from './components/AdminDashboard';
import ProductionDashboard from './components/ProductionDashboard';
import ApprovalDashboard from './components/ApprovalDashboard';
import { BellIcon, LogoutIcon } from './components/Icons';
import { OrderPayload } from './components/NewOrderModal';
import { InvoicePayload } from './components/EditInvoiceModal';
import { ReceiptPayload } from './components/NewReceiptModal';

// !! GANTI DENGAN URL WEB APP ANDA DARI GOOGLE APPS SCRIPT !!
const SCRIPT_URL = "https://script.google.com/macros/s/AKfycbxTFMbzYaDCsw3zOJwMIBz-VPU6zdJxceGpA8FSd9VwFyXOzIPcm0hYwQNUUJk_tOeV1g/exec";

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<UserRole | null>(null);
  const [items, setItems] = useState<Item[]>(initialItems);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);


  const fetchItems = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(`${SCRIPT_URL}?action=getItems`);
      const result = await response.json();
      if (result.success) {
        // Konversi quantity ke number karena Google Sheet bisa mengembalikannya sebagai string
        const typedItems = result.data.map((item: any) => ({
          ...item,
          quantity: Number(item.quantity)
        }));
        setItems(typedItems);
      } else {
        throw new Error(result.message || 'Gagal mengambil data dari server.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan tidak diketahui.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);
  
  const postData = async (action: string, payload: any) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        mode: 'cors',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8', // Apps Script web app menerima text/plain
        },
        body: JSON.stringify({ action, payload }),
      });
      const result = await response.json();
       if (result.success) {
        // Perbarui state dengan data terbaru dari server
        const typedItems = result.data.map((item: any) => ({
          ...item,
          quantity: Number(item.quantity)
        }));
        setItems(typedItems);
      } else {
        throw new Error(result.message || `Aksi ${action} gagal.`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Terjadi kesalahan tidak diketahui.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };


  const createNotification = useCallback((message: string, role: UserRole | UserRole[], itemId: string) => {
    const roles = Array.isArray(role) ? role : [role];
    const newNotifications: Notification[] = roles.map(r => ({
      id: `NOTIF-${Date.now()}-${Math.random()}`,
      message,
      timestamp: new Date(),
      read: false,
      role: r,
      itemId
    }));
    setNotifications(prev => [...prev, ...newNotifications]);
  }, []);

  const addUnidentifiedItems = useCallback(async (payload: ReceiptPayload) => {
      let currentItemCount = items.length;
      const batchId = `BATCH-${Date.now()}`;
      const newItems: Item[] = payload.items.map(itemData => {
        currentItemCount++;
        const newItem: Item = {
          name: itemData.name,
          quantity: itemData.quantity,
          supplier: payload.supplier,
          notes: payload.notes,
          id: `ITEM-${String(currentItemCount).padStart(3, '0')}`,
          status: ItemStatus.Unidentified,
          receivedDate: new Date().toISOString().split('T')[0],
          batchId: batchId,
        };
        createNotification(`Barang baru "${newItem.name}" telah diterima dari ${payload.supplier}.`, UserRole.Admin, newItem.id);
        return newItem;
      });
      await postData('addItems', { items: newItems });
  }, [createNotification, items.length]);

  const addOrder = useCallback(async (order: OrderPayload) => {
      let currentItemCount = items.length;
      const newItems: Item[] = order.items.map(itemData => {
        currentItemCount++;
        const newItemId = `ITEM-${String(currentItemCount).padStart(3, '0')}`;
        const newItem: Item = {
          ...itemData,
          id: newItemId,
          status: ItemStatus.MenungguPersetujuan,
          receivedDate: new Date().toISOString().split('T')[0],
          owner: order.owner,
          invoice: order.invoice,
          fileNotes: `${order.owner} - ${order.invoice} - ${newItemId}`,
        };
        createNotification(`Item baru "${newItem.name}" dari invoice ${order.invoice} menunggu persetujuan.`, UserRole.Approval, newItem.id);
        return newItem;
      });
      await postData('addItems', { items: newItems });
  }, [createNotification, items.length]);

  const duplicateItem = useCallback(async (sourceItem: Item) => {
      const newItemId = `ITEM-${String(items.length + 1).padStart(3, '0')}`;
      const newItem: Item = {
        name: sourceItem.name,
        supplier: sourceItem.supplier,
        quantity: sourceItem.quantity,
        owner: sourceItem.owner,
        invoice: sourceItem.invoice,
        notes: sourceItem.notes,
        id: newItemId,
        receivedDate: new Date().toISOString().split('T')[0],
        status: (sourceItem.owner && sourceItem.invoice) 
                  ? ItemStatus.MenungguPersetujuan 
                  : ItemStatus.Unidentified,
        fileNotes: (sourceItem.owner && sourceItem.invoice)
                  ? `${sourceItem.owner} - ${sourceItem.invoice} - ${newItemId}`
                  : sourceItem.fileNotes
      };

      if (newItem.status === ItemStatus.MenungguPersetujuan) {
        createNotification(`Item duplikat "${newItem.name}" menunggu persetujuan.`, UserRole.Approval, newItem.id);
      } else {
        createNotification(`Item duplikat "${newItem.name}" perlu diidentifikasi.`, UserRole.Admin, newItem.id);
      }
      
      await postData('addItems', { items: [newItem] });
  }, [createNotification, items.length]);

  const updateItem = useCallback(async (itemId: string, updates: Partial<Item>) => {
    const itemToUpdate = items.find(i => i.id === itemId);
    if (!itemToUpdate) return;
    
    // Notifikasi tetap di client-side untuk kecepatan
    const oldStatus = itemToUpdate.status;
    const newStatus = updates.status || oldStatus;

    if (newStatus && newStatus !== oldStatus) {
        if (newStatus === ItemStatus.MenungguPersetujuan) {
            createNotification(`Barang "${itemToUpdate.name}" menunggu persetujuan produksi.`, UserRole.Approval, itemId);
        } else if (newStatus === ItemStatus.SedangDiproduksi) {
            createNotification(`Barang "${itemToUpdate.name}" disetujui, mulai produksi.`, UserRole.Produksi, itemId);
        } else if (newStatus === ItemStatus.SelesaiDiproduksi) {
            createNotification(`Produksi barang "${itemToUpdate.name}" selesai. Siap diambil.`, [UserRole.Admin, UserRole.Produksi], itemId);
        } else if (newStatus === ItemStatus.TelahDiambil) {
            createNotification(`Barang "${itemToUpdate.name}" telah diambil oleh customer.`, [UserRole.Admin, UserRole.Produksi, UserRole.Approval], itemId);
        }
    }
    
    await postData('updateItem', { itemId, updates });
  }, [createNotification, items]);


  const saveInvoiceChanges = useCallback(async (payload: InvoicePayload) => {
    // Logika notifikasi bisa ditambahkan di sini jika diperlukan
    await postData('saveInvoiceChanges', payload);
  }, []);

  const userNotifications = useMemo(() => {
    if (!currentUser) return [];
    return notifications.filter(n => n.role === currentUser && !n.read);
  }, [notifications, currentUser]);

  const handleLogin = (role: UserRole) => {
    setCurrentUser(role);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const renderDashboard = () => {
    if (isLoading) {
      return <div className="text-center p-10">Memuat data...</div>;
    }
    if (error) {
      return <div className="text-center p-10 text-red-600">Error: {error}</div>;
    }
    
    switch (currentUser) {
      case UserRole.Admin:
        return <AdminDashboard items={items} updateItem={updateItem} addOrder={addOrder} saveInvoiceChanges={saveInvoiceChanges} />;
      case UserRole.Produksi:
        return <ProductionDashboard items={items} addUnidentifiedItems={addUnidentifiedItems} updateItem={updateItem} />;
      case UserRole.Approval:
        return <ApprovalDashboard items={items} updateItem={updateItem} addOrder={addOrder} duplicateItem={duplicateItem} saveInvoiceChanges={saveInvoiceChanges} />;
      default:
        return null;
    }
  };

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow-md p-4 flex justify-between items-center sticky top-0 z-40">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Manajemen Alur Kerja</h1>
          <p className="text-sm text-gray-500">Anda masuk sebagai: <span className="font-semibold text-primary-600">{currentUser}</span></p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <BellIcon className="w-6 h-6 text-gray-600" />
            {userNotifications.length > 0 && (
              <span className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                {userNotifications.length}
              </span>
            )}
          </div>
          <button onClick={handleLogout} className="flex items-center gap-2 text-gray-600 hover:text-primary-600">
            <LogoutIcon className="w-6 h-6" />
            <span className="hidden md:inline">Keluar</span>
          </button>
        </div>
      </header>
      <main className="p-4 md:p-8">
        {renderDashboard()}
      </main>
    </div>
  );
};

export default App;
