import { useState } from "react";

const DISCOVERY_PROFILES = [
  {
    tier: "Micro",
    platform: "Instagram",
    followerRange: "15K–45K",
    engagementBenchmark: "3.5–6%",
    contentStyle: "Aesthetic gym content, GRWM fitness, smoothie/nutrition prep, transformation stories",
    themes: ["Gym day-in-the-life", "Protein recipe tutorials", "Workout motivation Reels", "Product unboxing/review"],
    audienceFit: "UK women 22–35, gym-goers, health-conscious",
    redFlags: ["ER below 1.5%", "Sudden follower spikes", "Comments are generic emojis only", "Follower:Following ratio under 0.5"],
    rateRange: "£200–£500/post",
    icScoreTarget: "70–85",
  },
  {
    tier: "Micro",
    platform: "TikTok",
    followerRange: "20K–80K",
    engagementBenchmark: "4–8%",
    contentStyle: "Short-form workout POVs, diet/supplement reviews, fitness challenges, #WhatIEatInADay",
    themes: ["#GymTok content", "Supplement taste tests", "Morning routine with protein", "Fitness transformation TikToks"],
    audienceFit: "UK women 20–34, fitness beginners to intermediate",
    redFlags: ["Views massively lower than followers", "All videos have identical, low-quality comments", "No original audio or creativity", "Inactive for 30+ days"],
    rateRange: "£180–£550/post",
    icScoreTarget: "68–83",
  },
  {
    tier: "Nano",
    platform: "Instagram",
    followerRange: "3K–9K",
    engagementBenchmark: "5–10%",
    contentStyle: "Authentic, unpolished fitness journeys, real product reviews, relatable health content",
    themes: ["Honest supplement reviews", "Gym beginners journey", "Home workout content", "Real body positivity fitness"],
    audienceFit: "Highly engaged niche UK fitness community, strong purchase intent",
    redFlags: ["ER under 3%", "No authentic comments or saves", "Content frequency under 1x/week", "No clear niche or identity"],
    rateRange: "£60–£150/post",
    icScoreTarget: "65–80",
  },
  {
    tier: "Nano",
    platform: "TikTok",
    followerRange: "2K–8K",
    engagementBenchmark: "6–12%",
    contentStyle: "Raw, authentic TikToks — real gym sessions, honest supplement thoughts, daily health routines",
    themes: ["First impressions of supplements", "Budget fitness tips", "Real workout videos (no heavy editing)", "Health journeys"],
    audienceFit: "UK women 18–30, fitness-curious and health-aware",
    redFlags: ["Inconsistent posting (gaps of 2+ weeks)", "Zero shares on any video", "All videos under 500 views despite 5K followers"],
    rateRange: "£50–£130/post",
    icScoreTarget: "60–78",
  },
];

export default function Discovery() {
  const [activeIdx, setActiveIdx] = useState(0);
  const [vetForm, setVetForm] = useState({ handle: "", followers: "", er: "", avgViews: "", niche: "", location: "", postFreq: "" });
  const [score, setScore] = useState(null);

  function calcScore() {
    const followers = Number(vetForm.followers);
    const er = Number(vetForm.er);
    const avgViews = Number(vetForm.avgViews);
    const niche = vetForm.niche.toLowerCase();
    const location = vetForm.location.toLowerCase();

    let eqScore = 0, nfScore = 0, aaScore = 0, ccScore = 0, bsScore = 0;

    // Engagement Quality (0-25)
    if (er >= 6) eqScore = 25;
    else if (er >= 4) eqScore = 20;
    else if (er >= 2.5) eqScore = 15;
    else if (er >= 1.5) eqScore = 8;
    else eqScore = 3;

    // Niche Fit (0-25)
    const fitnessKeywords = ["fitness", "gym", "workout", "protein", "health", "nutrition", "wellness", "supplement", "sport", "training"];
    const matches = fitnessKeywords.filter(k => niche.includes(k)).length;
    nfScore = Math.min(25, matches * 6 + 7);

    // Audience Authenticity (0-20) — proxy via ER vs follower count
    if (followers < 10000 && er >= 5) aaScore = 20;
    else if (followers < 50000 && er >= 3.5) aaScore = 16;
    else if (er >= 2) aaScore = 12;
    else aaScore = 6;

    // Content Consistency (0-15)
    const freq = Number(vetForm.postFreq);
    if (freq >= 4) ccScore = 15;
    else if (freq >= 2) ccScore = 10;
    else if (freq >= 1) ccScore = 6;
    else ccScore = 2;

    // Brand Safety (0-15) — location bonus
    bsScore = location.includes("uk") || location.includes("united kingdom") ? 15 : 10;

    const total = eqScore + nfScore + aaScore + ccScore + bsScore;
    setScore({ total, eqScore, nfScore, aaScore, ccScore, bsScore });
  }

  const p = DISCOVERY_PROFILES[activeIdx];

  return (
    <div className="min-h-screen bg-gray-950 text-white font-sans">
      <div className="bg-gray-900 border-b border-gray-800 px-6 py-4 flex items-center gap-4">
        <a href="/Dashboard" className="text-gray-500 hover:text-white text-sm">← Dashboard</a>
        <div className="font-bold text-white text-lg">🔍 Discovery & Vetting</div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-6 space-y-6">

        {/* Profile tabs */}
        <div className="flex flex-wrap gap-2">
          {DISCOVERY_PROFILES.map((p, i) => (
            <button key={i} onClick={() => setActiveIdx(i)}
              className={`text-xs px-3 py-2 rounded-full font-medium transition ${activeIdx === i ? "bg-emerald-600 text-white" : "bg-gray-800 text-gray-400 hover:bg-gray-700"}`}>
              {p.tier} · {p.platform}
            </button>
          ))}
        </div>

        {/* Ideal Creator Profile */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="flex items-center gap-3 mb-5">
            <div className={`px-3 py-1 rounded-full text-xs font-bold ${p.tier === "Micro" ? "bg-blue-900 text-blue-300" : "bg-purple-900 text-purple-300"}`}>{p.tier}</div>
            <div className={`px-3 py-1 rounded-full text-xs font-bold ${p.platform === "Instagram" ? "bg-pink-900 text-pink-300" : "bg-cyan-900 text-cyan-300"}`}>{p.platform}</div>
            <div className="text-gray-500 text-xs">Ideal IC Score Target: <span className="text-white font-bold">{p.icScoreTarget}</span></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="text-gray-500 text-xs mb-1">Follower Range</div>
                <div className="text-white font-bold text-lg">{p.followerRange}</div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="text-gray-500 text-xs mb-1">Engagement Benchmark</div>
                <div className="text-green-400 font-bold text-lg">{p.engagementBenchmark}</div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="text-gray-500 text-xs mb-1">Rate Range</div>
                <div className="text-yellow-400 font-bold">{p.rateRange}</div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="text-gray-500 text-xs mb-1">Audience Fit</div>
                <div className="text-white text-sm">{p.audienceFit}</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="text-gray-500 text-xs mb-2">Content Style</div>
                <div className="text-gray-200 text-sm">{p.contentStyle}</div>
              </div>
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="text-gray-500 text-xs mb-2">Content Themes to Look For</div>
                <div className="space-y-1">
                  {p.themes.map((t, i) => <div key={i} className="text-gray-300 text-sm">✓ {t}</div>)}
                </div>
              </div>
              <div className="bg-red-950/40 border border-red-900/50 rounded-lg p-4">
                <div className="text-red-400 text-xs mb-2 font-semibold">🚩 Red Flags — Reject If:</div>
                <div className="space-y-1">
                  {p.redFlags.map((r, i) => <div key={i} className="text-red-300 text-sm">• {r}</div>)}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* IC Score Calculator */}
        <div className="bg-gray-900 rounded-xl border border-gray-800 p-6">
          <div className="font-semibold text-white mb-1">🧮 IC Score Calculator</div>
          <div className="text-gray-500 text-xs mb-5">Enter a creator's profile data to generate their IC Score (0–100)</div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
            {[
              { label: "Handle", key: "handle", placeholder: "@handle" },
              { label: "Followers", key: "followers", placeholder: "e.g. 25000" },
              { label: "Engagement Rate (%)", key: "er", placeholder: "e.g. 4.2" },
              { label: "Avg Views", key: "avgViews", placeholder: "e.g. 8000" },
              { label: "Niche Keywords", key: "niche", placeholder: "fitness, protein, gym..." },
              { label: "Location", key: "location", placeholder: "UK / London" },
              { label: "Posts/Week", key: "postFreq", placeholder: "e.g. 3" },
            ].map(f => (
              <div key={f.key}>
                <label className="text-gray-400 text-xs block mb-1">{f.label}</label>
                <input value={vetForm[f.key]} onChange={e => setVetForm(p => ({...p, [f.key]: e.target.value}))}
                  placeholder={f.placeholder}
                  className="w-full bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-white text-sm focus:outline-none focus:border-emerald-500" />
              </div>
            ))}
          </div>

          <button onClick={calcScore} className="bg-emerald-600 hover:bg-emerald-500 text-white px-6 py-2.5 rounded-lg font-medium text-sm transition">
            Calculate IC Score
          </button>

          {score && (
            <div className="mt-5 bg-gray-800 rounded-xl p-5">
              <div className="flex items-center gap-4 mb-4">
                <div className={`text-4xl font-black ${score.total >= 75 ? "text-green-400" : score.total >= 55 ? "text-yellow-400" : "text-red-400"}`}>
                  {score.total}
                </div>
                <div>
                  <div className="text-white font-bold">{vetForm.handle || "Creator"} — IC Score</div>
                  <div className={`text-sm font-medium ${score.total >= 75 ? "text-green-400" : score.total >= 55 ? "text-yellow-400" : "text-red-400"}`}>
                    {score.total >= 75 ? "✅ Strong fit — proceed to outreach" : score.total >= 55 ? "⚠️ Borderline — review manually" : "❌ Below threshold — do not activate"}
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                {[
                  { label: "Engagement Quality", score: score.eqScore, max: 25 },
                  { label: "Niche Fit", score: score.nfScore, max: 25 },
                  { label: "Audience Authenticity", score: score.aaScore, max: 20 },
                  { label: "Content Consistency", score: score.ccScore, max: 15 },
                  { label: "Brand Safety", score: score.bsScore, max: 15 },
                ].map(s => (
                  <div key={s.label} className="bg-gray-900 rounded-lg p-3 text-center">
                    <div className="text-gray-400 text-xs mb-1">{s.label}</div>
                    <div className="font-bold text-white">{s.score}<span className="text-gray-600">/{s.max}</span></div>
                    <div className="w-full bg-gray-700 rounded-full h-1.5 mt-1">
                      <div className="bg-emerald-500 h-1.5 rounded-full" style={{width: `${(s.score/s.max)*100}%`}}></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
