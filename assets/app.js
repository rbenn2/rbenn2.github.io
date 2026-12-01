// Loads your content from content/profile.json, me1212.json and projects.json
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
    if (has(x.notes)) head.appendChild(el("p", { text: x.notes }));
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
    fill($("hero-school"), p.school, "Your school");
    fill($("hero-tagline"), p.tagline, "A one-line headline about the kind of engineer you are.");
    renderResume(p.resume);

    const photo = $("hero-photo");
    photo.innerHTML = "";
    photo.appendChild(imgOrHint(p.photo, name, "Profile photo goes here"));

    fill($("about-text"), p.about, "A short paragraph about you: what you study, what you like building, and what you're aiming for.");

    const skills = $("skills");
    skills.innerHTML = "";
    const list = (p.skills || []).filter(has);
    (list.length ? list : ["Skill", "Tool", "Software"]).forEach((s) =>
      skills.appendChild(el("li", { class: list.length ? "" : "hint", text: s }))
    );

    const contact = $("contact-list");
    contact.innerHTML = "";
    const rows = [
      ["Email", p.email, p.email ? "mailto:" + p.email : ""],
      ["LinkedIn", p.linkedin, safeUrl(p.linkedin)],
      ["GitHub", p.github, safeUrl(p.github)],
    ];
    rows.forEach(([label, val, href]) => {
      const li = el("li", null, [el("span", { class: "label", text: label })]);
      if (has(val)) li.appendChild(el("a", { href, target: "_blank", rel: "noopener", text: String(val).replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "") }));
      else li.appendChild(el("span", { class: "hint", text: "Add your " + label.toLowerCase() }));
      contact.appendChild(li);
    });

    const school = has(p.school) ? " · " + p.school : "";
    $("footer-text").textContent = "© " + new Date().getFullYear() + " " + (name || "Your Name") + school;
  }

  function renderProjects(projects) {
    const grid = $("project-grid");
    grid.innerHTML = "";
    const real = projects.filter((pr) => has(pr.title) || has(pr.summary) || has(pr.cover));
    const shown = real.length ? real : [{}];
    $("project-count").textContent = real.length ? real.length + (real.length === 1 ? " project" : " projects") : "";

    shown.forEach((pr) => {
      const card = el("button", { class: "card", type: "button" }, [
        el("div", { class: "card-media" }, [imgOrHint(pr.cover, pr.title, "Cover image")]),
        el("div", { class: "card-body" }, [
          el("span", { class: "card-date" + (has(pr.date) ? "" : " hint"), text: has(pr.date) ? pr.date : "Date" }),
          el("h3", { class: has(pr.title) ? "" : "hint", text: has(pr.title) ? pr.title : "Project title" }),
          el("p", { class: has(pr.summary) ? "" : "hint", text: has(pr.summary) ? pr.summary : "A one or two sentence summary of the project." }),
          el("span", { class: "more", text: "View project →" }),
        ]),
      ]);
      card.addEventListener("click", () => openProject(pr));
      grid.appendChild(card);
    });
  }

  function block(title, text, hint) {
    return [el("h3", { text: title }), el("p", { class: has(text) ? "" : "hint", text: has(text) ? text : hint })];
  }

  function openProject(pr) {
    const body = $("dialog-body");
    body.innerHTML = "";
    body.appendChild(el("div", { class: "detail-cover" }, [imgOrHint(pr.cover, pr.title, "Cover image")]));

    const d = el("div", { class: "detail" });
    d.appendChild(el("span", { class: "card-date" + (has(pr.date) ? "" : " hint"), text: has(pr.date) ? pr.date : "Date" }));
    d.appendChild(el("h2", { class: has(pr.title) ? "" : "hint", text: has(pr.title) ? pr.title : "Project title" }));

    const meta = el("div", { class: "meta" });
    meta.appendChild(el("span", null, [el("strong", { text: "Role: " }), el("span", { class: has(pr.role) ? "" : "hint", text: has(pr.role) ? pr.role : "Your role" })]));
    d.appendChild(meta);

    const tools = (pr.tools || []).filter(has);
    const chips = el("ul", { class: "chips" });
    (tools.length ? tools : ["Tool", "Method"]).forEach((t) => chips.appendChild(el("li", { class: tools.length ? "" : "hint", text: t })));
    d.appendChild(chips);

    block("Overview", pr.summary, "What the project was and the problem it solved.").forEach((n) => d.appendChild(n));
    block("What I did", pr.process, "Your design process, the decisions you made, and how you built and tested it.").forEach((n) => d.appendChild(n));
    block("Results & takeaways", pr.results, "What worked, the numbers, and what you'd do differently.").forEach((n) => d.appendChild(n));

    const gallery = (pr.gallery || []).filter(has);
    if (gallery.length) {
      d.appendChild(el("h3", { text: "Gallery" }));
      const g = el("div", { class: "gallery" });
      gallery.forEach((p) => {
        const a = el("a", { href: src(p), target: "_blank", rel: "noopener" }, [el("img", { src: src(p), alt: "", loading: "lazy" })]);
        g.appendChild(a);
      });
      d.appendChild(g);
    }

    if (has(pr.link)) {
      d.appendChild(el("p", { style: "margin-top:24px" }, [
        el("a", { class: "btn primary", href: safeUrl(pr.link), target: "_blank", rel: "noopener", text: "Open report / files" }),
      ]));
    }

    body.appendChild(d);
    const dlg = $("project-dialog");
    dlg.showModal();
    dlg.scrollTop = 0;
  }

  const dlg = $("project-dialog");
  $("dialog-close").addEventListener("click", () => dlg.close());
  dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });

  // Theme: preset + optional accent color from content/theme.json
  const ACCENTS = { blue: "#2f5fd0", purple: "#5b2fb5", gold: "#c9971c", green: "#1f8a4c", red: "#c33232", orange: "#d9661f", teal: "#11808a" };
  load("content/theme.json", {}).then((t) => {
    t = t || {};
    const root = document.documentElement;
    if (has(t.theme) && t.theme !== "light") root.setAttribute("data-theme", t.theme);
    const custom = String(t.customAccent || "").trim();
    const accent = /^#?[0-9a-f]{3}([0-9a-f]{3})?$/i.test(custom) ? (custom[0] === "#" ? custom : "#" + custom) : ACCENTS[t.accent];
    if (accent) root.style.setProperty("--accent", accent);
  });

  Promise.all([load("content/profile.json", {}), load("content/projects.json", []), load("content/me1212.json", {})]).then(([profile, projects, me]) => {
    renderProfile(profile || {});
    renderME1212(me || {});
    renderProjects(Array.isArray(projects) ? projects : []);
  });
})();
