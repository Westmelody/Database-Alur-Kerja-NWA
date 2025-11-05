import React, { useState, useMemo } from 'react';
import { Item, ItemStatus } from '../types';
import ItemTable from './ItemTable';
import NewReceiptModal, { ReceiptPayload } from './NewReceiptModal';

interface ProductionDashboardProps {
  items: Item[];
  addUnidentifiedItems: (payload: ReceiptPayload) => void;
  updateItem: (itemId: string, updates: Partial<Item>) => void;
}

const ProductionDashboard: React.FC<ProductionDashboardProps> = ({ items, addUnidentifiedItems, updateItem }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
  
    const handleAction = (action: string, item: Item) => {
      if (action === 'complete-production') {
        updateItem(item.id, { status: ItemStatus.SelesaiDiproduksi });
      } else if (action === 'mark-as-taken') {
        updateItem(item.id, { status: ItemStatus.TelahDiambil });
      }
    };

    const handleEditInvoice = () => {
      // Fungsi ini sengaja dikosongkan karena Produksi tidak bisa edit invoice
      // Prop onEditInvoice tetap dibutuhkan oleh ItemTable, jadi kita berikan fungsi kosong.
    };

    const handleSaveNewItems = (payload: ReceiptPayload) => {
      addUnidentifiedItems(payload);
      setIsModalOpen(false);
    }
  
    const filteredItems = useMemo(() => {
        return items.filter(item => {
            const searchLower = searchQuery.toLowerCase();
            const matchesSearch =
                item.id.toLowerCase().includes(searchLower) ||
                item.name.toLowerCase().includes(searchLower) ||
                (item.supplier && item.supplier.toLowerCase().includes(searchLower)) ||
                (item.owner && item.owner.toLowerCase().includes(searchLower)) ||
                (item.invoice && item.invoice.toLowerCase().includes(searchLower)) ||
                (item.notes && item.notes.toLowerCase().includes(searchLower)) ||
                (item.fileNotes && item.fileNotes.toLowerCase().includes(searchLower));
    
            const matchesStatus = statusFilter ? item.status === statusFilter : true;
    
            return matchesSearch && matchesStatus;
        });
    }, [items, searchQuery, statusFilter]);

    const itemsInProduction = filteredItems.filter(item => item.status === ItemStatus.SedangDiproduksi);
    const itemsReadyForPickup = filteredItems.filter(item => item.status === ItemStatus.SelesaiDiproduksi);
    const otherItems = filteredItems.filter(item => item.status !== ItemStatus.SedangDiproduksi && item.status !== ItemStatus.SelesaiDiproduksi);
  
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-800">Dashboard Produksi</h2>
            <button onClick={() => setIsModalOpen(true)} className="px-4 py-2 bg-primary-600 text-white rounded-lg shadow hover:bg-primary-700">
                + Catat Penerimaan Barang
            </button>
        </div>

        <div className="p-4 bg-white rounded-lg shadow">
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                <div className="sm:col-span-3">
                    <label htmlFor="search-prod" className="sr-only">Cari</label>
                    <input
                        id="search-prod"
                        type="text"
                        placeholder="Cari berdasarkan ID, nama, invoice..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    />
                </div>
                <div className="sm:col-span-2">
                    <label htmlFor="status-filter-prod" className="sr-only">Filter Status</label>
                    <select
                        id="status-filter-prod"
                        value={statusFilter}
                        onChange={e => setStatusFilter(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    >
                        <option value="">Semua Status</option>
                        {Object.values(ItemStatus).map(status => (
                            <option key={status} value={status}>{status}</option>
                        ))}
                    </select>
                </div>
            </div>
        </div>

        <ItemTable
          title="Barang Dalam Proses Produksi"
          items={itemsInProduction}
          currentUserRole="Produksi"
          onAction={handleAction}
          onEditInvoice={handleEditInvoice}
        />
        <ItemTable
          title="Barang Siap Diambil Customer"
          items={itemsReadyForPickup}
          currentUserRole="Produksi"
          onAction={handleAction}
          onEditInvoice={handleEditInvoice}
        />
        <ItemTable
          title="Daftar Barang Lainnya"
          items={otherItems}
          currentUserRole="Produksi"
          onAction={handleAction}
          onEditInvoice={handleEditInvoice}
        />

        <NewReceiptModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)}
          onSave={handleSaveNewItems}
        />
      </div>
    );
  };
  
  export default ProductionDashboard;