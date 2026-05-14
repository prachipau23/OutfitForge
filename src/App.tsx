import { useState, useRef, useCallback } from "react";

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&family=DM+Mono:wght@400;500&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --bg: #0a0a0a; --surface: #111; --surface2: #1a1a1a; --border: #2a2a2a;
    --accent: #e8ff47; --text: #f0f0f0; --muted: #666;
    --success: #4ade80; --error: #f87171;
  }
  body { background: var(--bg); color: var(--text); font-family: 'DM Sans', sans-serif; }
  .app { min-height: 100vh; background: var(--bg);
    background-image: radial-gradient(ellipse at 20% 0%, #1a1a00 0%, transparent 60%),
                      radial-gradient(ellipse at 80% 100%, #1a0a00 0%, transparent 60%); }
  .header { border-bottom: 1px solid var(--border); padding: 18px 36px;
    display: flex; align-items: center; justify-content: space-between;
    position: sticky; top: 0; background: rgba(10,10,10,0.95);
    backdrop-filter: blur(14px); z-index: 100; }
  .logo { display: flex; align-items: center; gap: 12px; }
  .logo-mark { width: 34px; height: 34px; background: var(--accent);
    display: flex; align-items: center; justify-content: center;
    font-family: 'Bebas Neue', sans-serif; font-size: 16px; color: #000;
    clip-path: polygon(0 0, 85% 0, 100% 15%, 100% 100%, 15% 100%, 0 85%); }
  .logo-text { font-family: 'Bebas Neue', sans-serif; font-size: 20px; letter-spacing: 3px; }
  .logo-sub { font-size: 9px; color: var(--muted); letter-spacing: 2px; text-transform: uppercase; margin-top: -3px; }
  .conn-badge { display: flex; align-items: center; gap: 7px; padding: 7px 13px;
    background: var(--surface2); border: 1px solid var(--border);
    border-radius: 6px; font-size: 11px; color: var(--muted); font-family: 'DM Mono', monospace; }
  .conn-dot { width: 6px; height: 6px; border-radius: 50%; animation: blink 2s infinite; }
  @keyframes blink { 0%,100%{opacity:1} 50%{opacity:.3} }
  .main { display: grid; grid-template-columns: 360px 1fr; min-height: calc(100vh - 61px); }
  .sidebar { border-right: 1px solid var(--border); padding: 22px 18px;
    display: flex; flex-direction: column; gap: 18px;
    overflow-y: auto; max-height: calc(100vh - 61px); }
  .api-box { border-radius: 8px; padding: 14px;
    border: 1px solid rgba(232,255,71,0.2); background: rgba(232,255,71,0.03); }
  .api-box-title { font-size: 10px; font-weight: 700; letter-spacing: 2px;
    text-transform: uppercase; margin-bottom: 10px; color: var(--accent); }
  .api-hint { font-size: 10px; color: var(--muted); line-height: 1.6; margin-top: 7px; }
  .api-hint a { color: var(--accent); text-decoration: none; }
  .inp { background: var(--surface2); border: 1px solid var(--border);
    color: var(--text); padding: 9px 12px; border-radius: 6px;
    font-family: 'DM Mono', monospace; font-size: 11px; width: 100%; outline: none;
    transition: border-color 0.2s; }
  .inp:focus { border-color: var(--accent); }
  .sec { font-size: 10px; font-weight: 600; letter-spacing: 3px; text-transform: uppercase;
    color: var(--muted); margin-bottom: 8px; display: flex; align-items: center; gap: 8px; }
  .sec::after { content:''; flex:1; height:1px; background: var(--border); }
  .drop { border: 1.5px dashed var(--border); border-radius: 8px; padding: 18px 12px;
    text-align: center; cursor: pointer; transition: all 0.2s; background: var(--surface); }
  .drop:hover, .drop.over { border-color: var(--accent); background: rgba(232,255,71,0.03); }
  .drop-icon { font-size: 22px; margin-bottom: 5px; }
  .drop-title { font-size: 11px; font-weight: 600; margin-bottom: 2px; }
  .drop-sub { font-size: 10px; color: var(--muted); }
  .thumbs { display: grid; grid-template-columns: repeat(3,1fr); gap: 4px; margin-top: 7px; }
  .thumb { aspect-ratio:1; border-radius:4px; overflow:hidden; background:var(--surface2);
    position:relative; border:1px solid var(--border); }
  .thumb img { width:100%; height:100%; object-fit:cover; }
  .thumb-x { position:absolute; top:2px; right:2px; background:rgba(0,0,0,.75); border:none;
    color:#fff; width:15px; height:15px; border-radius:50%; cursor:pointer; font-size:8px;
    display:flex; align-items:center; justify-content:center; opacity:0; transition:opacity .15s; }
  .thumb:hover .thumb-x { opacity:1; }
  .thumb-lbl { position:absolute; bottom:0; left:0; right:0;
    background:linear-gradient(transparent,rgba(0,0,0,.8));
    font-size:7px; color:#fff; padding:3px; overflow:hidden; white-space:nowrap; text-overflow:ellipsis; }
  .rtabs { display:flex; gap:3px; flex-wrap:wrap; margin-bottom:7px; }
  .rtab { padding:3px 8px; border-radius:4px; font-size:10px; cursor:pointer;
    border:1px solid var(--border); background:var(--surface); color:var(--muted); transition:all .15s; }
  .rtab.on { background:var(--accent); color:#000; border-color:var(--accent); font-weight:700; }
  .sel { background:var(--surface2); border:1px solid var(--border); color:var(--text);
    padding:7px 10px; border-radius:6px; font-size:11px; width:100%; outline:none; }
  .cnt { display:flex; gap:4px; }
  .cnt-btn { flex:1; padding:7px; background:var(--surface2); border:1px solid var(--border);
    color:var(--text); border-radius:5px; cursor:pointer; font-size:11px; text-align:center; transition:all .15s; }
  .cnt-btn.on { background:var(--accent); color:#000; border-color:var(--accent); font-weight:700; }
  .gen { width:100%; padding:12px; border:none; border-radius:8px; cursor:pointer;
    font-family:'Bebas Neue',sans-serif; font-size:18px; letter-spacing:3px;
    background:var(--accent); color:#000; transition:all .2s;
    display:flex; align-items:center; justify-content:center; gap:8px; }
  .gen:hover:not(:disabled) { transform:translateY(-1px); filter:brightness(1.1); }
  .gen:disabled { opacity:.3; cursor:not-allowed; transform:none; }
  .right { display:flex; flex-direction:column; overflow:hidden; }
  .ptabs { border-bottom:1px solid var(--border); display:flex; padding:0 24px; }
  .ptab { padding:13px 16px; font-size:10px; font-weight:700; letter-spacing:1px; text-transform:uppercase;
    cursor:pointer; color:var(--muted); border-bottom:2px solid transparent; transition:all .2s;
    display:flex; align-items:center; gap:6px; }
  .ptab.on { color:var(--accent); border-bottom-color:var(--accent); }
  .tcnt { background:var(--surface2); color:var(--muted); padding:2px 6px; border-radius:8px; font-size:9px; }
  .ptab.on .tcnt { background:rgba(232,255,71,.15); color:var(--accent); }
  .ppanel { padding:22px 24px; flex:1; overflow-y:auto; }
  .pblock { background:var(--surface); border:1px solid var(--border); border-radius:8px; overflow:hidden; margin-bottom:12px; }
  .pbhdr { padding:8px 12px; background:var(--surface2); border-bottom:1px solid var(--border);
    font-size:9px; font-weight:700; letter-spacing:2px; text-transform:uppercase; color:var(--muted);
    display:flex; align-items:center; gap:6px; }
  .pbdot { width:6px; height:6px; border-radius:50%; }
  .pbtxt { padding:10px 12px; font-family:'DM Mono',monospace; font-size:10px; color:var(--text); line-height:1.7; white-space:pre-wrap; }
  .gpanel { padding:22px 24px; flex:1; overflow-y:auto; }
  .gempty { display:flex; flex-direction:column; align-items:center; justify-content:center;
    height:380px; color:var(--muted); text-align:center; gap:12px; }
  .gempty-icon { font-size:48px; opacity:.2; }
  .gempty-title { font-family:'Bebas Neue',sans-serif; font-size:24px; letter-spacing:2px; }
  .gempty-sub { font-size:11px; line-height:1.6; max-width:260px; }
  .ogroup { margin-bottom:32px; }
  .ghdr { display:flex; align-items:center; justify-content:space-between;
    margin-bottom:12px; padding-bottom:10px; border-bottom:1px solid var(--border); }
  .gname { font-family:'Bebas Neue',sans-serif; font-size:17px; letter-spacing:2px; }
  .gmeta { font-size:9px; color:var(--muted); font-family:'DM Mono',monospace; }
  .oref { width:40px; height:40px; border-radius:4px; object-fit:cover; border:1px solid var(--border); }
  .igrid { display:grid; grid-template-columns:repeat(auto-fill,minmax(190px,1fr)); gap:8px; }
  .icard { background:var(--surface); border:1px solid var(--border); border-radius:8px; overflow:hidden; transition:all .2s; }
  .icard:hover { border-color:var(--accent); transform:translateY(-1px); }
  .icard img { width:100%; aspect-ratio:3/4; object-fit:cover; display:block; }
  .ifoot { padding:8px 10px; display:flex; align-items:center; justify-content:space-between; }
  .iidx { font-family:'DM Mono',monospace; font-size:10px; color:var(--muted); }
  .dlbtn { background:var(--surface2); border:1px solid var(--border); color:var(--text);
    padding:4px 8px; border-radius:4px; font-size:10px; cursor:pointer; transition:all .15s; }
  .dlbtn:hover { background:var(--accent); color:#000; border-color:var(--accent); }
  .ecard { background:rgba(248,113,113,.05); border:1px solid rgba(248,113,113,.2);
    border-radius:8px; padding:12px; aspect-ratio:3/4; display:flex; flex-direction:column;
    align-items:center; justify-content:center; gap:6px; text-align:center; }
  .etxt { font-size:10px; color:var(--error); line-height:1.5; }
  .retry { background:rgba(248,113,113,.1); border:1px solid rgba(248,113,113,.2);
    color:var(--error); padding:4px 10px; border-radius:4px; font-size:10px; cursor:pointer; }
  .lcard { background:var(--surface); border:1px solid var(--border); border-radius:8px;
    aspect-ratio:3/4; display:flex; flex-direction:column; align-items:center;
    justify-content:center; gap:8px; }
  .ltxt { font-size:10px; color:var(--muted); font-family:'DM Mono',monospace; text-align:center; padding:0 10px; }
  .sbar { border-top:1px solid var(--border); padding:8px 24px; display:flex; align-items:center;
    gap:14px; font-size:10px; font-family:'DM Mono',monospace; background:var(--surface); }
  .si { display:flex; align-items:center; gap:4px; color:var(--muted); }
  .sv { color:var(--text); font-weight:500; margin-left:3px; }
  .sv.ok { color:var(--success); } .sv.er { color:var(--error); }
  .pw { flex:1; height:3px; background:var(--border); border-radius:2px; overflow:hidden; }
  .pb { height:100%; background:var(--accent); border-radius:2px; transition:width .4s; }
  .spin { width:12px; height:12px; border:2px solid rgba(232,255,71,.2);
    border-top-color:var(--accent); border-radius:50%; animation:sp .7s linear infinite; display:inline-block; }
  .spin-lg { width:26px; height:26px; border:3px solid rgba(232,255,71,.12);
    border-top-color:var(--accent); border-radius:50%; animation:sp .7s linear infinite; }
  @keyframes sp { to{transform:rotate(360deg)} }
  .tag { display:inline-flex; align-items:center; padding:2px 6px; border-radius:4px;
    font-size:9px; font-weight:700; letter-spacing:1px; text-transform:uppercase; }
  .tg { background:rgba(74,222,128,.1); color:var(--success); border:1px solid rgba(74,222,128,.2); }
  .tr { background:rgba(248,113,113,.1); color:var(--error); border:1px solid rgba(248,113,113,.2); }
  .ty { background:rgba(232,255,71,.1); color:var(--accent); border:1px solid rgba(232,255,71,.2); }
  .div { height:1px; background:var(--border); }
  .bdl { background:var(--surface2); border:1px solid var(--border); color:var(--text);
    padding:6px 12px; border-radius:6px; font-size:10px; cursor:pointer; transition:all .15s; }
  .bdl:hover { border-color:var(--accent); color:var(--accent); }
  .ns { -ms-overflow-style:none; scrollbar-width:none; }
  .ns::-webkit-scrollbar { display:none; }
  .fld { display:flex; flex-direction:column; gap:5px; }
  .flbl { font-size:9px; color:var(--muted); letter-spacing:.5px; text-transform:uppercase; }
`;

const REF_CATS = ["Model", "Background", "Pose", "Lighting", "Vibe"];
const RATIOS = [
  { label: "Portrait 3:4", v: "3:4" },
  { label: "Portrait 9:16", v: "9:16" },
  { label: "Square 1:1", v: "1:1" },
  { label: "Landscape 16:9", v: "16:9" },
];
const PRESETS = [
  { label: "Editorial / Campaign", v: "editorial" },
  { label: "E-commerce Clean", v: "ecommerce" },
  { label: "Studio Minimal", v: "studio" },
  { label: "Lifestyle / Street", v: "lifestyle" },
  { label: "Luxury / High Fashion", v: "luxury" },
];
const STYLE_MAP = {
  editorial: "high-fashion editorial magazine spread, dramatic lighting, cinematic composition",
  ecommerce: "clean e-commerce product photography, soft studio lighting, neutral background",
  studio: "minimalist studio photography, controlled lighting, pure background, focus on garment",
  lifestyle: "lifestyle street photography, natural light, urban or outdoor setting",
  luxury: "luxury fashion campaign, aspirational aesthetic, rich textures, premium brand feel",
};

function buildPrompt(stylePreset, refs) {
  const refLines = REF_CATS.filter(c => refs[c]?.length > 0)
    .map(c => `- ${c}: match the ${c.toLowerCase()} reference image`).join("\n");
  return {
    outfit_lock: `OUTFIT PRESERVATION — DO NOT CHANGE ANYTHING:
The outfit in the first image must appear EXACTLY as shown — same design, same color, same pattern, same texture, same fabric, same collar, neckline, sleeves, cuffs, buttons, zippers, pockets, stitching, pleats, seams, embroidery, lining, hemline and edges. Do NOT alter, simplify, redesign or hallucinate any part of the garment. Product accuracy is the #1 priority.`,
    creative: `CREATIVE DIRECTION:
Style: ${STYLE_MAP[stylePreset] || STYLE_MAP.editorial}
${refLines || "Apply a clean professional fashion photography aesthetic."}
Change only: model, pose, background, lighting, camera angle, and vibe.`,
    negative: `DO NOT:
- Change the outfit design, color, pattern or fabric
- Add logos or branding not on the original outfit
- Show a different garment or alter fit beyond natural pose change
- Generate blurry, low-quality or unrealistic output
- Crop out any part of the outfit`,
    output: `OUTPUT: Full body or 3/4 shot, photorealistic, commercially usable fashion photography, high resolution, professional lighting.`,
  };
}

// ── IMAGE GENERATION API ─────────────────────────────────────────────────────

// AI models require public URLs, not base64. We use ImgBB to securely host them.
async function uploadToImgBB(base64, apiKey) {
  const formData = new FormData();
  formData.append("image", base64);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok || !data.success) {
    throw new Error(data.error?.message || "Failed to upload image to ImgBB");
  }
  return data.data.url; // Returns a true public URL
}

async function generateImage(apiKey, outfit, refs, stylePreset, aspectRatio, onStatus) {
  const p = buildPrompt(stylePreset, refs);
  const fullPrompt = [
    "FIRST IMAGE IS THE OUTFIT — PRESERVE IT EXACTLY:",
    p.outfit_lock, p.creative, p.negative, p.output
  ].join("\n\n");

  // Build image_input: Using the hosted URLs from ImgBB
  const imageInputs = [outfit.hostedUrl];
  let count = 0;
  for (const cat of REF_CATS) {
    if (refs[cat]?.length > 0 && refs[cat][0].hostedUrl && count < 9) {
      imageInputs.push(refs[cat][0].hostedUrl);
      count++;
    }
  }

  onStatus("Submitting task...");

  const createRes = await fetch("https://api.kie.ai/api/v1/jobs/createTask", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "nano-banana-2",
      input: {
        prompt: fullPrompt,
        image_input: imageInputs,
        aspect_ratio: aspectRatio,
        resolution: "1K",
        output_format: "png",
      },
    }),
  });

  const createData = await createRes.json();
  
  // Extract taskId securely
  const taskId =
    createData?.data?.taskId ||
    createData?.data?.task_id ||
    createData?.taskId ||
    createData?.task_id;

  if (!taskId) {
    throw new Error(createData?.msg || createData?.message || `API Error: ${JSON.stringify(createData).slice(0, 100)}`);
  }

  onStatus("Queued — generating...");

  // Poll for result
  for (let i = 0; i < 90; i++) {
    await new Promise(r => setTimeout(r, 2000));

    const pollRes = await fetch(
      `https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${taskId}`,
      { headers: { "Authorization": `Bearer ${apiKey}` } }
    );

    if (!pollRes.ok) continue;
    const pollData = await pollRes.json();
    const record = pollData?.data || pollData;
    const state = record?.state || record?.status || record?.task_status || "";

    const pct = record?.progress ? `${record.progress}%` : "";
    onStatus(`Generating... ${pct}`);

    if (state === "succeed" || state === "success" || state === "completed" || state === "done") {
      let urls = [];
      if (record?.resultJson) {
        try {
          const rj = JSON.parse(record.resultJson);
          urls = rj?.resultUrls || rj?.urls || rj?.images || [];
        } catch (_) {}
      }
      if (!urls.length) {
        const direct = record?.output || record?.result || record?.images || record?.url;
        if (Array.isArray(direct)) urls = direct;
        else if (typeof direct === "string") urls = [direct];
      }

      const imageUrl = urls[0]?.url || urls[0];
      if (!imageUrl || typeof imageUrl !== "string") {
        throw new Error("Generation done but no image URL found in response.");
      }

      onStatus("Downloading image...");
      const imgRes = await fetch(imageUrl);
      const blob = await imgRes.blob();
      const base64 = await new Promise(res => {
        const reader = new FileReader();
        reader.onload = () => res(reader.result.split(",")[1]);
        reader.readAsDataURL(blob);
      });
      return { base64, mime: blob.type || "image/png" };
    }

    if (state === "failed" || state === "error" || state === "fail") {
      throw new Error(record?.failMsg || record?.error_message || "Generation failed.");
    }
  }

  throw new Error("Timed out after 3 minutes. The server may be busy — please retry.");
}

// ── UTILS ────────────────────────────────────────────────────────────────────
function fileToB64(file) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res({ base64: r.result.split(",")[1], mime: file.type, name: file.name, url: r.result });
    r.onerror = rej;
    r.readAsDataURL(file);
  });
}
function dlImg(base64, mime, name) {
  const a = document.createElement("a");
  a.href = `data:${mime};base64,${base64}`;
  a.download = name; a.click();
}

// ── COMPONENTS ───────────────────────────────────────────────────────────────
function Drop({ label, hint, multiple, onFiles }) {
  const [drag, setDrag] = useState(false);
  const ref = useRef();
  const onDrop = useCallback(e => {
    e.preventDefault(); setDrag(false);
    const f = Array.from(e.dataTransfer.files).filter(f => f.type.startsWith("image/"));
    if (f.length) onFiles(f);
  }, [onFiles]);
  return (
    <div className={`drop${drag ? " over" : ""}`}
      onDragOver={e => { e.preventDefault(); setDrag(true); }}
      onDragLeave={() => setDrag(false)} onDrop={onDrop}
      onClick={() => ref.current.click()}>
      <input ref={ref} type="file" accept="image/*" multiple={multiple}
        onChange={e => onFiles(Array.from(e.target.files))} style={{ display:"none" }} />
      <div className="drop-icon">📁</div>
      <div className="drop-title">{label}</div>
      <div className="drop-sub">{hint}</div>
    </div>
  );
}

function Thumbs({ images, onRemove }) {
  if (!images.length) return null;
  return (
    <div className="thumbs">
      {images.map((img, i) => (
        <div key={i} className="thumb">
          <img src={img.url} alt={img.name} />
          <button className="thumb-x" onClick={e => { e.stopPropagation(); onRemove(i); }}>✕</button>
          <div className="thumb-lbl">{img.name}</div>
        </div>
      ))}
    </div>
  );
}

// ── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [apiKey, setApiKey] = useState("");
  const [imgbbKey, setImgbbKey] = useState("");
  const [outfits, setOutfits] = useState([]);
  const [refs, setRefs] = useState({});
  const [refTab, setRefTab] = useState("Model");
  const [perOutfit, setPerOutfit] = useState(2);
  const [ratio, setRatio] = useState("3:4");
  const [preset, setPreset] = useState("editorial");
  const [generating, setGenerating] = useState(false);
  const [results, setResults] = useState([]);
  const [tab, setTab] = useState("prompt");
  const [prog, setProg] = useState({ done:0, total:0, failed:0 });
  const [statusMsg, setStatusMsg] = useState("Ready");

  const addOutfits = async f => {
    const loaded = await Promise.all(f.filter(x => x.type.startsWith("image/")).map(fileToB64));
    setOutfits(p => [...p, ...loaded]);
  };
  const addRefs = async f => {
    const loaded = await Promise.all(f.map(fileToB64));
    setRefs(p => ({ ...p, [refTab]: [...(p[refTab]||[]), ...loaded].slice(0,3) }));
  };

  const generate = async () => {
    if (!apiKey.trim()) return alert("Enter your Kie.ai API key first.");
    if (!imgbbKey.trim()) return alert("Enter your ImgBB API key to host the images.");
    if (!outfits.length) return alert("Upload at least one outfit image.");
    setGenerating(true); setTab("gallery");
    const total = outfits.length * perOutfit;
    setProg({ done:0, total, failed:0 });
    setStatusMsg("Preparing sequence..."); setResults([]);
    const all = [];

    for (let oi = 0; oi < outfits.length; oi++) {
      const outfit = outfits[oi];
      const imgs = [];
      all.push({ outfit, images: imgs });
      setResults([...all]);

      try {
        // 1. Upload local images to public URL safely 
        if (!outfit.hostedUrl) {
          setStatusMsg(`Uploading outfit ${oi+1} to ImgBB...`);
          outfit.hostedUrl = await uploadToImgBB(outfit.base64, imgbbKey.trim());
        }

        for (const cat of REF_CATS) {
          if (refs[cat]?.length > 0) {
            const ref = refs[cat][0];
            if (!ref.hostedUrl) {
               setStatusMsg(`Uploading ref: ${cat}...`);
               ref.hostedUrl = await uploadToImgBB(ref.base64, imgbbKey.trim());
            }
          }
        }

        // 2. Begin Generation Loop
        for (let ii = 0; ii < perOutfit; ii++) {
          imgs.push({ status:"loading", idx:ii, txt:"Starting..." });
          setResults([...all]);
          try {
            const img = await generateImage(apiKey.trim(), outfit, refs, preset, ratio, s => {
              imgs[ii] = { status:"loading", idx:ii, txt:s };
              setResults([...all]);
              setStatusMsg(`Outfit ${oi+1}/${outfits.length} · #${ii+1} · ${s}`);
            });
            imgs[ii] = { status:"ok", ...img, idx:ii };
            setProg(p => ({ ...p, done:p.done+1 }));
          } catch(e) {
            imgs[ii] = { status:"error", error:e.message, idx:ii };
            setProg(p => ({ ...p, done:p.done+1, failed:p.failed+1 }));
          }
          setResults([...all]);
        }
      } catch (err) {
         for (let ii = 0; ii < perOutfit; ii++) {
           imgs[ii] = { status:"error", error: "Upload error: " + err.message, idx:ii };
           setProg(p => ({ ...p, done:p.done+1, failed:p.failed+1 }));
         }
         setResults([...all]);
      }
    }
    setGenerating(false); setStatusMsg("Complete ✓");
  };

  const regen = async (oi, ii) => {
    if (!apiKey.trim() || !imgbbKey.trim()) return;
    const outfit = outfits[oi];
    if (!outfit.hostedUrl) return alert("Outfit not uploaded to ImgBB yet.");
    setResults(prev => { const r=prev.map(g=>({...g,images:[...g.images]})); r[oi].images[ii]={status:"loading",idx:ii,txt:"Retrying..."}; return r; });
    try {
      const img = await generateImage(apiKey.trim(), outfit, refs, preset, ratio, s => {
        setResults(prev => { const r=prev.map(g=>({...g,images:[...g.images]})); r[oi].images[ii]={status:"loading",idx:ii,txt:s}; return r; });
      });
      setResults(prev => { const r=prev.map(g=>({...g,images:[...g.images]})); r[oi].images[ii]={status:"ok",...img,idx:ii}; return r; });
    } catch(e) {
      setResults(prev => { const r=prev.map(g=>({...g,images:[...g.images]})); r[oi].images[ii]={status:"error",error:e.message,idx:ii}; return r; });
    }
  };

  const bulkDl = () => results.forEach((g,oi) => g.images.forEach((img,ii) => {
    if(img.status==="ok") setTimeout(()=>dlImg(img.base64,img.mime,`outfit-${oi+1}-${ii+1}.png`),(oi*perOutfit+ii)*300);
  }));

  const pp = outfits.length > 0 ? buildPrompt(preset, refs) : null;
  const totalOk = results.reduce((a,g)=>a+g.images.filter(i=>i.status==="ok").length,0);
  const totalFail = results.reduce((a,g)=>a+g.images.filter(i=>i.status==="error").length,0);

  return (
    <>
      <style>{styles}</style>
      <div className="app">
        <div className="header">
          <div className="logo">
            <div className="logo-mark">OF</div>
            <div>
              <div className="logo-text">OUTFIT FORGE</div>
              <div className="logo-sub">AI Fashion Image Generator</div>
            </div>
          </div>
          <div className="conn-badge">
            <div className="conn-dot" style={{background: apiKey ? "var(--success)" : "var(--muted)"}} />
            {apiKey ? "API Connected" : "Enter API Key"}
          </div>
        </div>

        <div className="main">
          <div className="sidebar ns">

            <div className="api-box">
              <div className="api-box-title">🔑 KIE.AI API Key</div>
              <input className="inp" type="password" placeholder="Paste your Kie.ai key..."
                value={apiKey} onChange={e=>setApiKey(e.target.value)} />
              <div className="api-hint" style={{marginBottom: 14}}>
                Get a free key at <a href="https://kie.ai" target="_blank" rel="noreferrer">kie.ai</a>
              </div>
              
              <div className="api-box-title">☁️ IMGBB API Key</div>
              <input className="inp" type="password" placeholder="Paste your ImgBB key..."
                value={imgbbKey} onChange={e=>setImgbbKey(e.target.value)} />
              <div className="api-hint">
                Get a free key at <a href="https://api.imgbb.com" target="_blank" rel="noreferrer">api.imgbb.com</a>.<br/>
                Image AI models strictly require public hosted URLs as input.
              </div>
            </div>

            <div className="div"/>

            <div>
              <div className="sec">Outfit Images</div>
              <Drop label="Upload Outfits" hint="PNG, JPG, WEBP · multiple OK" multiple onFiles={addOutfits}/>
              <Thumbs images={outfits} onRemove={i=>setOutfits(p=>p.filter((_,idx)=>idx!==i))}/>
            </div>

            <div className="div"/>

            <div>
              <div className="sec">Reference Images</div>
              <div className="rtabs">
                {REF_CATS.map(c=>(
                  <div key={c} className={`rtab${refTab===c?" on":""}`} onClick={()=>setRefTab(c)}>
                    {c}{refs[c]?.length>0?` (${refs[c].length})`:""}
                  </div>
                ))}
              </div>
              <Drop label={`${refTab} Reference`} hint="Max 3 per category" multiple
                onFiles={addRefs}/>
              <Thumbs images={refs[refTab]||[]}
                onRemove={i=>setRefs(p=>({...p,[refTab]:(p[refTab]||[]).filter((_,idx)=>idx!==i)}))}/>
            </div>

            <div className="div"/>

            <div style={{display:"flex",flexDirection:"column",gap:10}}>
              <div className="sec">Settings</div>
              <div className="fld">
                <div className="flbl">Style Preset</div>
                <select className="sel" value={preset} onChange={e=>setPreset(e.target.value)}>
                  {PRESETS.map(s=><option key={s.v} value={s.v}>{s.label}</option>)}
                </select>
              </div>
              <div className="fld">
                <div className="flbl">Aspect Ratio</div>
                <select className="sel" value={ratio} onChange={e=>setRatio(e.target.value)}>
                  {RATIOS.map(r=><option key={r.v} value={r.v}>{r.label}</option>)}
                </select>
              </div>
              <div className="fld">
                <div className="flbl">Images per Outfit</div>
                <div className="cnt">
                  {[1,2,3,4].map(n=>(
                    <div key={n} className={`cnt-btn${perOutfit===n?" on":""}`} onClick={()=>setPerOutfit(n)}>{n}</div>
                  ))}
                </div>
              </div>
            </div>

            <div className="div"/>

            <button className="gen" onClick={generate}
              disabled={generating||!outfits.length||!apiKey.trim()||!imgbbKey.trim()}>
              {generating
                ? <><span className="spin"/>Generating...</>
                : `Generate ${outfits.length*perOutfit||""} Images`}
            </button>

            {results.length>0&&(
              <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                <span className="tag tg">✓ {totalOk} done</span>
                {totalFail>0&&<span className="tag tr">✗ {totalFail} failed</span>}
                <span className="tag ty">{outfits.length} outfit{outfits.length!==1?"s":""}</span>
              </div>
            )}
          </div>

          <div className="right">
            <div className="ptabs">
              <div className={`ptab${tab==="prompt"?" on":""}`} onClick={()=>setTab("prompt")}>Prompt Preview</div>
              <div className={`ptab${tab==="gallery"?" on":""}`} onClick={()=>setTab("gallery")}>
                Gallery <span className="tcnt">{totalOk}</span>
              </div>
            </div>

            {tab==="prompt"&&(
              <div className="ppanel ns">
                {pp?(
                  <>
                    <div style={{marginBottom:16,fontSize:11,color:"var(--muted)"}}>
                      Live prompt for <strong style={{color:"var(--accent)"}}>{outfits[0]?.name}</strong>
                    </div>
                    {[
                      {key:"outfit_lock",label:"Outfit Lock",color:"#ff6b35"},
                      {key:"creative",label:"Creative Direction",color:"#e8ff47"},
                      {key:"negative",label:"Negative Instructions",color:"#f87171"},
                      {key:"output",label:"Output Specification",color:"#4ade80"},
                    ].map(({key,label,color})=>(
                      <div key={key} className="pblock">
                        <div className="pbhdr"><div className="pbdot" style={{background:color}}/>{label}</div>
                        <div className="pbtxt">{pp[key]}</div>
                      </div>
                    ))}
                  </>
                ):(
                  <div className="gempty">
                    <div className="gempty-icon">✍️</div>
                    <div className="gempty-title">Prompt Preview</div>
                    <div className="gempty-sub">Upload an outfit to see the structured prompt live.</div>
                  </div>
                )}
              </div>
            )}

            {tab==="gallery"&&(
              <div className="gpanel ns">
                {results.length===0?(
                  <div className="gempty">
                    <div className="gempty-icon">🖼️</div>
                    <div className="gempty-title">No Images Yet</div>
                    <div className="gempty-sub">Upload outfits, add references, hit Generate.</div>
                  </div>
                ):(
                  <>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:18}}>
                      <div style={{fontSize:11,fontFamily:"'DM Mono',monospace",color:"var(--muted)"}}>
                        {totalOk} image{totalOk!==1?"s":""} generated
                      </div>
                      {totalOk>0&&<button className="bdl" onClick={bulkDl}>⬇ Download All</button>}
                    </div>

                    {results.map((group,oi)=>(
                      <div key={oi} className="ogroup">
                        <div className="ghdr">
                          <div style={{display:"flex",alignItems:"center",gap:10}}>
                            <img src={group.outfit.url} alt="" className="oref"/>
                            <div>
                              <div className="gname">Outfit {oi+1}</div>
                              <div className="gmeta">{group.outfit.name}</div>
                            </div>
                          </div>
                          <div style={{display:"flex",gap:4}}>
                            <span className="tag tg">✓ {group.images.filter(i=>i.status==="ok").length}</span>
                            {group.images.filter(i=>i.status==="error").length>0&&
                              <span className="tag tr">✗ {group.images.filter(i=>i.status==="error").length}</span>}
                          </div>
                        </div>
                        <div className="igrid">
                          {group.images.map((img,ii)=>(
                            <div key={ii} className="icard">
                              {img.status==="ok"&&(
                                <>
                                  <img src={`data:${img.mime};base64,${img.base64}`} alt=""/>
                                  <div className="ifoot">
                                    <span className="iidx">#{ii+1}</span>
                                    <button className="dlbtn"
                                      onClick={()=>dlImg(img.base64,img.mime,`outfit-${oi+1}-${ii+1}.png`)}>
                                      ⬇ Save
                                    </button>
                                  </div>
                                </>
                              )}
                              {img.status==="loading"&&(
                                <div className="lcard">
                                  <div className="spin-lg"/>
                                  <div className="ltxt">{img.txt||"Generating..."}</div>
                                </div>
                              )}
                              {img.status==="error"&&(
                                <div className="ecard">
                                  <div style={{fontSize:20}}>⚠️</div>
                                  <div className="etxt">{img.error}</div>
                                  <button className="retry" onClick={()=>regen(oi,ii)}>↺ Retry</button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}

            <div className="sbar">
              <div className="si">Status:
                <span className="sv" style={{marginLeft:3,color:generating?"var(--accent)":totalFail>0?"var(--error)":"var(--success)"}}>
                  {statusMsg}
                </span>
              </div>
              {generating&&(
                <>
                  <div className="si">Progress:<span className="sv" style={{marginLeft:3}}>{prog.done}/{prog.total}</span></div>
                  <div className="pw"><div className="pb" style={{width:prog.total?`${(prog.done/prog.total)*100}%`:"0%"}}/></div>
                </>
              )}
              <div className="si" style={{marginLeft:"auto"}}>Outfits:<span className="sv" style={{marginLeft:3}}>{outfits.length}</span></div>
              <div className="si">Done:<span className="sv ok" style={{marginLeft:3}}>{totalOk}</span></div>
              {totalFail>0&&<div className="si">Failed:<span className="sv er" style={{marginLeft:3}}>{totalFail}</span></div>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}