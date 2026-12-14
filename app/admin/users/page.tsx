"use client";

import React, { useState } from "react";
import { DEMO_ADMIN_ACCOUNTS, getRoleBadgeClass, formatRoleLabel } from "@/lib/admin-auth";
import { AdminUser, AdminRole } from "@/types/admin";
import { formatDate } from "@/lib/date-utils";
import {
  ShieldAlert,
  Plus,
  Search,
  User,
  Mail,
  Phone,
  ShieldCheck,
  CheckCircle2,
  X,
} from "lucide-react";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>(DEMO_ADMIN_ACCOUNTS.map((a) => a.user));
  const [modalOpen, setModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "PROPERTY_MANAGER" as AdminRole,
    department: "Operations",
    phone: "+91 ",
  });

  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    const created: AdminUser = {
      id: `usr_${Date.now()}`,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      department: newUser.department,
      phone: newUser.phone,
      status: "ACTIVE",
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [...prev, created]);
    setModalOpen(false);
    setNewUser({
      name: "",
      email: "",
      role: "PROPERTY_MANAGER",
      department: "Operations",
      phone: "+91 ",
    });
  };

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Administrator Profiles & Credentials
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Manage administrative personnel, department assignments, and authentication status.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md hover:bg-emerald-700 transition"
        >
          <Plus className="h-4 w-4" />
          <span>Provision Admin User</span>
        </button>
      </div>

      {/* USERS TABLE */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/80 font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-3.5 px-4">Admin Name</th>
              <th className="py-3.5 px-4">Contact</th>
              <th className="py-3.5 px-4">Role Access</th>
              <th className="py-3.5 px-4">Department</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Last Authentication</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-slate-50/70 transition">
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-900 text-white font-bold text-xs">
                      {u.name.charAt(0)}
                    </div>
                    <div>
                      <p className="font-bold text-slate-900 text-sm">{u.name}</p>
                      <span className="text-[10px] text-slate-400 font-medium">{u.id}</span>
                    </div>
                  </div>
                </td>

                <td className="py-3.5 px-4">
                  <p className="font-semibold text-slate-800">{u.email}</p>
                  <p className="text-[11px] text-slate-400">{u.phone}</p>
                </td>

                <td className="py-3.5 px-4">
                  <span className={`inline-block rounded-md border px-2.5 py-0.5 text-[10px] font-bold ${getRoleBadgeClass(u.role)}`}>
                    {formatRoleLabel(u.role)}
                  </span>
                </td>

                <td className="py-3.5 px-4 font-semibold text-slate-700">
                  {u.department}
                </td>

                <td className="py-3.5 px-4">
                  <span className="rounded bg-emerald-100 text-emerald-800 px-2 py-0.5 font-bold text-[10px]">
                    {u.status}
                  </span>
                </td>

                <td suppressHydrationWarning className="py-3.5 px-4 text-slate-400">
                  {u.lastLogin ? formatDate(u.lastLogin) : "Just now"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* PROVISION USER MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-900">Provision Admin Account</h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={newUser.name}
                  onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
                  placeholder="e.g. Sumanth Narayana"
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-semibold focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Corporate Email *
                </label>
                <input
                  type="email"
                  required
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  placeholder="name@brick.com"
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-semibold focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Role Assignment *
                </label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as AdminRole })}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-semibold focus:border-emerald-700 focus:outline-none"
                >
                  <option value="SUPER_ADMIN">Super Administrator (Full Root)</option>
                  <option value="PROPERTY_MANAGER">Property Manager</option>
                  <option value="SALES_LEAD">Sales & CRM Lead</option>
                  <option value="COMPLIANCE_OFFICER">Compliance & Legal Officer</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  value={newUser.department}
                  onChange={(e) => setNewUser({ ...newUser, department: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 p-2 text-xs font-semibold focus:border-emerald-700 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 border-t pt-4">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-emerald-800 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                >
                  Create Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
