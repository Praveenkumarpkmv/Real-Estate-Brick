"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  Search,
  CheckCircle2,
  MessageSquare,
  RefreshCw,
  Send,
  X,
} from "lucide-react";

interface Message {
  _id: string;
  id?: string;
  senderName?: string;
  name?: string;
  senderEmail?: string;
  email?: string;
  phone?: string;
  subject?: string;
  body?: string;
  message?: string;
  status?: string;
  isRead?: boolean;
  source?: string;
  createdAt?: string;
  date?: string;
}

export default function AdminMessagesPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const [replyText, setReplyText] = useState("");
  const [replying, setReplying] = useState(false);

  const fetchMessages = useCallback(async () => {
    // kept for refresh button
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/messages?limit=100&sortBy=createdAt&sortOrder=desc");
      if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
      const json = await res.json();
      const list = json.data?.messages || json.data || json.messages || [];
      setMessages(list);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/messages?limit=100&sortBy=createdAt&sortOrder=desc");
        if (!res.ok) throw new Error(`Failed to load: ${res.status}`);
        const json = await res.json();
        const list = json.data?.messages || json.data || json.messages || [];
        if (active) setMessages(list);
      } catch (e: unknown) {
        if (active) setError(e instanceof Error ? e.message : "Unknown error");
      } finally {
        if (active) setLoading(false);
      }
    };
    hydrate();
    return () => { active = false; };
  }, []);

  const markAsRead = async (msgId: string) => {
    try {
      await fetch(`/api/messages/${msgId}/read`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: true }),
      });
      setMessages((prev) =>
        prev.map((m) => (getId(m) === msgId ? { ...m, isRead: true, status: "READ" } : m))
      );
    } catch {
      // silent – UI state already updated optimistically
    }
  };

  const handleReply = async () => {
    if (!replyTo || !replyText.trim()) return;
    setReplying(true);
    try {
      const msgId = getId(replyTo);
      await fetch(`/api/messages/${msgId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Replied", replyText: replyText.trim() }),
      });
      setMessages((prev) =>
        prev.map((m) =>
          getId(m) === msgId ? { ...m, status: "Replied", isRead: true } : m
        )
      );
      setReplyTo(null);
      setReplyText("");
    } catch {
      alert("Failed to send reply. Please try again.");
    } finally {
      setReplying(false);
    }
  };

  const getId = (m: Message) => m._id || m.id || "";
  const getName = (m: Message) => m.senderName || m.name || "Unknown";
  const getEmail = (m: Message) => m.senderEmail || m.email || "";
  const getBody = (m: Message) => m.body || m.message || "";
  const getStatus = (m: Message) => m.status || (m.isRead ? "READ" : "UNREAD");

  const filtered = messages.filter((m) => {
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      getName(m).toLowerCase().includes(q) ||
      getEmail(m).toLowerCase().includes(q) ||
      (m.subject || "").toLowerCase().includes(q) ||
      getBody(m).toLowerCase().includes(q);

    const st = getStatus(m);
    const matchesStatus =
      selectedStatus === "All" ||
      st === selectedStatus ||
      (selectedStatus === "UNREAD" && !m.isRead && st !== "REPLIED");

    return matchesSearch && matchesStatus;
  });

  const statusOptions = ["All", "UNREAD", "READ", "REPLIED", "ARCHIVED"];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Direct Customer Communications &amp; Inquiries
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Inbound messages from public contact forms and corporate investment inquiries.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchMessages}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-xs"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* FILTERS */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, email, subject…"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/50 py-2 pl-10 pr-3 text-xs sm:text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none"
          />
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {statusOptions.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setSelectedStatus(s)}
              className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                selectedStatus === s
                  ? "bg-slate-900 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* LOADING */}
      {loading && (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 h-28 animate-pulse" />
          ))}
        </div>
      )}

      {/* ERROR */}
      {error && (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-rose-700 text-sm font-semibold">
          {error}
        </div>
      )}

      {/* REPLY MODAL */}
      {replyTo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white shadow-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-slate-900">Reply to {getName(replyTo)}</h3>
              <button type="button" onClick={() => { setReplyTo(null); setReplyText(""); }}>
                <X className="h-5 w-5 text-slate-500 hover:text-slate-900" />
              </button>
            </div>
            <p className="text-xs text-slate-500">Responding to: <span className="font-semibold text-slate-700">{replyTo.subject || "No subject"}</span></p>
            <textarea
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              rows={5}
              placeholder="Write your reply…"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-700 focus:outline-none resize-none"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setReplyTo(null); setReplyText(""); }}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleReply}
                disabled={replying || !replyText.trim()}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900 transition disabled:opacity-60"
              >
                <Send className="h-4 w-4" />
                {replying ? "Sending…" : "Send Reply"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MESSAGES LIST */}
      {!loading && !error && (
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-xs">
              <MessageSquare className="mx-auto h-8 w-8 text-slate-300" />
              <h3 className="mt-3 text-sm font-bold text-slate-900">No messages found</h3>
              <p className="mt-1 text-xs text-slate-500">No messages match your current filters.</p>
            </div>
          ) : (
            filtered.map((m) => {
              const id = getId(m);
              const status = getStatus(m);
              const isUnread = !m.isRead && status !== "REPLIED";
              return (
                <div
                  key={id}
                  className={`rounded-2xl border bg-white p-5 shadow-xs transition space-y-3 ${
                    isUnread
                      ? "border-emerald-200 bg-emerald-50/30 ring-1 ring-emerald-500/10"
                      : "border-slate-200/80 hover:border-emerald-700/40"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-sm">{getName(m)}</span>
                      <span className="text-xs text-slate-400">({getEmail(m)}{m.phone ? ` • ${m.phone}` : ""})</span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                        status === "UNREAD" || isUnread
                          ? "bg-emerald-100 text-emerald-800"
                          : status === "REPLIED"
                          ? "bg-blue-100 text-blue-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {status}
                    </span>
                  </div>

                  <p className="text-xs font-bold text-slate-800">{m.subject || "No subject"}</p>
                  <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {getBody(m)}
                  </p>

                  <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1">
                    <span>
                      {m.source ? `Source: ${m.source} · ` : ""}
                      Received: {m.createdAt ? new Date(m.createdAt).toLocaleString("en-IN") : m.date || "—"}
                    </span>
                    <div className="flex items-center gap-2">
                      {isUnread && (
                        <button
                          type="button"
                          onClick={() => markAsRead(id)}
                          className="font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Mark Read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => { setReplyTo(m); setReplyText(""); }}
                        className="font-bold text-emerald-800 hover:text-emerald-950"
                      >
                        Draft Response →
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
