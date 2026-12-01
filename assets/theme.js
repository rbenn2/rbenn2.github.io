// Site theme: applies the theme saved in content/theme.json.
// Add ?preview to the address (rbenn2.github.io/?preview) to open a panel
// for trying themes and colors live. Previewing never saves anything.

(function () {
  // id must match a [data-theme] block in style.css and a value in .pages.yml
  const THEMES = [
    { id: "light", label: "Light", bg: "#f7f5f0", ink: "#1d2430", accent: "#2f5fd0" },
    { id: "notebook", label: "Notebook", bg: "#fdfdfb", ink: "#22303f", accent: "#d64545" },
    { id: "minimal", label: "Minimal", bg: "#ffffff", ink: "#111111", accent: "#111111" },
    { id: "slate", label: "Slate", bg: "#eef1f5", ink: "#1e2633", accent: "#3b5b8c" },
    { id: "warm", label: "Warm", bg: "#fbf6ef", ink: "#2d2118", accent: "#c2541c" },
    { id: "terracotta", label: "Terracotta", bg: "#f6ece4", ink: "#3a2219", accent: "#b5482a" },
    { id: "rose", label: "Rose", bg: "#fbf3f4", ink: "#3a1d26", accent: "#c0396b" },
    { id: "forest", label: "Forest", bg: "#f1f4ee", ink: "#1d2b1f", accent: "#2f6b3b" },
    { id: "ocean", label: "Ocean", bg: "#eef6f8", ink: "#13303a", accent: "#0f7c94" },
    { id: "lsu", label: "LSU", bg: "#f7f4fb", ink: "#2b1442", accent: "#461d7c" },
    { id: "blueprint", label: "Blueprint", bg: "#123a6b", ink: "#eef5ff", accent: "#ffffff" },
    { id: "dark", label: "Dark", bg: "#11151c", ink: "#e8ebf0", accent: "#6d9bff" },
    { id: "midnight", label: "Midnight", bg: "#0b1324", ink: "#e3ecff", accent: "#38d2e8" },
    { id: "carbon", label: "Carbon", bg: "#141414", ink: "#f2f2f2", accent: "#e63b2e" },
  ];

  const ACCENTS = {
    blue: "#2f5fd0", navy: "#1f3a6e", indigo: "#4b48c8", purple: "#5b2fb5", violet: "#8a3fd1",
    pink: "#d6407e", rose: "#c0396b", red: "#c33232", crimson: "#9e1b32", orange: "#d9661f",
    amber: "#d98b00", gold: "#c9971c", lime: "#6a9a12", green: "#1f8a4c", emerald: "#0f9d74",
    teal: "#11808a", cyan: "#0a93b5", brown: "#8a5a35", slate: "#4f5d73", black: "#111111",
  };
  const LABEL = (s) => s.charAt(0).toUpperCase() + s.slice(1);

  const root = document.documentElement;
  const isHex = (v) => /^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(String(v || "").trim());
  const hex = (v) => { v = String(v).trim(); return v[0] === "#" ? v : "#" + v; };

  function apply(theme, accent) {
    if (theme && theme !== "light") root.setAttribute("data-theme", theme);
    else root.removeAttribute("data-theme");
    if (accent) root.style.setProperty("--accent", accent);
    else root.style.removeProperty("--accent");
  }

  function resolveAccent(t) {
    if (isHex(t.customAccent)) return hex(t.customAccent);
    return ACCENTS[t.accent] || "";
  }

  let saved = { theme: "light", accent: "default", customAccent: "" };

  fetch("content/theme.json?v=" + Date.now(), { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : {}))
    .catch(() => ({}))
    .then((t) => {
      saved = Object.assign(saved, t || {});
      apply(saved.theme, resolveAccent(saved));
      if (/[?&]preview\b/.test(location.search) || location.hash === "#preview") buildPanel();
    });

  // ---------- Preview panel ----------
  function buildPanel() {
    const css = `
#tp{position:fixed;right:16px;bottom:16px;z-index:1000;width:340px;max-height:calc(100vh - 32px);overflow:auto;
  background:#fff;color:#1d2430;border-radius:16px;box-shadow:0 18px 50px rgba(0,0,0,.28);font:14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;border:1px solid #e3e6ec}
#tp *{box-sizing:border-box}
#tp header{display:flex;align-items:center;justify-content:space-between;padding:12px 14px;border-bottom:1px solid #eceef2;position:sticky;top:0;background:#fff;border-radius:16px 16px 0 0}
#tp header b{font-size:15px}
#tp header button{border:0;background:#f1f3f6;border-radius:8px;padding:4px 10px;cursor:pointer;font:inherit;color:#1d2430}
#tp .body{padding:12px 14px 14px}
#tp h4{margin:6px 0 8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#6b7280}
#tp .themes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:14px}
#tp .th{border:2px solid #e3e6ec;border-radius:10px;padding:0;cursor:pointer;background:#fff;overflow:hidden;text-align:left;font:inherit;color:#1d2430}
#tp .th .sw{height:34px;display:flex;align-items:flex-end;gap:4px;padding:6px}
#tp .th .sw i{display:block;width:12px;height:12px;border-radius:50%}
#tp .th span{display:block;padding:4px 7px 5px;font-size:12px;font-weight:600}
#tp .th.on{border-color:#2f5fd0;box-shadow:0 0 0 2px rgba(47,95,208,.25)}
#tp .acc{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:10px}
#tp .dot{width:26px;height:26px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1.5px #d5d9e1;cursor:pointer;padding:0}
#tp .dot.on{box-shadow:0 0 0 2.5px #1d2430}
#tp .dot.def{background:conic-gradient(#ccc 0 25%,#fff 0 50%,#ccc 0 75%,#fff 0);}
#tp .custom{display:flex;align-items:center;gap:8px;margin-bottom:14px;font-size:13px}
#tp .custom input[type=color]{width:34px;height:28px;border:1px solid #d5d9e1;border-radius:6px;padding:0;background:#fff;cursor:pointer}
#tp .keep{background:#f4f7ff;border:1px solid #dbe4fb;border-radius:10px;padding:10px 12px;font-size:13px}
#tp .keep code{background:#fff;border:1px solid #dbe4fb;border-radius:5px;padding:1px 5px;font-size:12.5px}
#tp .row{display:flex;gap:8px;margin-top:10px}
#tp .row button,#tp .row a{flex:1;text-align:center;border-radius:8px;padding:7px 8px;font:inherit;font-size:13px;cursor:pointer;text-decoration:none}
#tp .ghost{border:1px solid #d5d9e1;background:#fff;color:#1d2430}
#tp .solid{border:1px solid #1d2430;background:#1d2430;color:#fff}
#tp-open{position:fixed;right:16px;bottom:16px;z-index:1000;border:0;border-radius:999px;padding:10px 16px;background:#1d2430;color:#fff;font:600 14px system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25);cursor:pointer;display:none}
@media (max-width:520px){#tp{left:8px;right:8px;width:auto;bottom:8px;max-height:60vh}}`;
    document.head.appendChild(Object.assign(document.createElement("style"), { textContent: css }));

    let cur = { theme: saved.theme || "light", accent: saved.accent || "default", custom: isHex(saved.customAccent) ? hex(saved.customAccent) : "" };

    const panel = document.createElement("div");
    panel.id = "tp";
    panel.innerHTML = `
      <header><b>Theme preview</b><button type="button" id="tp-min">Hide</button></header>
      <div class="body">
        <h4>Theme</h4><div class="themes" id="tp-themes"></div>
        <h4>Accent color</h4><div class="acc" id="tp-acc"></div>
        <label class="custom"><input type="color" id="tp-color" value="#2f5fd0"> Any color <span id="tp-hex" style="color:#6b7280"></span></label>
        <div class="keep" id="tp-keep"></div>
        <div class="row">
          <button type="button" class="ghost" id="tp-reset">Back to saved</button>
          <a class="solid" href="https://app.pagescms.org" target="_blank" rel="noopener">Open Pages CMS</a>
        </div>
      </div>`;
    document.body.appendChild(panel);
    const opener = Object.assign(document.createElement("button"), { id: "tp-open", type: "button", textContent: "🎨 Theme preview" });
    document.body.appendChild(opener);

    const $ = (id) => document.getElementById(id);
    $("tp-min").onclick = () => { panel.style.display = "none"; opener.style.display = "block"; };
    opener.onclick = () => { panel.style.display = ""; opener.style.display = "none"; };

    THEMES.forEach((t) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "th"; b.dataset.id = t.id; b.title = t.label;
      b.innerHTML = `<div class="sw" style="background:${t.bg}"><i style="background:${t.ink}"></i><i style="background:${t.accent}"></i></div><span>${t.label}</span>`;
      b.onclick = () => { cur.theme = t.id; render(); };
      $("tp-themes").appendChild(b);
    });

    const def = document.createElement("button");
    def.type = "button"; def.className = "dot def"; def.dataset.id = "default"; def.title = "Theme default";
    def.onclick = () => { cur.accent = "default"; cur.custom = ""; render(); };
    $("tp-acc").appendChild(def);
    Object.entries(ACCENTS).forEach(([id, c]) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "dot"; b.dataset.id = id; b.title = LABEL(id); b.style.background = c;
      b.onclick = () => { cur.accent = id; cur.custom = ""; render(); };
      $("tp-acc").appendChild(b);
    });
    $("tp-color").oninput = (e) => { cur.custom = e.target.value; render(); };
    $("tp-reset").onclick = () => {
      cur = { theme: saved.theme || "light", accent: saved.accent || "default", custom: isHex(saved.customAccent) ? hex(saved.customAccent) : "" };
      render();
    };

    function render() {
      const accent = cur.custom || ACCENTS[cur.accent] || "";
      apply(cur.theme, accent);
      document.querySelectorAll("#tp .th").forEach((b) => b.classList.toggle("on", b.dataset.id === cur.theme));
      document.querySelectorAll("#tp .dot").forEach((b) => b.classList.toggle("on", !cur.custom && b.dataset.id === cur.accent));
      $("tp-hex").textContent = cur.custom ? cur.custom.toUpperCase() : "";
      if (cur.custom) $("tp-color").value = cur.custom;
      const tl = (THEMES.find((t) => t.id === cur.theme) || {}).label || cur.theme;
      const same = cur.theme === (saved.theme || "light") && (cur.custom ? cur.custom.toLowerCase() === String(saved.customAccent || "").toLowerCase() : (cur.accent === (saved.accent || "default") && !isHex(saved.customAccent)));
      $("tp-keep").innerHTML = same
        ? "This is your saved theme. Nothing here is saved; it's a preview."
        : `Preview only, not saved. To keep it, open <b>Pages CMS → Site Theme</b> and set:<br>
           Theme: <code>${tl}</code><br>` +
          (cur.custom
            ? `Custom accent hex code: <code>${cur.custom.toUpperCase()}</code>`
            : `Accent color: <code>${cur.accent === "default" ? "Theme default" : LABEL(cur.accent)}</code>` +
              (isHex(saved.customAccent) ? `<br>and clear the custom hex box` : ""));
    }
    render();
  }
})();
