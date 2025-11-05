
import React from 'react';
import { UserRole } from '../types';
import { UserShieldIcon, FactoryIcon, CheckBadgeIcon } from './Icons';

interface LoginScreenProps {
  onLogin: (role: UserRole) => void;
}

interface RoleCardProps {
    role: UserRole;
    description: string;
    icon: React.ReactNode;
    onSelect: () => void;
}

const RoleCard: React.FC<RoleCardProps> = ({ role, description, icon, onSelect }) => (
    <button
        onClick={onSelect}
        className="group w-full md:w-80 p-8 bg-white rounded-2xl shadow-lg hover:shadow-2xl transform hover:-translate-y-2 transition-all duration-300 text-center"
    >
        <div className="mx-auto w-20 h-20 flex items-center justify-center bg-primary-100 rounded-full text-primary-600 group-hover:bg-primary-600 group-hover:text-white transition-colors duration-300">
            {icon}
        </div>
        <h3 className="mt-6 text-2xl font-bold text-gray-800">{role}</h3>
        <p className="mt-2 text-gray-500">{description}</p>
        <div className="mt-8 text-primary-600 font-semibold group-hover:text-primary-800">
            Masuk sebagai {role} &rarr;
        </div>
    </button>
);

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center items-center p-4">
        <header className="text-center mb-12">
            <h1 className="text-5xl font-extrabold text-gray-900">Selamat Datang</h1>
            <p className="mt-3 text-lg text-gray-600 max-w-2xl">Sistem Manajemen Alur Kerja untuk Penerimaan Barang, Produksi, dan Approval. Silakan pilih peran Anda untuk melanjutkan.</p>
        </header>
      <div className="flex flex-col md:flex-row gap-8">
        <RoleCard 
            role={UserRole.Admin} 
            description="Mengelola data, invoice, dan status barang."
            icon={<UserShieldIcon className="w-10 h-10" />}
            onSelect={() => onLogin(UserRole.Admin)}
        />
        <RoleCard 
            role={UserRole.Produksi} 
            description="Menerima barang fisik dan memproses produksi."
            icon={<FactoryIcon className="w-10 h-10" />}
            onSelect={() => onLogin(UserRole.Produksi)}
        />
        <RoleCard 
            role={UserRole.Approval} 
            description="Memberikan persetujuan dan memantau progres."
            icon={<CheckBadgeIcon className="w-10 h-10" />}
            onSelect={() => onLogin(UserRole.Approval)}
        />
      </div>
    </div>
  );
};

export default LoginScreen;
