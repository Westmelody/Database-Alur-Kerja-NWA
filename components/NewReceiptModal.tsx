import React, { useState } from 'react';
import Modal from './Modal';

export interface NewReceiptItem {
  id: number;
  name: string;
  quantity: number;
}

export interface ReceiptPayload {
    supplier: string;
    notes: string;
    items: Omit<NewReceiptItem, 'id'>[];
}

interface NewReceiptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: ReceiptPayload) => void;
}

const NewReceiptModal: React.FC<NewReceiptModalProps> = ({ isOpen, onClose, onSave }) => {
  const [supplier, setSupplier] = useState('');
  const [notes, setNotes] = useState(''); // For supplier invoice/delivery note
  const [items, setItems] = useState<NewReceiptItem[]>([
    { id: 1, name: '', quantity: 1 }
  ]);

  const handleItemChange = (index: number, field: keyof Omit<NewReceiptItem, 'id'>, value: string | number) => {
    const newItems = [...items];
    const itemToUpdate = { ...newItems[index] };
    (itemToUpdate[field] as any) = value;
    newItems[index] = itemToUpdate;
    setItems(newItems);
  };

  const addItemRow = () => {
    setItems([
      ...items,
      { id: Date.now(), name: '', quantity: 1 }
    ]);
  };

  const removeItemRow = (index: number) => {
    if (items.length <= 1) return;
    const newItems = items.filter((_, i) => i !== index);
    setItems(newItems);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (supplier && items.every(item => item.name && item.quantity > 0)) {
      const itemsToSave = items.map(({ id, ...rest }) => rest);
      onSave({ supplier, notes, items: itemsToSave });
      // Reset form
      setSupplier('');
      setNotes('');
      setItems([{ id: 1, name: '', quantity: 1 }]);
      onClose();
    } else {
        alert("Harap isi semua field yang wajib diisi (Supplier, Nama Barang, Jumlah) untuk setiap item.");
    }
  };

  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Catat Penerimaan Barang Baru">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="p-4 border rounded-md bg-gray-50 space-y-4">
             <div>
                <label htmlFor="supplier" className="block text-sm font-medium text-gray-700">Nama Supplier</label>
                <input type="text" id="supplier" value={supplier} onChange={(e) => setSupplier(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500" required />
            </div>
            <div>
                <label htmlFor="notes" className="block text-sm font-medium text-gray-700">No. Surat Jalan / Referensi</label>
                <input type="text" id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500" />
            </div>
        </div>

        <hr />
        
        <h3 className="text-lg font-medium text-gray-800">Detail Barang</h3>
        <div className="space-y-3 max-h-60 overflow-y-auto pr-2">
            {items.map((item, index) => (
            <div key={item.id} className="p-4 border rounded-md relative bg-gray-50/75">
                {items.length > 1 && (
                    <button type="button" onClick={() => removeItemRow(index)} className="absolute top-2 right-2 text-gray-400 hover:text-red-500" aria-label="Hapus item">
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                    </button>
                )}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-x-4 gap-y-3">
                    <div className='md:col-span-2'>
                        <label className="block text-xs font-medium text-gray-600">Nama Barang</label>
                        <input type="text" value={item.name} onChange={(e) => handleItemChange(index, 'name', e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm" required />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-gray-600">Jumlah</label>
                        <input type="number" value={item.quantity} onChange={(e) => handleItemChange(index, 'quantity', parseInt(e.target.value))} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm text-sm" required min="1" />
                    </div>
                </div>
            </div>
            ))}
        </div>

        <button type="button" onClick={addItemRow} className="w-full mt-2 px-4 py-2 text-sm font-medium text-primary-700 bg-primary-100 border border-transparent rounded-md shadow-sm hover:bg-primary-200">
          + Tambah Item
        </button>

        <div className="mt-6 flex justify-end">
          <button type="button" onClick={onClose} className="mr-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50">Batal</button>
          <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700">Simpan Penerimaan</button>
        </div>
      </form>
    </Modal>
  );
};

export default NewReceiptModal;