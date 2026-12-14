"use client";

import React from "react";
import { ShieldCheck, Check, X as Cross } from "lucide-react";

export default function AdminRolesPage() {
  const permissions = [
    {
      module: "Property Catalog Management",
      superAdmin: true,
      propertyManager: true,
      salesLead: true,
      complianceOfficer: true,
    },
    {
      module: "Publish / Direct Ingestion",
      superAdmin: true,
      propertyManager: true,
      salesLead: false,
      complianceOfficer: false,
    },
    {
      module: "Legal & RERA Endorsement",
      superAdmin: true,
      propertyManager: false,
      salesLead: false,
      complianceOfficer: true,
    },
    {
      module: "Reject / Revoke Mandates",
      superAdmin: true,
      propertyManager: false,
      salesLead: false,
      complianceOfficer: true,
    },
    {
      module: "Customer CRM & Leads Assignment",
      superAdmin: true,
      propertyManager: true,
      salesLead: true,
      complianceOfficer: false,
    },
    {
      module: "Administrative User Provisioning",
      superAdmin: true,
      propertyManager: false,
      salesLead: false,
      complianceOfficer: false,
    },
    {
      module: "System Audit Logs Access",
      superAdmin: true,
      propertyManager: false,
      salesLead: false,
      complianceOfficer: true,
    },
    {
      module: "Platform Security & Maintenance Settings",
      superAdmin: true,
      propertyManager: false,
      salesLead: false,
      complianceOfficer: false,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Role-Based Access Control (RBAC) Matrix
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Defined privileges and operational clearance levels across Brick administrative roles.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50/80 font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-4 px-5">Operational Privilege</th>
              <th className="py-4 px-5 text-center">Super Admin</th>
              <th className="py-4 px-5 text-center">Property Manager</th>
              <th className="py-4 px-5 text-center">Sales Lead</th>
              <th className="py-4 px-5 text-center">Compliance Officer</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {permissions.map((p, idx) => (
              <tr key={idx} className="hover:bg-slate-50/70">
                <td className="py-3.5 px-5 font-bold text-slate-900">{p.module}</td>
                <td className="py-3.5 px-5 text-center">
                  {p.superAdmin ? (
                    <Check className="h-5 w-5 text-emerald-700 mx-auto" />
                  ) : (
                    <Cross className="h-4 w-4 text-slate-300 mx-auto" />
                  )}
                </td>
                <td className="py-3.5 px-5 text-center">
                  {p.propertyManager ? (
                    <Check className="h-5 w-5 text-emerald-700 mx-auto" />
                  ) : (
                    <Cross className="h-4 w-4 text-slate-300 mx-auto" />
                  )}
                </td>
                <td className="py-3.5 px-5 text-center">
                  {p.salesLead ? (
                    <Check className="h-5 w-5 text-emerald-700 mx-auto" />
                  ) : (
                    <Cross className="h-4 w-4 text-slate-300 mx-auto" />
                  )}
                </td>
                <td className="py-3.5 px-5 text-center">
                  {p.complianceOfficer ? (
                    <Check className="h-5 w-5 text-emerald-700 mx-auto" />
                  ) : (
                    <Cross className="h-4 w-4 text-slate-300 mx-auto" />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
