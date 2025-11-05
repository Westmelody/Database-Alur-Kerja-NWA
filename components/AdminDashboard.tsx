import React, { useState, useMemo } from 'react';
import { Item, ItemStatus } from '../types';
import ItemTable from './ItemTable';
import Modal from './Modal';
import NewOrderModal, { OrderPayload } from './NewOrderModal';
import EditInvoiceModal, { InvoicePayload } from './EditInvoiceModal';

interface AdminDashboardProps {
  items: Item[];
  updateItem: (itemId: string, updates: Partial<Item>) => void;
  addOrder: (order: OrderPayload) => void;
  saveInvoiceChanges: (payload: InvoicePayload) => void;
}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ items, updateItem, addOrder, saveInvoiceChanges }) => {
  const [isIdentifyModalOpen, setIsIdentifyModalOpen] = useState(false);
  const [isNewOrderModalOpen, setNewOrderModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [isEditInvoiceModalOpen, setIsEditInvoiceModalOpen] = useState(false);
  const [selectedInvoiceData, setSelectedInvoiceData] = useState<{ invoiceId: string; items: Item[] } | null>(null);
  
  const [owner, setOwner] = useState('');
  const [invoice, setInvoice] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const handleAction = (action: string, item: Item) => {
    if (action === 'identify') {
      setSelectedItem(item);
      setOwner('');
      setInvoice('');
      setIsIdentifyModalOpen(true);
    }
  };

  const handleEditInvoice = (invoiceId: string, items: Item[]) => {
    setSelectedInvoiceData({ invoiceId, items });
    setIsEditInvoiceModalOpen(true);
  };
  
  const handleIdentifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItem && owner && invoice) {
      const fileNotes = `${owner} - ${invoice} - ${selectedItem.id}`;
      updateItem(selectedItem.id, { 
        status: ItemStatus.MenungguPersetujuan, 
        owner, 
        invoice,
        fileNotes
      });
      setIsIdentifyModalOpen(false);
    }
  };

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


  const unidentifiedItems = filteredItems.filter(item => item.status === ItemStatus.Unidentified);
  const allOtherItems = filteredItems.filter(item => item.status !== ItemStatus.Unidentified);


  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">Dashboard Admin</h2>
            <button onClick={() => setNewOrderModalOpen(true)} className="px-4 py-2 bg-primary-600 text-white rounded-lg shadow hover:bg-primary-700 transition-colors">
                + Catat Pesanan Baru
            </button>
        </div>

        <div className="p-4 bg-white rounded-lg shadow">
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                <div className="sm:col-span-3">
                    <label htmlFor="search-admin" className="sr-only">Cari</label>
                    <input
                        id="search-admin"
                        type="text"
                        placeholder="Cari berdasarkan ID, nama, invoice..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                    />
                </div>
                <div className="sm:col-span-2">
                    <label htmlFor="status-filter-admin" className="sr-only">Filter Status</label>
                    <select
                        id="status-filter-admin"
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
        title="Barang Butuh Tindakan (Identifikasi)"
        items={unidentifiedItems}
        currentUserRole="Admin"
        onAction={handleAction}
        onEditInvoice={handleEditInvoice}
      />
      <ItemTable
        title="Pantauan Semua Barang"
        items={allOtherItems}
        currentUserRole="Admin"
        onAction={handleAction}
        onEditInvoice={handleEditInvoice}
      />

      <Modal isOpen={isIdentifyModalOpen} onClose={() => setIsIdentifyModalOpen(false)} title={`Identifikasi Pemilik Barang: ${selectedItem?.name}`}>
        <form onSubmit={handleIdentifySubmit}>
          <div className="space-y-4">
            <div>
              <label htmlFor="owner" className="block text-sm font-medium text-gray-700">Nama Customer</label>
              <input type="text" id="owner" value={owner} onChange={(e) => setOwner(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500" required />
            </div>
            <div>
              <label htmlFor="invoice" className="block text-sm font-medium text-gray-700">Kode Invoice</label>
              <input type="text" id="invoice" value={invoice} onChange={(e) => setInvoice(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500" required />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <button type="button" onClick={() => setIsIdentifyModalOpen(false)} className="mr-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50">Batal</button>
            <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700">Simpan</button>
          </div>
        </form>
      </Modal>

      <NewOrderModal 
        isOpen={isNewOrderModalOpen}
        onClose={() => setNewOrderModalOpen(false)}
        onSave={addOrder}
      />
      
      {selectedInvoiceData && (
        <EditInvoiceModal
          isOpen={isEditInvoiceModalOpen}
          onClose={() => setIsEditInvoiceModalOpen(false)}
          onSave={saveInvoiceChanges}
          invoiceId={selectedInvoiceData.invoiceId}
          items={selectedInvoiceData.items}
        />
      )}
    </div>
  );
};

export default AdminDashboard;