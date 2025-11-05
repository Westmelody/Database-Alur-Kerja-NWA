import React, { useState, useMemo } from 'react';
import { Item, ItemStatus } from '../types';
import ItemTable from './ItemTable';
import Modal from './Modal';
import NewOrderModal, { OrderPayload } from './NewOrderModal';
import EditInvoiceModal, { InvoicePayload } from './EditInvoiceModal';

interface ApprovalDashboardProps {
  items: Item[];
  updateItem: (itemId: string, updates: Partial<Item>) => void;
  addOrder: (order: OrderPayload) => void;
  duplicateItem: (item: Item) => void;
  saveInvoiceChanges: (payload: InvoicePayload) => void;
}

const ApprovalDashboard: React.FC<ApprovalDashboardProps> = ({ items, updateItem, addOrder, duplicateItem, saveInvoiceChanges }) => {
  const [isIdentifyModalOpen, setIdentifyModalOpen] = useState(false);
  const [isNewOrderModalOpen, setNewOrderModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [isEditInvoiceModalOpen, setIsEditInvoiceModalOpen] = useState(false);
  const [selectedInvoiceData, setSelectedInvoiceData] = useState<{ invoiceId: string; items: Item[] } | null>(null);

  const [owner, setOwner] = useState('');
  const [invoice, setInvoice] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const handleAction = (action: string, item: Item) => {
    switch(action) {
      case 'approve':
        updateItem(item.id, { status: ItemStatus.SedangDiproduksi });
        break;
      case 'reject':
        updateItem(item.id, { status: ItemStatus.Ditolak });
        break;
      case 'identify':
        setSelectedItem(item);
        setOwner('');
        setInvoice('');
        setIdentifyModalOpen(true);
        break;
      case 'complete-production':
        updateItem(item.id, { status: ItemStatus.SelesaiDiproduksi });
        break;
      case 'mark-as-taken':
        updateItem(item.id, { status: ItemStatus.TelahDiambil });
        break;
      case 'duplicate':
        duplicateItem(item);
        break;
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
      setIdentifyModalOpen(false);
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

  const waitingApprovalCount = items.filter(i => i.status === ItemStatus.MenungguPersetujuan).length;
  const inProductionCount = items.filter(i => i.status === ItemStatus.SedangDiproduksi).length;
  const readyForPickupCount = items.filter(i => i.status === ItemStatus.SelesaiDiproduksi).length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800">Dashboard Owner (Approval)</h2>
        <button onClick={() => setNewOrderModalOpen(true)} className="px-4 py-2 bg-primary-600 text-white rounded-lg shadow hover:bg-primary-700">
            + Catat Pesanan Baru
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <h4 className="text-gray-500">Menunggu Persetujuan</h4>
          <p className="text-3xl font-bold">{waitingApprovalCount}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h4 className="text-gray-500">Dalam Produksi</h4>
          <p className="text-3xl font-bold">{inProductionCount}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h4 className="text-gray-500">Siap Diambil</h4>
          <p className="text-3xl font-bold">{readyForPickupCount}</p>
        </div>
      </div>

      <div className="p-4 bg-white rounded-lg shadow">
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
              <div className="sm:col-span-3">
                  <label htmlFor="search-approval" className="sr-only">Cari</label>
                  <input
                      id="search-approval"
                      type="text"
                      placeholder="Cari berdasarkan ID, nama, invoice..."
                      value={searchQuery}
                      onChange={e => setSearchQuery(e.target.value)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500"
                  />
              </div>
              <div className="sm:col-span-2">
                  <label htmlFor="status-filter-approval" className="sr-only">Filter Status</label>
                  <select
                      id="status-filter-approval"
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
        title="Pantauan Alur Kerja Menyeluruh"
        items={filteredItems}
        currentUserRole="Approval"
        onAction={handleAction}
        onEditInvoice={handleEditInvoice}
      />

      <Modal isOpen={isIdentifyModalOpen} onClose={() => setIdentifyModalOpen(false)} title={`Identifikasi Pemilik Barang: ${selectedItem?.name}`}>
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
            <button type="button" onClick={() => setIdentifyModalOpen(false)} className="mr-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50">Batal</button>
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

export default ApprovalDashboard;