// Loads your content from content/profile.json and content/projects.json
// and fills in the page. Empty fields show a grey hint so you can see
// where each piece goes. You normally never need to edit this file.

(function () {
  const $ = (id) => document.getElementById(id);
  const has = (v) => (Array.isArray(v) ? v.some((x) => String(x || "").trim()) : String(v || "").trim() !== "");

  // Works whether the site lives at yourname.github.io or yourname.github.io/repo
  const src = (p) => (p ? String(p).replace(/^\/+/, "") : "");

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

  function renderProfile(p) {
    const name = has(p.name) ? p.name : "";
    document.title = name ? name + " — Engineering Portfolio" : "Engineering Portfolio";
    $("brand").textContent = name || "Your Name";

    const eyebrow = [p.discipline, p.school].filter(has).join(" · ");
    fill($("hero-eyebrow"), eyebrow, "Your discipline · Your school");
    fill($("hero-name"), name, "Your Name");
    fill($("hero-tagline"), p.tagline, "A one-line headline about the kind of engineer you are.");

    const resume = $("hero-resume");
    if (has(p.resume)) resume.href = src(p.resume);
    else resume.style.display = "none";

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
      if (has(val)) li.appendChild(el("a", { href, target: "_blank", rel: "noopener", text: val }));
      else li.appendChild(el("span", { class: "hint", text: "Add your " + label.toLowerCase() }));
      contact.appendChild(li);
    });

    const course = has(p.course) ? " · " + p.course : "";
    $("footer-text").textContent = "© " + new Date().getFullYear() + " " + (name || "Your Name") + course;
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

  Promise.all([load("content/profile.json", {}), load("content/projects.json", [])]).then(([profile, projects]) => {
    renderProfile(profile || {});
    renderProjects(Array.isArray(projects) ? projects : []);
  });
})();
