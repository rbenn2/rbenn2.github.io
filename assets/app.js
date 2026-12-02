// Loads your content from content/profile.json and content/me1212.json
// and fills in the page. Empty fields show a grey hint so you can see
// where each piece goes. You normally never need to edit this file.

(function () {
  const $ = (id) => document.getElementById(id);
  const has = (v) => (Array.isArray(v) ? v.some((x) => String(x || "").trim()) : String(v || "").trim() !== "");

  // Works whether the site lives at yourname.github.io or yourname.github.io/repo
  const src = (p) => {
    if (!p) return "";
    let s = String(p).replace(/^\/+/, "");
    if (/^https?:/i.test(s)) return s;
    try { s = decodeURI(s); } catch (e) {}
    return encodeURI(s);
  };

  function el(tag, attrs, children) {
    const n = document.createElement(tag);
    if (attrs) for (const k in attrs) {
      if (k === "class") n.className = attrs[k];
      else if (k === "text") n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    (children || []).forEach((c) => c && n.appendChild(c));
    return n;
  }

  function fill(node, value, hint) {
    node.textContent = has(value) ? value : hint;
    node.classList.toggle("hint", !has(value));
  }

  function imgOrHint(path, alt, hint) {
    return has(path) ? el("img", { src: src(path), alt: alt || "", loading: "lazy" }) : el("div", { class: "hint-box", text: hint });
  }

  function safeUrl(u) {
    u = String(u || "").trim();
    if (!u) return "";
    if (/^(https?:|mailto:)/i.test(u)) return u;
    if (/^[\w.-]+\.[a-z]{2,}/i.test(u)) return "https://" + u;
    return src(u);
  }

  async function load(path, fallback) {
    try {
      const r = await fetch(path + "?v=" + Date.now(), { cache: "no-store" });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } catch (e) {
      console.warn("Could not load " + path, e);
      return fallback;
    }
  }


  const isPdf = (p) => /\.pdf($|\?)/i.test(String(p || ""));

  // Shows a PDF inline (with an "Open" button for phones) or an image.
  function fileView(path, label, hint, tall) {
    if (!has(path)) return el("div", { class: "hint-box doc" + (tall ? " tall" : ""), text: hint });
    if (isPdf(path)) {
      const wrap = el("div", { class: "pdf" + (tall ? " tall" : "") });
      const obj = el("iframe", { src: src(path), title: label || "PDF", loading: "lazy" });
      wrap.appendChild(obj);
      const name = decodeURIComponent(String(path).split("/").pop()).replace(/\.pdf$/i, "").replace(/[_-]+/g, " ");
      wrap.appendChild(el("a", { class: "pdf-card", href: src(path), target: "_blank", rel: "noopener" }, [
        el("span", { class: "pdf-icon", text: "PDF" }),
        el("span", { class: "pdf-meta" }, [el("strong", { text: label || name }), el("span", { text: "Tap to open" })]),
        el("span", { class: "pdf-arrow", text: "→" }),
      ]));
      return wrap;
    }
    return el("a", { href: src(path), target: "_blank", rel: "noopener", class: "zoom" }, [el("img", { src: src(path), alt: label || "" })]);
  }

  function openBtn(path, text) {
    return has(path) ? el("a", { class: "btn small", href: src(path), target: "_blank", rel: "noopener", text }) : null;
  }

  function renderResume(path) {
    const body = $("resume-body"), act = $("resume-actions");
    body.innerHTML = ""; act.innerHTML = "";
    body.appendChild(fileView(path, "Résumé", "Upload your résumé PDF in Pages CMS → About Me & Résumé", true));
    const b = openBtn(path, "Open / download PDF");
    if (b) act.appendChild(b);
  }

  function para(text, hint) {
    return el("p", { class: has(text) ? "" : "hint", text: has(text) ? text : hint });
  }

  function renderME1212(d) {
    d = d || {};
    const r = d.report || {};
    const rb = $("report-body");
    rb.innerHTML = "";
    const side = el("div", { class: "report-side" }, [
      el("h3", { class: "doc-title" + (has(r.title) ? "" : " hint"), text: has(r.title) ? r.title : "Report title / product reverse engineered" }),
      el("h4", { class: "mini", text: "Team" }),
      para(r.team, "List your teammates here to credit their work."),
      el("h4", { class: "mini", text: "My contributions" }),
      para(r.responsibilities, "Explain which sections of the report you were directly responsible for (e.g. the introduction, the material analysis, the drawings)."),
    ]);
    const ob = openBtn(r.file, "Open full report (PDF)");
    if (ob) side.appendChild(el("p", { class: "btn-row" }, [ob]));
    rb.appendChild(el("div", { class: "report" }, [side, fileView(r.file, "Reverse Engineering report", "Upload your team's report PDF", true)]));

    drawingBlock($("hand-drawing"), d.handDrawing, "Hand-drawn dimensioned drawing", "Individual teardown project");
    drawingBlock($("fusion-drawing"), d.fusionDrawing, "Fusion 360 technical drawing", "Group reverse engineering project");
  }

  function drawingBlock(host, x, kind, origin) {
    x = x || {};
    host.innerHTML = "";
    const head = el("div", { class: "drawing-head" }, [
      el("span", { class: "eyebrow", text: kind + " · " + origin }),
      el("h3", { class: has(x.component) ? "" : "hint", text: has(x.component) ? x.component : "Component name" }),
    ]);
    host.appendChild(head);
    const pair = el("div", { class: "pair" }, [
      el("figure", null, [fileView(x.drawing, kind, "Upload your " + kind.toLowerCase()), el("figcaption", { text: kind })]),
      el("figure", null, [fileView(x.photo, "Photo of " + (x.component || "component"), "Upload a photo of the component"), el("figcaption", { text: "Photograph of the component" })]),
    ]);
    host.appendChild(el("div", { class: "drawing" }, [pair]));
    const ob = openBtn(x.drawing, "Open drawing full size");
    if (ob) host.appendChild(el("p", { class: "btn-row" }, [ob]));
  }

  function renderProfile(p) {
    const name = has(p.name) ? p.name : "";
    document.title = name ? name + " — Engineering Portfolio" : "Engineering Portfolio";
    $("brand").textContent = name || "Your Name";
    fill($("hero-name"), name, "Your Name");
    fill($("hero-major"), p.major, "Your major");
    fill($("hero-grad"), p.graduation, "e.g. May 2030");
    renderResume(p.resume);
    $("footer-text").textContent = "© " + new Date().getFullYear() + " " + (name || "Your Name");
  }

  Promise.all([load("content/profile.json", {}), load("content/me1212.json", {})]).then(([profile, me]) => {
    renderProfile(profile || {});
    renderME1212(me || {});
  });
})();
