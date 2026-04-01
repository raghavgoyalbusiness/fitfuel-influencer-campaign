import { useState, useEffect } from "react";
import { Creator, CampaignCreator, Campaign } from "@/api/entities";

export default function Performance() {
  const [campaign, setCampaign] = useState(null);
  const [records, setRecords] = useState([]);
  const [creators, setCreators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState({});

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const [camps, cc, crts] = await Promise.all([Campaign.list(), CampaignCreator.list(), Creator.list()]);
    setCampaign(camps[0] || null);
    setRecords(cc);
    setCreators(crts);
    setLoading(false);
  }

  function getCreator(id) { return creators.find(c => c.id === id) || {}; }

  function calcMetrics(r) {
    const totalEngagements = (r.likes || 0) + (r.comments || 0) + (r.shares || 0) + (r.saves || 0);
    const er = r.views > 0 ? ((totalEngagements / r.views) * 100).toFixed(2) : null;
    const emv = totalEngagements * 0.15 + (r.views || 0) * 0.01;
    const cpe = r.agreed_rate_usd > 0 && totalEngagements > 0 ? (r.agreed_rate_usd / totalEngagements).toFixed(3) : null;
    const cpv = r.agreed_rate_usd > 0 && r.views > 0 ? (r.agreed_rate_usd / r.views).toFixed(4) : null;
    return { totalEngagements, er, emv: emv.toFixed(0), cpe, cpv };
  }

  // Aggregate
  const totalViews = records.reduce((s, r) => s + (r.views || 0), 0);
  const totalEngagements = records.reduce((s, r) => s + (r.likes || 0) + (r.comments || 0) + (r.shares || 0) + (r.saves || 0), 0);
  const totalSpend = records.reduce((s, r) => s + (r.agreed_rate_usd || 0), 0);
  const totalEMV = records.reduce((s, r) => {
    const e = (r.likes || 0) + (r.comments || 0) + (r.shares || 0) + (r.saves || 0);
    return s + e * 0.15 + (r.views || 0) * 0.01;
  }, 0);
  const avgER = totalViews > 0 ? ((totalEngagements / totalViews) * 100).toFixed(2) : "—";
  const roas = totalSpend > 0 ? (totalEMV / totalSpend).toFixed(2) : "—";

  async function saveMetrics() {
    await CampaignCreator.update(editId, form);
    setEditId(null);
    setForm({});
    load();
  }

  const posted = records.filter(r => r.post_url);

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans">
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center gap-4">
        <a href="/Dashboard" className="text-gray-500 hover:text-white text-sm">← Dashboard</a>
        <div className="font-bold text-white text-lg">📊 Performance Analytics</div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">

        {/* Aggregate KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "Total Views", value: totalViews.toLocaleString() },
            { label: "Total Engagements", value: totalEngagements.toLocaleString() },
            { label: "Avg ER%", value: `${avgER}%` },
            { label: "Total EMV", value: `$${Number(totalEMV.toFixed(0)).toLocaleString()}` },
            { label: "Total Spend", value: `$${totalSpend.toLocaleString()}` },
            { label: "Est. ROAS", value: roas === "—" ? "—" : `${roas}x` },
          ].map(k => (
            <div key={k.label} className="bg-gray-900 rounded-xl p-4 border border-gray-800 text-center">
              <div className="text-gray-400 text-xs mb-1">{k.label}</div>
              <div className="text-xl font-bold text-white">{k.value}</div>
            </div>
          ))}
        </div>

        {/* Per-creator performance */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <div className="flex justify-between items-center mb-4">
            <div className="text-gray-300 font-semibold text-sm uppercase tracking-wide">Per-Creator Performance</div>
            <div className="text-gray-500 text-xs">EMV = earned media value (estimated)</div>
          </div>

          {loading ? <div className="text-gray-500 text-sm py-4">Loading...</div> : records.length === 0 ? (
            <div className="text-gray-500 text-sm py-8 text-center">No campaign data yet. Add creators to campaigns and log their metrics.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-gray-500 text-xs border-b border-gray-800">
                    <th className="text-left py-2 pr-4">Creator</th>
                    <th className="text-left py-2 pr-4">Views</th>
                    <th className="text-left py-2 pr-4">Engagements</th>
                    <th className="text-left py-2 pr-4">ER%</th>
                    <th className="text-left py-2 pr-4">EMV ($)</th>
                    <th className="text-left py-2 pr-4">CPE ($)</th>
                    <th className="text-left py-2 pr-4">CPV ($)</th>
                    <th className="text-left py-2">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {records.map(r => {
                    const c = getCreator(r.creator_id);
                    const m = calcMetrics(r);
                    const isEditing = editId === r.id;
                    return (
                      <tr key={r.id} className="border-b border-gray-800/50 hover:bg-gray-800/20">
                        <td className="py-2 pr-4 text-white font-medium">@{c.handle || r.creator_id?.slice(0,8) || "—"}</td>
                        {isEditing ? (
                          <>
                            {["views","likes","comments","shares","saves"].map(field => (
                              <td key={field} className="py-1 pr-2">
                                <input type="number" placeholder={field} value={form[field] || ""}
                                  onChange={e => setForm(p => ({...p, [field]: Number(e.target.value)}))}
                                  className="w-20 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white text-xs" />
                              </td>
                            ))}
                            <td className="py-1 pr-2">
                              <input type="number" placeholder="rate USD" value={form.agreed_rate_usd || ""}
                                onChange={e => setForm(p => ({...p, agreed_rate_usd: Number(e.target.value)}))}
                                className="w-20 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white text-xs" />
                            </td>
                            <td className="py-1">
                              <button onClick={saveMetrics} className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded">Save</button>
                            </td>
                          </>
                        ) : (
                          <>
                            <td className="py-2 pr-4 text-gray-300">{r.views?.toLocaleString() || "—"}</td>
                            <td className="py-2 pr-4 text-gray-300">{m.totalEngagements || "—"}</td>
                            <td className="py-2 pr-4 text-gray-300">{m.er ? `${m.er}%` : "—"}</td>
                            <td className="py-2 pr-4 text-green-400">${m.emv}</td>
                            <td className="py-2 pr-4 text-gray-300">{m.cpe ? `$${m.cpe}` : "—"}</td>
                            <td className="py-2 pr-4 text-gray-300">{m.cpv ? `$${m.cpv}` : "—"}</td>
                            <td className="py-2">
                              <button onClick={() => { setEditId(r.id); setForm({ ...r }); }}
                                className="text-xs bg-gray-800 hover:bg-gray-700 text-white px-2 py-1 rounded">Log</button>
                            </td>
                          </>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* EMV explanation */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
          <div className="text-gray-400 text-xs font-semibold mb-3 uppercase tracking-wide">📐 Metrics Methodology</div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs text-gray-400">
            <div><span className="text-white font-medium">ER%</span> = (Likes + Comments + Shares + Saves) / Views × 100</div>
            <div><span className="text-white font-medium">EMV</span> = Engagements × $0.15 + Views × $0.01 (industry standard estimate)</div>
            <div><span className="text-white font-medium">CPE</span> = Spend / Total Engagements</div>
            <div><span className="text-white font-medium">CPV</span> = Spend / Total Views</div>
            <div><span className="text-white font-medium">ROAS</span> = Total EMV / Total Spend</div>
          </div>
        </div>

      </div>
    </div>
  );
}
