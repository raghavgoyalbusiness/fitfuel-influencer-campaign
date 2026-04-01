import { useState, useEffect } from "react";
import { OutreachTemplate } from "@/api/entities";

const PLATFORMS = ["Instagram DM", "TikTok DM", "Email"];
const TIERS = ["Nano", "Micro", "Mid-tier", "All"];

export default function Outreach() {
  const [templates, setTemplates] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", platform: "Instagram DM", creator_tier: "Micro", subject_line: "", body: "", follow_up_body: "", brand: "FitFuel" });
  const [editId, setEditId] = useState(null);

  useEffect(() => { load(); }, []);

  async function load() {
    setLoading(true);
    const data = await OutreachTemplate.list();
    setTemplates(data);
    if (data.length > 0 && !selected) setSelected(data[0]);
    setLoading(false);
  }

  function copy(text, key) {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  }

  async function save() {
    if (editId) await OutreachTemplate.update(editId, form);
    else await OutreachTemplate.create(form);
    setShowForm(false);
    setEditId(null);
    setForm({ name: "", platform: "Instagram DM", creator_tier: "Micro", subject_line: "", body: "", follow_up_body: "", brand: "FitFuel" });
    load();
  }

  const platformIcon = { "Instagram DM": "📸", "TikTok DM": "🎵", "Email": "✉️" };

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans">
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a href="/Dashboard" className="text-gray-500 hover:text-white text-sm">← Dashboard</a>
          <div className="font-bold text-white text-lg">✉️ Outreach Templates</div>
        </div>
        <button onClick={() => { setForm({ name: "", platform: "Instagram DM", creator_tier: "Micro", subject_line: "", body: "", follow_up_body: "", brand: "FitFuel" }); setEditId(null); setShowForm(true); }}
          className="bg-emerald-600 hover:bg-emerald-500 text-white text-sm px-4 py-2 rounded-lg transition font-medium">
          + New Template
        </button>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6 flex gap-6">
        {/* Sidebar */}
        <div className="w-64 flex-shrink-0 space-y-2">
          {loading ? <div className="text-gray-500 text-sm">Loading...</div> : templates.map(t => (
            <button key={t.id} onClick={() => setSelected(t)}
              className={`w-full text-left px-4 py-3 rounded-xl border transition ${selected?.id === t.id ? "bg-emerald-900/40 border-emerald-700" : "bg-gray-900 border-gray-800 hover:border-gray-600"}`}>
              <div className="text-sm font-medium text-white">{platformIcon[t.platform]} {t.name}</div>
              <div className="text-xs text-gray-500 mt-0.5">{t.creator_tier} · {t.platform}</div>
            </button>
          ))}
        </div>

        {/* Main panel */}
        {selected && (
          <div className="flex-1 space-y-5">
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="font-bold text-white text-lg">{selected.name}</div>
                  <div className="text-gray-500 text-xs mt-0.5">{selected.creator_tier} tier · {selected.platform}</div>
                </div>
                <button onClick={() => { setForm({ ...selected }); setEditId(selected.id); setShowForm(true); }}
                  className="text-xs bg-gray-800 hover:bg-gray-700 text-white px-3 py-1.5 rounded-lg transition">Edit</button>
              </div>

              {selected.subject_line && (
                <div className="mb-4">
                  <div className="text-gray-500 text-xs mb-1 uppercase tracking-wide">Subject Line</div>
                  <div className="bg-gray-800 rounded-lg p-3 text-sm text-white flex justify-between items-start gap-3">
                    <span>{selected.subject_line}</span>
                    <button onClick={() => copy(selected.subject_line, "subject")}
                      className={`text-xs flex-shrink-0 px-2 py-1 rounded transition ${copied === "subject" ? "bg-green-700 text-white" : "bg-gray-700 text-gray-400 hover:text-white"}`}>
                      {copied === "subject" ? "Copied!" : "Copy"}
                    </button>
                  </div>
                </div>
              )}

              <div className="mb-4">
                <div className="flex items-center justify-between mb-1">
                  <div className="text-gray-500 text-xs uppercase tracking-wide">Initial Outreach</div>
                  <button onClick={() => copy(selected.body, "body")}
                    className={`text-xs px-2 py-1 rounded transition ${copied === "body" ? "bg-green-700 text-white" : "bg-gray-700 text-gray-400 hover:text-white"}`}>
                    {copied === "body" ? "✓ Copied!" : "Copy"}
                  </button>
                </div>
                <div className="bg-gray-800 rounded-lg p-4 text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">{selected.body}</div>
              </div>

              {selected.follow_up_body && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <div className="text-gray-500 text-xs uppercase tracking-wide">Follow-up Message</div>
                    <button onClick={() => copy(selected.follow_up_body, "followup")}
                      className={`text-xs px-2 py-1 rounded transition ${copied === "followup" ? "bg-green-700 text-white" : "bg-gray-700 text-gray-400 hover:text-white"}`}>
                      {copied === "followup" ? "✓ Copied!" : "Copy"}
                    </button>
                  </div>
                  <div className="bg-gray-800 rounded-lg p-4 text-sm text-gray-200 whitespace-pre-wrap leading-relaxed">{selected.follow_up_body}</div>
                </div>
              )}
            </div>

            {/* Tips */}
            <div className="bg-gray-900 rounded-xl border border-gray-800 p-5">
              <div className="text-gray-400 text-xs font-semibold mb-3 uppercase tracking-wide">💡 Outreach Tips</div>
              <ul className="text-gray-400 text-sm space-y-2">
                <li>• Replace <span className="text-yellow-400">[First Name]</span> with the creator's actual name</li>
                <li>• Reference a <span className="text-yellow-400">specific post</span> to show you've done your research</li>
                <li>• Follow up after <span className="text-yellow-400">5–7 days</span> if no response</li>
                <li>• DMs work best <span className="text-yellow-400">Tue–Thu, 10am–2pm</span> UK time</li>
                <li>• Keep DMs under <span className="text-yellow-400">150 words</span> — brevity wins</li>
              </ul>
            </div>
          </div>
        )}
      </div>

      {/* Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-xl max-h-[90vh] overflow-y-auto p-6">
            <div className="flex justify-between items-center mb-5">
              <div className="font-bold text-white text-lg">{editId ? "Edit Template" : "New Template"}</div>
              <button onClick={() => setShowForm(false)} className="text-gray-500 hover:text-white text-xl">&times;</button>
            </div>
            <div className="space-y-3 text-sm">
              {[{ label: "Template Name", key: "name" }, { label: "Subject Line (email only)", key: "subject_line" }].map(f => (
                <div key={f.key}>
                  <label className="text-gray-400 block mb-1 text-xs">{f.label}</label>
                  <input value={form[f.key] || ""} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500" />
                </div>
              ))}
              {[{ label: "Platform", key: "platform", opts: PLATFORMS }, { label: "Creator Tier", key: "creator_tier", opts: TIERS }].map(f => (
                <div key={f.key}>
                  <label className="text-gray-400 block mb-1 text-xs">{f.label}</label>
                  <select value={form[f.key]} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500">
                    {f.opts.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
              {[{ label: "Initial Outreach Body", key: "body" }, { label: "Follow-up Body", key: "follow_up_body" }].map(f => (
                <div key={f.key}>
                  <label className="text-gray-400 block mb-1 text-xs">{f.label}</label>
                  <textarea value={form[f.key] || ""} rows={6} onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-emerald-500 resize-none" />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={save} className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-2.5 rounded-lg font-medium transition">Save</button>
              <button onClick={() => setShowForm(false)} className="flex-1 bg-gray-800 hover:bg-gray-700 text-white py-2.5 rounded-lg transition">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
