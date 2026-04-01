import { useState, useEffect } from "react";
import { Creator } from "@/api/entities";

const TIERS = ["Nano", "Micro", "Mid-tier"];
const PLATFORMS = ["Instagram", "TikTok", "Multi-platform"];
const STATUSES = ["Prospected","Outreach Sent","Accepted","Brief Delivered","Content Submitted","Approved","Posted","Declined","No Response"];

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

const empty = {
  handle: "", platform: "Instagram", tier: "Micro", follower_count: "", engagement_rate: "",
  niche: "", location: "UK", avg_views: "", ic_score: "", engagement_quality_score: "",
  niche_fit_score: "", audience_authenticity_score: "", content_consistency_score: "",
  brand_safety_score: "", status: "Prospected", agreed_rate_gbp: "", deliverables: "",
  email: "", notes: "", audience_demographics: ""
};

export default function Creators() {
  const [creators, setCreators] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const data = await Creator.list();
    setCreators(data);
    setLoading(false);
  }

  async function save() {
    const payload = { ...form };
    Object.keys(payload).forEach(k => {
      if (payload[k] === "") payload[k] = undefined;
    });
    if (editId) {
      await Creator.update(editId, payload);
    } else {
      await Creator.create(payload);
    }
    setForm(empty);
    setEditId(null);
    setShowForm(false);
    load();
  }

  async function remove(id) {
    if (!confirm("Delete this creator?")) return;
    await Creator.delete(id);
    load();
  }

  function edit(c) {
    setForm({ ...empty, ...c });
    setEditId(c.id);
    setShowForm(true);
  }

  const filtered = filter === "All" ? creators : creators.filter(c => c.status === filter);

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans">
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a href="/Dashboard" className="text-gray-500 hover:text-white text-sm">← Dashboard</a>
          <div className="font-bold text-white text-lg">👥 Creator Pipeline</div>
        </div>
        <button onClick={() => { setForm(empty); setEditId(null); setShowForm(true); }}
          className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm px-4 py-2 rounded-lg transition font-medium">
          + Add Creator
        </button>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6 space-y-6">

        {/* Filter tabs */}
        <div className="flex flex-wrap gap-2">
          {["All", ...STATUSES].map(s => (
            <button key={s} onClick={() => setFilter(s)}
              className={`text-xs px-3 py-1.5 rounded-full font-medium transition ${filter === s ? "bg-emerald-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`}>
              {s} {s === "All" ? `(${creators.length})` : creators.filter(c => c.status === s).length > 0 ? `(${creators.filter(c => c.status === s).length})` : ""}
            </button>
          ))}
        </div>

        {loading ? <div className="text-gray-500 text-sm py-8 text-center">Loading...</div> : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(c => (
              <div key={c.id} className="bg-gray-900 rounded-xl p-5 border border-gray-800 hover:border-gray-600 transition">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="font-bold text-white">@{c.handle || "unnamed"}</div>
                    <div className="text-gray-500 text-xs mt-0.5">{c.platform} · {c.tier}</div>
                  </div>
                  <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColors[c.status] || "bg-gray-700 text-gray-300"}`}>
                    {c.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs mb-3">
                  <div><span className="text-gray-500">Followers:</span> <span className="text-gray-300">{c.follower_count?.toLocaleString() || "—"}</span></div>
                  <div><span className="text-gray-500">ER:</span> <span className="text-gray-300">{c.engagement_rate ? `${c.engagement_rate}%` : "—"}</span></div>
                  <div><span className="text-gray-500">Avg Views:</span> <span className="text-gray-300">{c.avg_views?.toLocaleString() || "—"}</span></div>
                  <div><span className="text-gray-500">Rate:</span> <span className="text-gray-300">£{c.agreed_rate_gbp || "—"}</span></div>
                </div>

                {c.ic_score && (
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-500">IC Score</span>
                      <span className={`font-bold ${c.ic_score >= 75 ? "text-green-400" : c.ic_score >= 55 ? "text-yellow-400" : "text-red-400"}`}>{c.ic_score}/100</span>
                    </div>
                    <div className="w-full bg-gray-800 rounded-full h-2">
                      <div className={`h-2 rounded-full ${c.ic_score >= 75 ? "bg-green-400" : c.ic_score >= 55 ? "bg-yellow-400" : "bg-red-400"}`}
                        style={{ width: `${c.ic_score}%` }}></div>
                    </div>
                  </div>
                )}

                {c.deliverables && <div className="text-xs text-gray-400 mb-3">📦 {c.deliverables}</div>}

                <div className="flex gap-2 mt-3">
                  <button onClick={() => edit(c)} className="flex-1 text-xs bg-gray-800 hover:bg-gray-700 text-white px-3 py-1.5 rounded-lg transition">Edit</button>
                  <button onClick={() => remove(c.id)} className="text-xs bg-red-900/50 hover:bg-red-900 text-red-300 px-3 py-1.5 rounded-lg transition">Delete</button>
                </div>
              </div>
            ))}

            {filtered.length === 0 && (
              <div className="col-span-3 text-center py-12 text-gray-500 text-sm">No creators in this stage yet.</div>
            )}
          </div>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-5">
              <div className="font-bold text-white text-lg">{editId ? "Edit Creator" : "Add Creator"}</div>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-white text-xl">&times;</button>
            </div>

            <div className="space-y-3 text-sm">
              {[
                { label: "Handle (without @)", key: "handle" },
                { label: "Email", key: "email" },
                { label: "Niche", key: "niche" },
                { label: "Location", key: "location" },
                { label: "Audience Demographics", key: "audience_demographics" },
                { label: "Follower Count", key: "follower_count", type: "number" },
                { label: "Engagement Rate (%)", key: "engagement_rate", type: "number" },
                { label: "Avg Views", key: "avg_views", type: "number" },
                { label: "IC Score (0-100)", key: "ic_score", type: "number" },
                { label: "Engagement Quality Score", key: "engagement_quality_score", type: "number" },
                { label: "Niche Fit Score", key: "niche_fit_score", type: "number" },
                { label: "Audience Authenticity Score", key: "audience_authenticity_score", type: "number" },
                { label: "Content Consistency Score", key: "content_consistency_score", type: "number" },
                { label: "Brand Safety Score", key: "brand_safety_score", type: "number" },
                { label: "Agreed Rate (£ GBP)", key: "agreed_rate_gbp", type: "number" },
                { label: "Deliverables", key: "deliverables" },
                { label: "Notes", key: "notes" },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-gray-400 block mb-1 text-xs">{f.label}</label>
                  <input type={f.type || "text"} value={form[f.key] || ""}
                    onChange={e => setForm(p => ({ ...p, [f.key]: f.type === "number" ? e.target.value : e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500" />
                </div>
              ))}

              {[
                { label: "Platform", key: "platform", opts: PLATFORMS },
                { label: "Tier", key: "tier", opts: TIERS },
                { label: "Status", key: "status", opts: STATUSES },
              ].map(f => (
                <div key={f.key}>
                  <label className="text-gray-400 block mb-1 text-xs">{f.label}</label>
                  <select value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500">
                    {f.opts.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
            </div>

            <div className="flex gap-3 mt-6">
              <button onClick={save} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-lg font-medium transition">
                {editId ? "Save Changes" : "Add Creator"}
              </button>
              <button onClick={() => setShowForm(false)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-2.5 rounded-lg transition">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
