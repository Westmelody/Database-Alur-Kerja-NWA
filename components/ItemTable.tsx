import React, { useMemo, useState, useEffect } from 'react';
import { Item, ItemStatus, UserRole } from '../types';

interface ItemTableProps {
  items: Item[];
  currentUserRole: UserRole;
  onAction: (action: string, item: Item) => void;
  onEditInvoice: (invoiceId: string, items: Item[]) => void;
  title: string;
}

const getStatusColor = (status: ItemStatus) => {
  switch (status) {
    case ItemStatus.Unidentified:
      return 'bg-gray-200 text-gray-800';
    case ItemStatus.MenungguPersetujuan:
      return 'bg-yellow-200 text-yellow-800';
    case ItemStatus.Ditolak:
        return 'bg-red-200 text-red-800';
    case ItemStatus.SedangDiproduksi:
      return 'bg-purple-200 text-purple-800';
    case ItemStatus.SelesaiDiproduksi:
      return 'bg-indigo-200 text-indigo-800';
    case ItemStatus.TelahDiambil:
      return 'bg-slate-200 text-slate-800';
    default:
      return 'bg-gray-200 text-gray-800';
  }
};

const ActionButton: React.FC<{ onClick: () => void; children: React.ReactNode; className?: string }> = ({ onClick, children, className }) => (
  <button onClick={onClick} className={`px-3 py-1 text-sm rounded-md shadow-sm transition-colors ${className}`}>
    {children}
  </button>
);

const ItemTable: React.FC<ItemTableProps> = ({ items, currentUserRole, onAction, onEditInvoice, title }) => {
    const [expandedMonths, setExpandedMonths] = useState<string[]>([]);
    const [expandedInvoices, setExpandedInvoices] = useState<string[]>([]);

    const groupedByMonth = useMemo(() => {
        const grouped = items.reduce((acc, item) => {
            const monthYear = item.receivedDate.substring(0, 7); // YYYY-MM
            if (!acc[monthYear]) {
                acc[monthYear] = [];
            }
            acc[monthYear].push(item);
            return acc;
        }, {} as Record<string, Item[]>);

        const sortedMonths = Object.keys(grouped).sort().reverse();
        
        return sortedMonths.reduce((acc, monthYear) => {
            acc[monthYear] = grouped[monthYear].reduce((invoiceAcc, item) => {
                // Group by invoice, or by batchId for unidentified items
                const key = item.invoice || (item.status === ItemStatus.Unidentified && item.batchId) || 'Tanpa Invoice / Unidentified';
                if (!invoiceAcc[key]) {
                    invoiceAcc[key] = { owner: item.owner, items: [], notes: item.notes, supplier: item.supplier };
                }
                invoiceAcc[key].items.push(item);
                return invoiceAcc;
            }, {} as Record<string, { owner?: string; supplier?: string; notes?: string; items: Item[] }>);
            return acc;
        }, {} as Record<string, Record<string, { owner?: string; supplier?: string; notes?: string; items: Item[] }>>);

    }, [items]);
    
    useEffect(() => {
      const sortedMonths = Object.keys(groupedByMonth).sort().reverse();
      if (sortedMonths.length > 0 && expandedMonths.length === 0) {
          setExpandedMonths([sortedMonths[0]]);
      }
    }, [groupedByMonth, expandedMonths]);

    const toggleMonth = (monthYear: string) => {
        setExpandedMonths(prev =>
            prev.includes(monthYear)
                ? prev.filter(m => m !== monthYear)
                : [...prev, monthYear]
        );
    };

    const toggleInvoice = (invoiceId: string) => {
        setExpandedInvoices(prev =>
        prev.includes(invoiceId)
            ? prev.filter(id => id !== invoiceId)
            : [...prev, invoiceId]
        );
    };

    const formatMonthYear = (monthYear: string) => {
        const [year, month] = monthYear.split('-');
        const date = new Date(parseInt(year), parseInt(month) - 1);
        return date.toLocaleString('id-ID', { month: 'long', year: 'numeric' });
    };

    const renderActions = (item: Item) => {
        const actionButtons = [];
        
        switch (currentUserRole) {
        case UserRole.Admin:
            if (item.status === ItemStatus.Unidentified) {
                actionButtons.push(<ActionButton key="identify" onClick={() => onAction('identify', item)} className="bg-blue-500 text-white hover:bg-blue-600">Identifikasi</ActionButton>);
            }
            break;
        case UserRole.Produksi:
            if (item.status === ItemStatus.SedangDiproduksi) {
                actionButtons.push(<ActionButton key="complete-production" onClick={() => onAction('complete-production', item)} className="bg-green-500 text-white hover:bg-green-600">Selesai Produksi</ActionButton>);
            }
            if (item.status === ItemStatus.SelesaiDiproduksi) {
                actionButtons.push(<ActionButton key="mark-as-taken" onClick={() => onAction('mark-as-taken', item)} className="bg-teal-500 text-white hover:bg-teal-600">Tandai Diambil</ActionButton>);
            }
            break;
        case UserRole.Approval:
            if (item.status === ItemStatus.MenungguPersetujuan) {
                actionButtons.push(
                    <ActionButton key="approve" onClick={() => onAction('approve', item)} className="bg-green-500 text-white hover:bg-green-600">Setuju</ActionButton>,
                    <ActionButton key="reject" onClick={() => onAction('reject', item)} className="bg-red-500 text-white hover:bg-red-600">Tolak</ActionButton>
                );
            }
            if (item.status === ItemStatus.Unidentified) {
                actionButtons.push(<ActionButton key="identify" onClick={() => onAction('identify', item)} className="bg-blue-500 text-white hover:bg-blue-600">Identifikasi</ActionButton>);
            }
            if (item.status === ItemStatus.SedangDiproduksi) {
                actionButtons.push(<ActionButton key="complete-production" onClick={() => onAction('complete-production', item)} className="bg-green-500 text-white hover:bg-green-600">Selesai Produksi</ActionButton>);
            }
            if (item.status === ItemStatus.SelesaiDiproduksi) {
                actionButtons.push(<ActionButton key="mark-as-taken" onClick={() => onAction('mark-as-taken', item)} className="bg-teal-500 text-white hover:bg-teal-600">Tandai Diambil</ActionButton>);
            }
            actionButtons.push(<ActionButton key="duplicate" onClick={() => onAction('duplicate', item)} className="bg-gray-500 text-white hover:bg-gray-600">Duplikat</ActionButton>);
            break;
        }

        return actionButtons.length > 0 ? <div className="flex flex-wrap gap-2">{actionButtons}</div> : null;
    };

    return (
        <div className="bg-white shadow-lg rounded-lg overflow-hidden">
            <h3 className="text-xl font-semibold text-gray-700 p-4 border-b">{title}</h3>
            <div className="p-2 sm:p-4 space-y-4">
            {Object.keys(groupedByMonth).length > 0 ? (
                Object.entries(groupedByMonth).map(([monthYear, invoices]) => {
                    const isMonthExpanded = expandedMonths.includes(monthYear);
                    return (
                        <div key={monthYear} className="border-2 border-gray-200 rounded-lg">
                            <div onClick={() => toggleMonth(monthYear)} className="p-3 sm:p-4 bg-gray-100 cursor-pointer hover:bg-gray-200 transition-colors flex justify-between items-center">
                                <h4 className="font-bold text-lg text-gray-700">{formatMonthYear(monthYear)}</h4>
                                <svg className={`w-6 h-6 text-gray-600 transform transition-transform ${isMonthExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                            </div>
                            {isMonthExpanded && (
                                <div className="p-2 sm:p-4 space-y-2 bg-white">
                                    {Object.entries(invoices).map(([invoiceId, data]) => {
                                        const isInvoiceExpanded = expandedInvoices.includes(invoiceId);
                                        const allItemsTaken = data.items.every(item => item.status === ItemStatus.TelahDiambil);
                                        const isUnidentifiedBatch = invoiceId.startsWith('BATCH-');

                                        return (
                                        <div key={invoiceId} className="border rounded-lg overflow-hidden">
                                            <div
                                                onClick={() => toggleInvoice(invoiceId)}
                                                className="w-full flex justify-between items-center p-3 sm:p-4 text-left bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
                                            >
                                                <div className="flex-1">
                                                    {isUnidentifiedBatch ? (
                                                        <>
                                                            <p className="font-bold text-gray-700 text-base">Penerimaan dari: {data.supplier}</p>
                                                            <p className="text-sm text-gray-600 mt-1">No. Ref: {data.notes}</p>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <p className="font-bold text-primary-800 text-base">{invoiceId}</p>
                                                            {data.owner && <p className="text-sm text-gray-600 mt-1">Customer: {data.owner}</p>}
                                                        </>
                                                    )}
                                                </div>
                                                <div className="flex items-center gap-2 sm:gap-4 ml-4">
                                                    {!isUnidentifiedBatch && currentUserRole !== UserRole.Produksi && (
                                                        <button 
                                                            onClick={(e) => { e.stopPropagation(); if(!allItemsTaken) onEditInvoice(invoiceId, data.items); }} 
                                                            className={`px-3 py-1 text-sm rounded-md shadow-sm transition-colors ${allItemsTaken ? 'bg-gray-400 cursor-not-allowed' : 'bg-yellow-500 text-white hover:bg-yellow-600'}`}
                                                            disabled={allItemsTaken}
                                                            title={allItemsTaken ? "Invoice ini sudah selesai dan tidak bisa diedit" : "Edit Invoice"}
                                                        >
                                                            Edit Invoice
                                                        </button>
                                                    )}
                                                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-primary-100 text-primary-800">
                                                    {data.items.length} item{data.items.length > 1 ? 's' : ''}
                                                    </span>
                                                    <svg className={`w-5 h-5 text-gray-600 transform transition-transform ${isInvoiceExpanded ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                                                </div>
                                            </div>
                                            {isInvoiceExpanded && (
                                            <div className="overflow-x-auto border-t bg-white">
                                                <table className="w-full text-sm text-left text-gray-500">
                                                <thead className="text-xs text-gray-700 uppercase bg-gray-100">
                                                    <tr>
                                                    <th scope="col" className="px-6 py-3">ID Barang</th>
                                                    <th scope="col" className="px-6 py-3">Nama Barang</th>
                                                    <th scope="col" className="px-6 py-3">Status</th>
                                                    <th scope="col" className="px-6 py-3">File / Catatan</th>
                                                    <th scope="col" className="px-6 py-3">Qty</th>
                                                    <th scope="col" className="px-6 py-3">Tgl Terima</th>
                                                    <th scope="col" className="px-6 py-3">Aksi</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {data.items.map((item) => (
                                                    <tr key={item.id} className="bg-white border-b last:border-b-0 hover:bg-gray-50">
                                                        <td className="px-6 py-4 font-medium text-gray-900">{item.id}</td>
                                                        <td className="px-6 py-4">{item.name}</td>
                                                        <td className="px-6 py-4">
                                                        <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(item.status)}`}>
                                                            {item.status}
                                                        </span>
                                                        </td>
                                                        <td className="px-6 py-4 font-mono text-xs">{item.fileNotes || item.notes || '-'}</td>
                                                        <td className="px-6 py-4">{item.quantity}</td>
                                                        <td className="px-6 py-4">{item.receivedDate}</td>
                                                        <td className="px-6 py-4">
                                                            <div className="min-w-[100px]">
                                                                {renderActions(item)}
                                                            </div>
                                                        </td>
                                                    </tr>
                                                    ))}
                                                </tbody>
                                                </table>
                                            </div>
                                            )}
                                        </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )
                })
            ) : (
                <div className="px-6 py-10 text-center text-gray-500">
                    Tidak ada barang yang tersedia untuk ditampilkan.
                </div>
            )}
            </div>
        </div>
    );
};

export default ItemTable;