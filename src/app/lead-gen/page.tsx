"use client";

import React, { useState, useEffect } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { LeadGenFormModal } from "@/components/lead-gen/LeadGenFormModal";
import {
  Target,
  Plus,
  Search,
  ExternalLink,
  FolderKanban,
  FileSpreadsheet,
  FileText,
  Globe,
  MapPin,
  Users,
  Trash2,
  Edit,
  Clock,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import { useAuth } from "@/components/auth/AuthProvider";

export default function LeadGenPage() {
  const { user: currentUser } = useAuth();
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState("ALL");
  const [selectedPriority, setSelectedPriority] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [campaignToEdit, setCampaignToEdit] = useState<any | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchCampaigns = async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/lead-gen");
      const data = await res.json();
      if (data.campaigns) setCampaigns(data.campaigns);
    } catch (err) {
      console.error("Error loading lead gen campaigns:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCampaigns();
  }, []);

  const handleDeleteCampaign = async (campaign: any) => {
    if (
      !confirm(
        `Delete lead gen campaign "${campaign.campaignName}"? This action cannot be undone.`
      )
    ) {
      return;
    }

    try {
      setDeletingId(campaign.id);
      const res = await fetch(`/api/lead-gen/${campaign.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete campaign");
      }
      setCampaigns((prev) => prev.filter((c) => c.id !== campaign.id));
    } catch (err: any) {
      alert(err.message || "Failed to delete campaign");
    } finally {
      setDeletingId(null);
    }
  };

  const statuses = [
    { label: "All Statuses", value: "ALL" },
    { label: "Active", value: "ACTIVE" },
    { label: "Paused", value: "PAUSED" },
    { label: "Completed", value: "COMPLETED" },
    { label: "Archived", value: "ARCHIVED" },
  ];

  const priorities = [
    { label: "All Priority", value: "ALL" },
    { label: "High Priority", value: "HIGH" },
    { label: "Medium", value: "MEDIUM" },
    { label: "Low", value: "LOW" },
  ];

  const filteredCampaigns = campaigns.filter((c) => {
    const matchesStatus =
      selectedStatus === "ALL" || c.status === selectedStatus;
    const matchesPriority =
      selectedPriority === "ALL" || c.priority === selectedPriority;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      !q ||
      (c.campaignName || "").toLowerCase().includes(q) ||
      (c.clientOrNiche || "").toLowerCase().includes(q) ||
      (c.channel || "").toLowerCase().includes(q) ||
      (c.region || "").toLowerCase().includes(q);

    return matchesStatus && matchesPriority && matchesSearch;
  });

  return (
    <AppShell
      title="Lead Generation Campaigns"
      subtitle="Manage lead gen campaigns, Google Sheet prospect trackers, and Drive asset folders"
      currentUser={currentUser}
    >
      <div className="space-y-6">
        {/* Controls Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Search Box */}
          <div className="relative w-full lg:w-80">
            <Search className="w-4 h-4 text-dark-subtle absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search campaigns, niche, channel, region..."
              className="w-full bg-dark-card border border-dark-border text-xs rounded-xl pl-9 pr-3 py-2 text-white placeholder-dark-subtle focus:outline-none focus:border-brand-500"
            />
          </div>

          {/* Filter Dropdowns & Add Button */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Status Pills */}
            <div className="flex items-center gap-1 bg-dark-card p-1 rounded-xl border border-dark-border overflow-x-auto text-xs max-w-full">
              {statuses.map((s) => (
                <button
                  key={s.value}
                  onClick={() => setSelectedStatus(s.value)}
                  className={`px-3 py-1 rounded-lg font-medium whitespace-nowrap transition-all ${
                    selectedStatus === s.value
                      ? "bg-brand-600 text-white shadow-glow"
                      : "text-dark-muted hover:text-white"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Priority Filter */}
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="bg-dark-card border border-dark-border text-xs rounded-xl px-3 py-1.5 text-gray-300 focus:outline-none focus:border-brand-500"
            >
              {priorities.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>

            {/* Add Campaign Button */}
            <button
              onClick={() => {
                setCampaignToEdit(null);
                setIsModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-glow transition-all active:scale-95 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Campaign</span>
            </button>
          </div>
        </div>

        {/* Campaigns Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="glass-panel p-6 rounded-2xl border border-dark-border animate-pulse h-64"
              />
            ))}
          </div>
        ) : filteredCampaigns.length === 0 ? (
          <div className="glass-panel p-12 text-center rounded-2xl border border-dark-border">
            <Target className="w-8 h-8 text-dark-subtle mx-auto mb-2" />
            <p className="text-sm font-semibold text-white">
              No lead gen campaigns found
            </p>
            <p className="text-xs text-dark-muted mt-1 mb-4">
              Add a campaign to link its Google Sheet lead tracker and Drive folder.
            </p>
            <button
              onClick={() => {
                setCampaignToEdit(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-xs font-semibold shadow-glow transition-all"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add First Campaign</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampaigns.map((campaign) => (
              <div
                key={campaign.id}
                className="glass-panel glass-panel-hover p-5 rounded-2xl border border-dark-border flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* Header: Name, Niche, Status, Priority */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-bold text-base text-white truncate">
                        {campaign.campaignName}
                      </h3>
                      <p className="text-xs text-brand-400 font-medium truncate">
                        {campaign.clientOrNiche || "General"}
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          campaign.status === "ACTIVE"
                            ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                            : campaign.status === "PAUSED"
                            ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            : "bg-gray-500/10 text-gray-400 border border-gray-500/20"
                        }`}
                      >
                        {campaign.status}
                      </span>
                      {campaign.priority === "HIGH" && (
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-bold">
                          HIGH
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Metadata Badges: Channel, Region, Owner, Target */}
                  <div className="p-3 rounded-xl bg-dark-bg/60 border border-dark-border/80 text-xs space-y-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-brand-500/10 text-brand-300 border border-brand-500/20 font-semibold">
                        {campaign.channel}
                      </span>
                      {campaign.region && (
                        <span className="text-[10px] px-2 py-0.5 rounded-md bg-dark-card border border-dark-border text-gray-300 flex items-center gap-1">
                          <MapPin className="w-2.5 h-2.5 text-dark-muted" />
                          {campaign.region}
                        </span>
                      )}
                      {campaign.targetLeads !== null &&
                        campaign.targetLeads !== undefined && (
                          <span className="text-[10px] px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-semibold">
                            Goal: {campaign.targetLeads} leads
                          </span>
                        )}
                    </div>

                    <div className="flex items-center gap-1.5 text-[11px] text-dark-muted">
                      <Users className="w-3 h-3 text-dark-subtle shrink-0" />
                      <span>
                        Owner:{" "}
                        <strong className="text-gray-200 font-medium">
                          {campaign.owner ? campaign.owner.name : "Unassigned"}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Notes snippet */}
                  {campaign.notes && (
                    <p className="text-xs text-dark-muted line-clamp-2 leading-relaxed">
                      {campaign.notes}
                    </p>
                  )}

                  {/* Google Workspace Links */}
                  <div className="pt-2 border-t border-dark-border/60">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-dark-subtle mb-2">
                      Google Sheets & Drive Links
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {campaign.googleSheetUrl ? (
                        <a
                          href={campaign.googleSheetUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold flex items-center justify-between transition-all"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Leads Sheet</span>
                          </div>
                          <ExternalLink className="w-3 h-3 opacity-70 shrink-0" />
                        </a>
                      ) : (
                        <div className="p-2 rounded-xl bg-dark-bg/50 border border-dark-border text-dark-subtle text-xs flex items-center gap-1.5">
                          <FileSpreadsheet className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">No Sheet Link</span>
                        </div>
                      )}

                      {campaign.googleDriveUrl ? (
                        <a
                          href={campaign.googleDriveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-xl bg-brand-500/10 hover:bg-brand-500/20 border border-brand-500/30 text-brand-300 text-xs font-semibold flex items-center justify-between transition-all"
                        >
                          <div className="flex items-center gap-1.5 min-w-0">
                            <FolderKanban className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">Drive Folder</span>
                          </div>
                          <ExternalLink className="w-3 h-3 opacity-70 shrink-0" />
                        </a>
                      ) : (
                        <div className="p-2 rounded-xl bg-dark-bg/50 border border-dark-border text-dark-subtle text-xs flex items-center gap-1.5">
                          <FolderKanban className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">No Drive Link</span>
                        </div>
                      )}
                    </div>

                    {(campaign.briefDocsUrl || campaign.landingPageUrl) && (
                      <div className="flex flex-wrap gap-2 mt-2">
                        {campaign.briefDocsUrl && (
                          <a
                            href={campaign.briefDocsUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-dark-bg border border-dark-border hover:border-brand-500/40 text-gray-300 hover:text-brand-300 flex items-center gap-1 transition-colors"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Strategy Doc</span>
                            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                          </a>
                        )}
                        {campaign.landingPageUrl && (
                          <a
                            href={campaign.landingPageUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[11px] px-2.5 py-1 rounded-lg bg-dark-bg border border-dark-border hover:border-brand-500/40 text-gray-300 hover:text-brand-300 flex items-center gap-1 transition-colors"
                          >
                            <Globe className="w-3 h-3" />
                            <span>Landing Page</span>
                            <ExternalLink className="w-2.5 h-2.5 opacity-60" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Card Footer: Date, Edit & Delete */}
                <div className="pt-4 mt-4 border-t border-dark-border/60 flex items-center justify-between">
                  <span className="text-[11px] text-dark-subtle flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {formatDate(campaign.createdAt)}
                  </span>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setCampaignToEdit(campaign);
                        setIsModalOpen(true);
                      }}
                      className="text-xs text-dark-muted hover:text-white px-2.5 py-1 rounded-lg hover:bg-dark-border transition-colors flex items-center gap-1"
                    >
                      <Edit className="w-3 h-3" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteCampaign(campaign)}
                      disabled={deletingId === campaign.id}
                      title="Delete Campaign"
                      className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 hover:text-rose-300 transition-colors disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Campaign Modal */}
      <LeadGenFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setCampaignToEdit(null);
        }}
        onSuccess={fetchCampaigns}
        campaignToEdit={campaignToEdit}
      />
    </AppShell>
  );
}
