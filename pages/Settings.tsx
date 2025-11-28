import React, { useState } from 'react';
import { api } from '../services/data';
import { User, UserRole } from '../types';
import { Save, UserCog, Building } from 'lucide-react';

const Settings: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'COMPANY' | 'USERS'>('COMPANY');
  const [company, setCompany] = useState(api.getCompanyProfile());
  const [users, setUsers] = useState(api.getUsers());
  
  // Permission Mock State
  const [selectedRole, setSelectedRole] = useState<UserRole>('MANAGER');
  
  const permissionsList = [
    { id: 'create_inv', label: 'Create Invoice', roles: ['ADMIN', 'MANAGER', 'STAFF'] },
    { id: 'view_report', label: 'View Reports', roles: ['ADMIN', 'MANAGER', 'ACCOUNTANT'] },
    { id: 'manage_user', label: 'Manage Users', roles: ['ADMIN'] },
    { id: 'delete_entry', label: 'Delete Entries', roles: ['ADMIN'] },
  ];

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Settings</h2>

      <div className="flex gap-4 border-b border-slate-200">
        <button 
          onClick={() => setActiveTab('COMPANY')}
          className={`pb-3 text-sm font-medium flex items-center gap-2 ${activeTab === 'COMPANY' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'}`}
        >
          <Building size={16} /> Company Profile
        </button>
        <button 
          onClick={() => setActiveTab('USERS')}
          className={`pb-3 text-sm font-medium flex items-center gap-2 ${activeTab === 'USERS' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500'}`}
        >
          <UserCog size={16} /> User Management
        </button>
      </div>

      {activeTab === 'COMPANY' && (
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 max-w-2xl animate-fade-in">
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); api.updateCompanyProfile(company); alert('Saved!'); }}>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
              <input value={company.name} onChange={e => setCompany({...company, name: e.target.value})} className="w-full p-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">GSTIN</label>
              <input value={company.gst} onChange={e => setCompany({...company, gst: e.target.value})} className="w-full p-2 border rounded-lg" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Address</label>
              <textarea value={company.address} onChange={e => setCompany({...company, address: e.target.value})} className="w-full p-2 border rounded-lg h-24" />
            </div>
            <button className="bg-blue-600 text-white px-6 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700">
              <Save size={18} /> Save Profile
            </button>
          </form>
        </div>
      )}

      {activeTab === 'USERS' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          {/* User List */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4">Users</h3>
            <div className="space-y-3">
              {users.map(u => (
                <div key={u.id} className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
                  <div>
                    <p className="font-semibold">{u.name}</p>
                    <p className="text-xs text-slate-500 uppercase">{u.role}</p>
                  </div>
                  <div className={`w-3 h-3 rounded-full ${u.active ? 'bg-green-500' : 'bg-red-500'}`} />
                </div>
              ))}
            </div>
          </div>

          {/* Permissions Logic Mock */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
            <h3 className="font-bold text-slate-800 mb-4">Role Permissions</h3>
            <div className="mb-6">
              <label className="text-xs font-bold text-slate-500 uppercase">Select Role to Edit</label>
              <select 
                value={selectedRole}
                onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                className="w-full mt-2 p-2 border rounded-lg bg-slate-50"
              >
                {['ADMIN', 'MANAGER', 'STAFF', 'ACCOUNTANT'].map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            <div className="space-y-4">
              {permissionsList.map(perm => (
                <div key={perm.id} className="flex items-center justify-between">
                  <span className="text-sm font-medium text-slate-700">{perm.label}</span>
                  {/* Visual Toggle */}
                  <div className={`w-10 h-6 rounded-full p-1 transition-colors ${perm.roles.includes(selectedRole) ? 'bg-green-500' : 'bg-slate-200'}`}>
                    <div className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${perm.roles.includes(selectedRole) ? 'translate-x-4' : ''}`} />
                  </div>
                </div>
              ))}
            </div>
            <p className="text-xs text-slate-400 mt-6 italic">* This is a visual mockup of RBAC.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default Settings;