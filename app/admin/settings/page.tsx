"use client";

import React, { useState } from "react";
import { useAdminStore } from "@/context/AdminContext";
import { Settings, Save, Shield, Bell, CheckCircle2, AlertTriangle, RotateCcw } from "lucide-react";

export default function AdminSettingsPage() {
  const { settings, updateSettings, resetAllToDefault } = useAdminStore();
  const [saved, setSaved] = useState(false);
  const [localSettings, setLocalSettings] = useState(settings);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(localSettings);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    if (confirm("Reset all settings and demo data to factory defaults?")) {
      resetAllToDefault();
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Platform & Operational Settings
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Corporate identity, compliance parameters, and security policies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {saved && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-1.5 text-xs font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>Settings Saved & Persisted</span>
            </div>
          )}

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-rose-600 transition shadow-xs"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* CORPORATE IDENTITY */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 border-b pb-2">
            Corporate Entity Registration
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Legal Registered Entity Name
              </label>
              <input
                type="text"
                value={localSettings.companyName}
                onChange={(e) => setLocalSettings({ ...localSettings, companyName: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Corporate Identification Number (CIN)
              </label>
              <input
                type="text"
                value={localSettings.cin}
                onChange={(e) => setLocalSettings({ ...localSettings, cin: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-mono font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                GSTIN
              </label>
              <input
                type="text"
                value={localSettings.gstin}
                onChange={(e) => setLocalSettings({ ...localSettings, gstin: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-mono font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Corporate Master RERA License
              </label>
              <input
                type="text"
                value={localSettings.reraBrokerRegistration}
                onChange={(e) => setLocalSettings({ ...localSettings, reraBrokerRegistration: e.target.value })}
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-mono font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* COMPLIANCE & AUTOMATION */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 border-b pb-2">
            Compliance Enforcement & Lead Routing
          </h3>

          <div className="space-y-3">
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50 cursor-pointer hover:bg-slate-50">
              <input
                type="checkbox"
                checked={localSettings.requireReraVerificationBeforePublish}
                onChange={(e) =>
                  setLocalSettings({
                    ...localSettings,
                    requireReraVerificationBeforePublish: e.target.checked,
                  })
                }
                className="rounded text-emerald-800 focus:ring-emerald-700 h-4 w-4"
              />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Enforce Regulatory Verification Gate
                </p>
                <p className="text-[11px] text-slate-500">
                  Properties require legal clearance (RERA registration or clear encumbrance certificate) prior to public portal syndication.
                </p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50 cursor-pointer hover:bg-slate-50">
              <input
                type="checkbox"
                checked={localSettings.autoAssignAgents}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, autoAssignAgents: e.target.checked })
                }
                className="rounded text-emerald-800 focus:ring-emerald-700 h-4 w-4"
              />
              <div>
                <p className="text-xs font-bold text-slate-900">
                  Automated Round-Robin Broker Assignment
                </p>
                <p className="text-[11px] text-slate-500">
                  Automatically distribute incoming inquiries to certified regional broker channel partners by city tier.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* SECURITY & SESSIONS */}
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs space-y-4">
          <h3 className="text-base font-bold text-slate-900 border-b pb-2">
            Security & Access Policy
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Administrative Session Timeout (Minutes)
              </label>
              <input
                type="number"
                value={localSettings.sessionTimeoutMinutes}
                onChange={(e) =>
                  setLocalSettings({
                    ...localSettings,
                    sessionTimeoutMinutes: Number(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-700 mb-1">
                Corporate Support Hotline
              </label>
              <input
                type="text"
                value={localSettings.supportPhone}
                onChange={(e) =>
                  setLocalSettings({ ...localSettings, supportPhone: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 p-2.5 text-xs font-semibold text-slate-900 focus:border-emerald-700 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* SUBMIT BUTTON */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-emerald-800 px-6 py-2.5 text-xs font-bold text-white hover:bg-emerald-900 shadow-sm transition"
          >
            <Save className="h-4 w-4" />
            <span>Save Platform Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
}
