import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { Item, ItemStatus } from '../types';

// Gunakan ID sementara untuk item baru yang ditambahkan di modal
type EditableItem = Item & { tempId: number };

export interface InvoicePayload {
    originalInvoiceId: string;
    owner: string;
    invoice: string;
    items: Array<Omit<Item, 'id'|'receivedDate'|'status'>>; // item baru
    updatedItems: Array<Item>; // item yang diperbarui
    deletedItemIds: string[]; // ID item yang dihapus
}


interface EditInvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: InvoicePayload) => void;
  invoiceId: string;
  items: Item[];
}

const EditInvoiceModal: React.FC<EditInvoiceModalProps> = ({ isOpen, onClose, onSave, invoiceId, items: initialItems }) => {
  const [owner, setOwner] = useState('');
  const [invoice, setInvoice] = useState('');
  const [items, setItems] = useState<EditableItem[]>([]);
  const [deletedItemIds, setDeletedItemIds] = useState<string[]>([]);

  useEffect(() => {
    if (initialItems.length > 0) {
      const firstItem = initialItems[0];
      setOwner(invoiceId === 'Tanpa Invoice / Unidentified' ? '' : (firstItem.owner || ''));
      setInvoice(invoiceId === 'Tanpa Invoice / Unidentified' ? '' : (firstItem.invoice || ''));
      setItems(initialItems.map(item => ({...item, tempId: Math.random()})));
      setDeletedItemIds([]);
    }
  }, [isOpen, initialItems, invoiceId]);

  const handleItemChange = (tempId: number, field: keyof Omit<EditableItem, 'id'|'tempId'|'receivedDate'|'status'>, value: string | number) => {
    setItems(currentItems => currentItems.map(item => {
        if (item.tempId === tempId) {
            return { ...item, [field]: value };
        }
        return item;
    }));
  };

  const addItemRow = () => {
    const newItem: EditableItem = {
      tempId: Date.now(),
      id: `NEW_${Date.now()}`, // ID Placeholder untuk item baru
      name: '',
      supplier: '',
      quantity: 1,
      fileNotes: '',
      notes: '',
      // Nilai default untuk field yang wajib ada
      receivedDate: new Date().toISOString().split('T')[0],
      status: invoice ? ItemStatus.MenungguPersetujuan : ItemStatus.Unidentified,
    };
    setItems([...items, newItem]);
  };

  const removeItemRow = (tempId: number) => {
    const itemToRemove = items.find(item => item.tempId === tempId);
    if(itemToRemove && !itemToRemove.id.startsWith('NEW_')) {
        setDeletedItemIds(prev => [...prev, itemToRemove.id]);
    }
    setItems(items.filter(item => item.tempId !== tempId));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isIdentifying = invoiceId === 'Tanpa Invoice / Unidentified';
    if(isIdentifying && (!owner || !invoice)) {
        alert("Untuk barang 'Unidentified', harap isi Nama Customer dan Kode Invoice untuk mengidentifikasinya.");
        return;
    }
    if (items.every(item => item.name && item.supplier && item.quantity > 0)) {
        const newItems = items
            .filter(item => item.id.startsWith('NEW_'))
            .map(({ id, receivedDate, status, tempId, ...rest}) => rest);
        
        const updatedItems = items
            .filter(item => !item.id.startsWith('NEW_'))
            .map(({ tempId, ...rest}) => rest);

        onSave({ 
            originalInvoiceId: invoiceId, 
            owner, 
            invoice, 
            items: newItems,
            updatedItems,
            deletedItemIds
        });
        onClose();
    } else {
        alert("Harap isi semua field yang wajib diisi (Nama Barang, Supplier, Jumlah) untuk setiap item.");
    }
  };

  if (!isOpen) return null;

  const isUnidentifiedGroup = invoiceId === 'Tanpa Invoice / Unidentified';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit Invoice: ${invoiceId}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 border rounded-md bg-gray-50">
          <div>
            <label htmlFor="owner" className="block text-sm font-medium text-gray-700">Nama Customer</label>
            <input type="text" id="owner" value={owner} onChange={(e) => setOwner(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500" required={isUnidentifiedGroup} />
          </div>
          <div>
            <label htmlFor="invoice" className="block text-sm font-medium text-gray-700">Kode Invoice</label>
            <input type="text" id="invoice" value={invoice} onChange={(e) => setInvoice(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500" required={isUnidentifiedGroup} />
          </div>
          {isUnidentifiedGroup && <p className="text-xs text-gray-500 md:col-span-2">Mengisi Customer dan Invoice akan mengidentifikasi semua barang di bawah ini ke dalam invoice baru.</p>}
        </div>
        
        <hr className="my-4"/>
        <h3 className="text-lg font-medium text-gray-800">Detail Barang</h3>
        
        <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
            {items.map((item) => (
            <div key={item.tempId} className="p-4 border rounded-md relative bg-gray-50/75">
                <button type="button" onClick={() => removeItemRow(item.tempId)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500" aria-label="Hapus item">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                    <div>
                        <label className="block text-xs font-medium text-gray-600">Nama Barang</label>
                        <input type="text" value={item.name} onChange={(e) => handleItemChange(item.tempId, 'name', e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm" required />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600">Supplier</label>
                        <input type="text" value={item.supplier} onChange={(e) => handleItemChange(item.tempId, 'supplier', e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm" required />
                    </div>
                    <div className="md:col-span-2 grid grid-cols-2 gap-x-4">
                      <div>
                          <label className="block text-xs font-medium text-gray-600">Jumlah</label>
                          <input type="number" value={item.quantity} onChange={(e) => handleItemChange(item.tempId, 'quantity', parseInt(e.target.value) || 1)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm" required min="1" />
                      </div>
                      <div>
                          <label className="block text-xs font-medium text-gray-600">Nama File / Catatan</label>
                          <input type="text" value={item.fileNotes || item.notes || ''} onChange={(e) => handleItemChange(item.tempId, 'fileNotes', e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm" placeholder="cth: file_cutting_xyz.cdr" />
                      </div>
                    </div>
                </div>
            </div>
            ))}
        </div>

        <button type="button" onClick={addItemRow} className="w-full mt-2 px-4 py-2 text-sm font-medium text-primary-700 bg-primary-100 border border-transparent rounded-md shadow-sm hover:bg-primary-200">
          + Tambah Item Lain
        </button>

        <div className="mt-6 flex justify-end">
          <button type="button" onClick={onClose} className="mr-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50">Batal</button>
          <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700">Simpan Perubahan</button>
        </div>
      </form>
    </Modal>
  );
};
export default EditInvoiceModal;
