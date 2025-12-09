
import React, { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { subscribeClients, addClient, deleteClient, updateClient } from '../services/db';
import { Client } from '../types';
import { Plus, Trash2, Phone, Mail, User, Pencil } from 'lucide-react';
import { PhoneInput } from '../components/PhoneInput';

export const Clients = () => {
  const { user, translations: t } = useApp();
  const [clients, setClients] = useState<Client[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '' });
  const [editingId, setEditingId] = useState<string | null>(null);

  useEffect(() => {
    if (user) return subscribeClients(user.uid, setClients);
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    if (editingId) {
      await updateClient(editingId, {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
      });
    } else {
      await addClient({
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        userId: user.uid
      });
    }

    setFormData({ name: '', email: '', phone: '' });
    setEditingId(null);
    setIsModalOpen(false);
  };

  const handleEdit = (client: Client) => {
    setEditingId(client.id);
    setFormData({ 
      name: client.name, 
      email: client.email || '', 
      phone: client.phone || '' 
    });
    setIsModalOpen(true);
  };

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({ name: '', email: '', phone: '' });
    setIsModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">{t.clientList}</h1>
        <button 
          onClick={handleOpenAdd}
          className="bg-primary-600 hover:bg-primary-700 text-white px-4 py-2 rounded-lg flex items-center gap-2"
        >
          <Plus size={20} />
          {t.addClient}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {clients.map(client => (
          <div key={client.id} className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center">
                  <User className="text-gray-500" size={20} />
                </div>
                <h3 className="font-bold text-lg">{client.name}</h3>
              </div>
              <div className="flex gap-2">
                <button 
                  onClick={() => handleEdit(client)}
                  className="text-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/20 p-2 rounded-lg"
                >
                  <Pencil size={18} />
                </button>
                <button 
                  onClick={() => deleteClient(client.id)}
                  className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 p-2 rounded-lg"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
              {client.email && (
                <div className="flex items-center gap-2">
                  <Mail size={16} />
                  <span>{client.email}</span>
                </div>
              )}
              {client.phone && (
                <div className="flex items-center gap-2">
                  <Phone size={16} />
                  <span>{client.phone}</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Simple Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md">
            <h2 className="text-xl font-bold mb-4">{editingId ? 'Edit Client' : t.addClient}</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">{t.name} <span className="text-red-500">*</span></label>
                <input 
                  required
                  type="text" 
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">{t.email}</label>
                <input 
                  type="email" 
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                  className="w-full p-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                 <PhoneInput 
                   label={t.phone} 
                   value={formData.phone} 
                   onChange={(val) => setFormData({...formData, phone: val})} 
                 />
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-gray-600 dark:text-gray-300">{t.cancel}</button>
                <button type="submit" className="px-4 py-2 bg-primary-600 text-white rounded-lg">{t.save}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
