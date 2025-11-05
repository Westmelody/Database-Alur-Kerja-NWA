export enum UserRole {
  Admin = "Admin",
  Produksi = "Produksi",
  Approval = "Approval",
}

export enum ItemStatus {
  Unidentified = "Unidentified",
  MenungguPersetujuan = "Menunggu Persetujuan",
  Ditolak = "Ditolak",
  SedangDiproduksi = "Sedang Diproduksi",
  SelesaiDiproduksi = "Selesai Diproduksi",
  TelahDiambil = "Telah Diambil",
}

export interface Item {
  id: string;
  name: string;
  supplier: string;
  quantity: number;
  receivedDate: string;
  status: ItemStatus;
  owner?: string;
  invoice?: string;
  notes?: string;
  fileNotes?: string;
  batchId?: string; // Untuk mengelompokkan item yang diterima bersamaan
}

export interface Notification {
  id: string;
  message: string;
  timestamp: Date;
  read: boolean;
  role: UserRole;
  itemId: string;
}