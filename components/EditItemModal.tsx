import React, { useState, useEffect } from 'react';
import Modal from './Modal';
import { Item } from '../types';

interface EditItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: Item) => void;
  item: Item;
}

const EditItemModal: React.FC<EditItemModalProps> = ({ isOpen, onClose, onSave, item }) => {
  const [formData, setFormData] = useState<Item>(item);

  useEffect(() => {
    // Update form data if the item prop changes
    setFormData(item);
  }, [item]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: parseInt(value) || 0 }));
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
  };
  
  const renderField = (label: string, name: keyof Item, type: string = 'text', required: boolean = false) => (
    <div>
        <label htmlFor={name} className="block text-sm font-medium text-gray-700">{label}</label>
        <input 
            type={type} 
            id={name} 
            name={name} 
            value={formData[name] as string || ''}
            onChange={type === 'number' ? handleNumberChange : handleChange} 
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500" 
            required={required}
            min={type === 'number' ? 1 : undefined}
        />
    </div>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Edit Barang: ${item.name}`}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderField('Nama Barang', 'name', 'text', true)}
            {renderField('Supplier', 'supplier', 'text', true)}
            {renderField('Jumlah', 'quantity', 'number', true)}
            {renderField('Customer', 'owner')}
            {renderField('Invoice', 'invoice')}
            <div className="md:col-span-2">
                {renderField('Catatan', 'notes')}
            </div>
            <div className="md:col-span-2">
                {renderField('File / Catatan Produksi', 'fileNotes')}
            </div>
        </div>

        <div className="p-4 mt-4 bg-gray-100 rounded-lg text-sm text-gray-600">
          <p><strong>ID Barang:</strong> {formData.id} (tidak dapat diubah)</p>
          <p><strong>Status Saat Ini:</strong> {formData.status} (diubah melalui tombol aksi)</p>
          <p><strong>Tanggal Diterima:</strong> {formData.receivedDate} (tidak dapat diubah)</p>
        </div>
        
        <div className="mt-6 flex justify-end">
          <button type="button" onClick={onClose} className="mr-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50">Batal</button>
          <button type="submit" className="px-4 py-2 text-sm font-medium text-white bg-primary-600 border border-transparent rounded-md shadow-sm hover:bg-primary-700">Simpan Perubahan</button>
        </div>
      </form>
    </Modal>
  );
};

export default EditItemModal;