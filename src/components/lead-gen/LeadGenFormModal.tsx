"use client";

import React, { useState, useEffect } from "react";
import { X, Target } from "lucide-react";

interface LeadGenFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  campaignToEdit?: any | null;
}

const CHANNELS = [
  "Meta Ads",
  "Google Ads",
  "LinkedIn",
  "Cold Outreach",
  "Organic / SEO",
  "Multi-Channel",
];

export function LeadGenFormModal({
  isOpen,
  onClose,
  onSuccess,
  campaignToEdit,
}: LeadGenFormModalProps) {
  const [campaignName, setCampaignName] = useState("");
  const [clientOrNiche, setClientOrNiche] = useState("");
  const [channel, setChannel] = useState("Meta Ads");
  const [region, setRegion] = useState("");
  const [status, setStatus] = useState("ACTIVE");
  const [priority, setPriority] = useState("MEDIUM");
  const [ownerId, setOwnerId] = useState("");
  const [targetLeads, setTargetLeads] = useState("");
  const [notes, setNotes] = useState("");

  // Google Workspace & Campaign Asset Links
  const [googleSheetUrl, setGoogleSheetUrl] = useState("");
  const [googleDriveUrl, setGoogleDriveUrl] = useState("");
  const [briefDocsUrl, setBriefDocsUrl] = useState("");
  const [landingPageUrl, setLandingPageUrl] = useState("");

  const [availableUsers, setAvailableUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/team")
      .then((res) => (res.ok ? res.json() : { users: [] }))
      .then((data) => setAvailableUsers(data.users || []))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    setError(null);
    setLoading(false);

    if (campaignToEdit) {
      setCampaignName(campaignToEdit.campaignName || "");
      setClientOrNiche(campaignToEdit.clientOrNiche || "");
      setChannel(campaignToEdit.channel || "Meta Ads");
      setRegion(campaignToEdit.region || "");
      setStatus(campaignToEdit.status || "ACTIVE");
      setPriority(campaignToEdit.priority || "MEDIUM");
      setOwnerId(campaignToEdit.ownerId || "");
      setTargetLeads(
        campaignToEdit.targetLeads !== null &&
          campaignToEdit.targetLeads !== undefined
          ? String(campaignToEdit.targetLeads)
          : ""
      );
      setNotes(campaignToEdit.notes || "");
      setGoogleSheetUrl(campaignToEdit.googleSheetUrl || "");
      setGoogleDriveUrl(campaignToEdit.googleDriveUrl || "");
      setBriefDocsUrl(campaignToEdit.briefDocsUrl || "");
      setLandingPageUrl(campaignToEdit.landingPageUrl || "");
    } else {
      setCampaignName("");
      setClientOrNiche("");
      setChannel("Meta Ads");
      setRegion("");
      setStatus("ACTIVE");
      setPriority("MEDIUM");
      setOwnerId("");
      setTargetLeads("");
      setNotes("");
      setGoogleSheetUrl("");
      setGoogleDriveUrl("");
      setBriefDocsUrl("");
      setLandingPageUrl("");
    }
  }, [campaignToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const payload = {
      campaignName,
      clientOrNiche,
      channel,
      region,
      status,
      priority,
      ownerId: ownerId || null,
      targetLeads: targetLeads.trim() ? Number(targetLeads) : null,
      notes,
      googleSheetUrl,
      googleDriveUrl,
      briefDocsUrl,
      landingPageUrl,
    };

    try {
      const url = campaignToEdit
        ? `/api/lead-gen/${campaignToEdit.id}`
        : "/api/lead-gen";
      const method = campaignToEdit ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to save campaign");

      onSuccess();
      onClose();
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="bg-dark-card border border-dark-border rounded-2xl max-w-2xl w-full p-5 sm:p-7 shadow-glass relative my-8 max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-dark-border">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-brand-500/10 text-brand-400 border border-brand-500/20">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                {campaignToEdit
                  ? "Edit Lead Gen Campaign"
                  : "Add New Lead Gen Campaign"}
              </h3>
              <p className="text-xs text-dark-muted">
                Organize lead generation campaigns, Google Sheet trackers, and Drive assets
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-dark-muted hover:text-white hover:bg-dark-border transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Section 1: Campaign Info */}
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-brand-400 block mb-2.5">
              1. Campaign Information
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Campaign Name *
                </label>
                <input
                  type="text"
                  value={campaignName}
                  onChange={(e) => setCampaignName(e.target.value)}
                  placeholder="e.g. NZ Trades Website Leads Q4"
                  required
                  className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-xs text-white placeholder-dark-subtle focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Client / Target Niche (Optional)
                </label>
                <input
                  type="text"
                  value={clientOrNiche}
                  onChange={(e) => setClientOrNiche(e.target.value)}
                  placeholder="e.g. LynkDigital / Landscaping & Roofing"
                  className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-xs text-white placeholder-dark-subtle focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Lead Channel
                </label>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  {CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Target Region / Location (Optional)
                </label>
                <input
                  type="text"
                  value={region}
                  onChange={(e) => setRegion(e.target.value)}
                  placeholder="e.g. New Zealand, Pune, US"
                  className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-xs text-white placeholder-dark-subtle focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Campaign Owner / Lead
                </label>
                <select
                  value={ownerId}
                  onChange={(e) => setOwnerId(e.target.value)}
                  className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                >
                  <option value="">-- Unassigned --</option>
                  {availableUsers.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.designation})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full bg-dark-bg border border-dark-border rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="PAUSED">Paused</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Priority
                  </label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full bg-dark-bg border border-dark-border rounded-xl px-2.5 py-2 text-xs text-white focus:outline-none focus:border-brand-500"
                  >
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-300 mb-1">
                    Target Leads
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={targetLeads}
                    onChange={(e) => setTargetLeads(e.target.value)}
                    placeholder="e.g. 100"
                    className="w-full bg-dark-bg border border-dark-border rounded-xl px-2.5 py-2 text-xs text-white placeholder-dark-subtle focus:outline-none focus:border-brand-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Google Workspace & Asset Links */}
          <div className="pt-3 border-t border-dark-border">
            <span className="text-[11px] font-bold uppercase tracking-wider text-accent-cyan block mb-2.5">
              2. Google Sheets, Drive & Campaign Links
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Google Sheet URL (Leads Tracker)
                </label>
                <input
                  type="url"
                  value={googleSheetUrl}
                  onChange={(e) => setGoogleSheetUrl(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-xs text-white placeholder-dark-subtle focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Google Drive Folder URL (Creatives / Assets)
                </label>
                <input
                  type="url"
                  value={googleDriveUrl}
                  onChange={(e) => setGoogleDriveUrl(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-xs text-white placeholder-dark-subtle focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Strategy / Copy Docs URL (Optional)
                </label>
                <input
                  type="url"
                  value={briefDocsUrl}
                  onChange={(e) => setBriefDocsUrl(e.target.value)}
                  placeholder="https://docs.google.com/document/d/..."
                  className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-xs text-white placeholder-dark-subtle focus:outline-none focus:border-brand-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-300 mb-1">
                  Landing Page / Funnel URL (Optional)
                </label>
                <input
                  type="url"
                  value={landingPageUrl}
                  onChange={(e) => setLandingPageUrl(e.target.value)}
                  placeholder="https://lynkdigital.co.in/offer"
                  className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-xs text-white placeholder-dark-subtle focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>

          {/* Section 3: Notes */}
          <div className="pt-3 border-t border-dark-border">
            <label className="block text-xs font-medium text-gray-300 mb-1">
              Campaign Notes & ICP Criteria (Optional)
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              placeholder="Target audience details, offer hook, CPL targets, or scraping instructions..."
              className="w-full bg-dark-bg border border-dark-border rounded-xl px-3 py-2 text-xs text-white placeholder-dark-subtle focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Modal Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-dark-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-medium text-dark-muted hover:text-white hover:bg-dark-border transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-glow transition-all disabled:opacity-50"
            >
              {loading
                ? "Saving..."
                : campaignToEdit
                  ? "Update Campaign"
                  : "Create Campaign"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
