import { useState, useEffect } from "react";
import { Campaign, Creator, CampaignCreator } from "@/api/entities";

export default function Dashboard() {
  const [campaign, setCampaign] = useState(null);
  const [creators, setCreators] = useState([]);
  const [campaignCreators, setCampaignCreators] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const [camps, crts, cc] = await Promise.all([
        Campaign.list(),
        Creator.list(),
        CampaignCreator.list(),
      ]);
      setCampaign(camps[0] || null);
      setCreators(crts);
      setCampaignCreators(cc);
      setLoading(false);
    }
    load();
  }, []);

  const statusColors = {
    "Prospected": "bg-gray-100 text-gray-700",
    "Outreach Sent": "bg-blue-100 text-blue-700",
    "Accepted": "bg-green-100 text-green-700",
    "Brief Delivered": "bg-yellow-100 text-yellow-700",
    "Content Submitted": "bg-purple-100 text-purple-700",
    "Approved": "bg-indigo-100 text-indigo-700",
    "Posted": "bg-emerald-100 text-emerald-700",
    "Declined": "bg-red-100 text-red-700",
    "No Response": "bg-orange-100 text-orange-700",
  };

  const statusCounts = creators.reduce((acc, c) => {
    acc[c.status] = (acc[c.status] || 0) + 1;
    return acc;
  }, {});

  const totalSpent = creators.reduce((sum, c) => sum + (c.agreed_rate_gbp || 0), 0);
  const budgetUSD = campaign?.total_budget_usd || 20000;
  const budgetPct = Math.min(100, Math.round((totalSpent * 1.27 / budgetUSD) * 100));

  const totalPosted = creators.filter(c => c.status === "Posted").length;
  const totalAccepted = creators.filter(c => ["Accepted","Brief Delivered","Content Submitted","Approved","Posted"].includes(c.status)).length;

  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="text-white text-lg animate-pulse">Loading FitFuel Campaign...</div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans">
      {/* Header */}
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-lg font-bold">F</div>
          <div>
            <div className="font-bold text-white text-lg leading-tight">FitFuel Campaign Hub</div>
            <div className="text-gray-400 text-xs">Influencer Connect AI — April 2026</div>
          </div>
        </div>
        <span className={`text-xs font-semibold px-3 py-1 rounded-full ${campaign?.status === "Active" ? "bg-green-900 text-green-300" : "bg-yellow-900 text-yellow-300"}`}>
          {campaign?.status || "Planning"}
        </span>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">

        {/* KPI Row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Total Budget", value: `$${budgetUSD.toLocaleString()}`, sub: `${budgetPct}% allocated` },
            { label: "Creators Target", value: `${creators.length} / ${campaign?.creator_count_target || 10}`, sub: "added to pipeline" },
            { label: "Accepted", value: totalAccepted, sub: "confirmed collabs" },
            { label: "Posted", value: totalPosted, sub: "live content pieces" },
          ].map(k => (
            <div key={k.label} className="bg-gray-900 rounded-xl p-5 border border-gray-800">
              <div className="text-gray-400 text-xs mb-1">{k.label}</div>
              <div className="text-2xl font-bold text-white">{k.value}</div>
              <div className="text-gray-500 text-xs mt-1">{k.sub}</div>
            </div>
          ))}
        </div>

        {/* Budget bar */}
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-gray-300 font-medium">Budget Tracker</span>
            <span className="text-gray-400">£{totalSpent.toLocaleString()} GBP agreed of ~${budgetUSD.toLocaleString()} USD</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-3">
            <div className="bg-gradient-to-r from-green-400 to-emerald-500 h-3 rounded-full transition-all" style={{ width: `${budgetPct}%` }}></div>
          </div>
          <div className="text-gray-500 text-xs mt-2">{budgetPct}% of budget allocated</div>
        </div>

        {/* Campaign Brief Snapshot */}
        {campaign && (
          <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
            <div className="text-gray-300 font-semibold mb-4 text-sm uppercase tracking-wide">📋 Campaign Brief Snapshot</div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div><span className="text-gray-500">Brand:</span> <span className="text-white font-medium">{campaign.brand}</span></div>
              <div><span className="text-gray-500">Product:</span> <span className="text-white font-medium">{campaign.product}</span></div>
              <div><span className="text-gray-500">Platform:</span> <span className="text-white font-medium">{campaign.platform}</span></div>
              <div><span className="text-gray-500">Goal:</span> <span className="text-white font-medium">{campaign.goal}</span></div>
              <div><span className="text-gray-500">Target Audience:</span> <span className="text-white font-medium">{campaign.target_audience}</span></div>
              <div><span className="text-gray-500">Submission Deadline:</span> <span className="text-white font-medium">{campaign.submission_deadline}</span></div>
              <div className="md:col-span-2"><span className="text-gray-500">Key Message:</span> <span className="text-white">{campaign.key_messages}</span></div>
              <div><span className="text-gray-500">CTA:</span> <span className="text-green-400 font-medium">{campaign.cta}</span></div>
              <div><span className="text-gray-500">Hashtags:</span> <span className="text-blue-400">{campaign.hashtags}</span></div>
            </div>
          </div>
        )}

        {/* Creator Pipeline */}
        <div className="bg-gray-900 rounded-xl p-5 border border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div className="text-gray-300 font-semibold text-sm uppercase tracking-wide">👥 Creator Pipeline</div>
            <a href="/Creators" className="text-xs text-emerald-400 hover:text-emerald-300">Manage creators →</a>
          </div>
          {creators.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-gray-500 text-sm">No creators added yet.</div>
              <a href="/Creators" className="mt-3 inline-block text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg transition">Add First Creator</a>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-500 text-xs border-b border-gray-800">
                    <th className="text-left py-2 pr-4">Handle</th>
                    <th className="text-left py-2 pr-4">Platform</th>
                    <th className="text-left py-2 pr-4">Tier</th>
                    <th className="text-left py-2 pr-4">IC Score</th>
                    <th className="text-left py-2 pr-4">Rate (£)</th>
                    <th className="text-left py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {creators.map(c => (
                    <tr key={c.id} className="border-b border-gray-800/50 hover:bg-gray-800/30 transition">
                      <td className="py-2 pr-4 text-white font-medium">@{c.handle || "—"}</td>
                      <td className="py-2 pr-4 text-gray-400">{c.platform}</td>
                      <td className="py-2 pr-4 text-gray-400">{c.tier}</td>
                      <td className="py-2 pr-4">
                        <span className={`font-bold ${c.ic_score >= 75 ? "text-green-400" : c.ic_score >= 55 ? "text-yellow-400" : "text-red-400"}`}>
                          {c.ic_score || "—"}
                        </span>
                      </td>
                      <td className="py-2 pr-4 text-gray-300">£{c.agreed_rate_gbp || "—"}</td>
                      <td className="py-2">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[c.status] || "bg-gray-700 text-gray-300"}`}>
                          {c.status || "Prospected"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Status breakdown */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {Object.entries(statusColors).map(([status, cls]) => (
            <div key={status} className="bg-gray-900 rounded-lg px-4 py-3 border border-gray-800 flex items-center justify-between">
              <span className="text-gray-400 text-xs">{status}</span>
              <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${cls}`}>{statusCounts[status] || 0}</span>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
}
