import React, { useState } from 'react';
import Modal from './Modal';

export interface NewOrderItem {
  id: number;
  name: string;
  supplier: string;
  quantity: number;
  fileNotes: string;
}

export interface OrderPayload {
    owner: string;
    invoice: string;
    items: Omit<NewOrderItem, 'id'>[];
}

interface NewOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (order: OrderPayload) => void;
}

const NewOrderModal: React.FC<NewOrderModalProps> = ({ isOpen, onClose, onSave }) => {
  const [owner, setOwner] = useState('');
  const [invoice, setInvoice] = useState('');
  const [items, setItems] = useState<NewOrderItem[]>([
    { id: 1, name: '', supplier: '', quantity: 1, fileNotes: '' }
  ]);

  const handleItemChange = (index: number, field: keyof Omit<NewOrderItem, 'id'>, value: string | number) => {
    const newItems = [...items];
    const itemToUpdate = { ...newItems[index] };
    (itemToUpdate[field] as any) = value;
    newItems[index] = itemToUpdate;
    setItems(newItems);
  };

  const addItemRow = () => {
    setItems([
      ...items,
      { id: Date.now(), name: '', supplier: '', quantity: 1, fileNotes: '' }
    ]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return; // Prevent removing the last item
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (owner && invoice && items.every(item => item.name && item.supplier && item.quantity > 0)) {
      const itemsToSave = items.map(({ id, ...rest }) => rest);
      onSave({ owner, invoice, items: itemsToSave });
      setOwner('');
      setInvoice('');
      setItems([{ id: 1, name: '', supplier: '', quantity: 1, fileNotes: '' }]);
      onClose();
    } else {
        alert("Harap isi semua field yang wajib diisi (Customer, Invoice, dan detail setiap item).");
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Catat Pesanan Baru (Invoice)">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="owner" className="block text-sm font-medium text-gray-700">Nama Customer</label>
            <input type="text" id="owner" value={owner} onChange={(e) => setOwner(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500" required />
          </div>
          <div>
            <label htmlFor="invoice" className="block text-sm font-medium text-gray-700">Kode Invoice</label>
            <input type="text" id="invoice" value={invoice} onChange={(e) => setInvoice(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500" required />
          </div>
        </div>
        
        <hr className="my-4"/>
        <h3 className="text-lg font-medium text-gray-800">Detail Barang</h3>
        
        <div className="space-y-3 max-h-80 overflow-y-auto pr-2">
            {items.map((item, index) => (
            <div key={item.id} className="p-4 border rounded-md relative bg-gray-50/75">
                {items.length > 1 && (
                    <button type="button" onClick={() => removeItemRow(index)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500" aria-label="Hapus item">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                    </button>
                )}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-3">
                    <div>
                        <label className="block text-xs font-medium text-gray-600">Nama Barang</label>
                        <input type="text" value={item.name} onChange={(e) => handleItemChange(index, 'name', e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm" required />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600">Supplier</label>
                        <input type="text" value={item.supplier} onChange={(e) => handleItemChange(index, 'supplier', e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm" required />
                    </div>
                    <div className="md:col-span-2 grid grid-cols-2 gap-x-4">
                      <div>
                          <label className="block text-xs font-medium text-gray-600">Jumlah</label>
                          <input type="number" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm" required min="1" />
                      </div>
                      <div>
                          <label className="block text-xs font-medium text-gray-600">Nama File / Catatan</label>
                          <input type="text" value={item.fileNotes} onChange={(e) => handleItemChange(index, 'fileNotes', e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm" placeholder="cth: file_cutting_xyz.cdr" />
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
          <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700">Simpan Pesanan</button>
        </div>
      </form>
    </Modal>
  );
};

export default NewOrderModal;