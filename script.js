(() => {
  const cfg = window.SITE_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, props = {}, ...kids) => {
    const n = Object.assign(document.createElement(tag), props);
    kids.forEach(k => n.append(k));
    return n;
  };
  const icon = id => {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", "#" + id);
    svg.setAttribute("aria-hidden", "true");
    svg.append(use);
    return svg;
  };

  /* ── Authors, status, resource buttons, BibTeX ── */
  const authors = cfg.authors || [];
  if (authors.length) {
    const block = $("#author-block");
    const several = (cfg.affiliations || []).length > 1;
    const names = el("p", { className: "authors" });
    authors.forEach((a, i) => {
      const node = a.url ? el("a", { href: a.url, textContent: a.name }) : el("span", { textContent: a.name });
      names.append(node);
      if (several && a.mark) names.append(el("sup", { textContent: a.mark }));
      if (i < authors.length - 1) names.append(", ");
    });
    const affs = el("p", { className: "affiliations" });
    (cfg.affiliations || []).forEach((a, i, all) => {
      if (several) affs.append(el("sup", { textContent: a.mark }));
      affs.append(a.name + (i < all.length - 1 ? " · " : ""));
    });
    block.append(names, affs);
    block.hidden = false;
  }
  if (cfg.status) {
    const s = $("#publication-status");
    s.textContent = cfg.status;
    s.hidden = false;
  }
  const links = cfg.links || {};
  const buttons = [
    ["paper", "Paper · arXiv", "icon-paper"],
    ["code", "Code", "icon-code"],
    ["video", "Video", "icon-video"],
    ["bibtex", "BibTeX", "icon-copy"]
  ];
  const linkBox = $("#resource-links");
  buttons.forEach(([key, label, ic]) => {
    if (key === "code" && !links.code && cfg.codeComingSoon) {
      const soon = el("span", { className: "btn soon" });
      soon.setAttribute("aria-disabled", "true");
      soon.append(icon(ic), "Code · coming soon");
      linkBox.append(soon);
      return;
    }
    if (!links[key]) return;
    const a = el("a", { className: "btn", href: links[key] });
    if (!links[key].startsWith("#")) { a.target = "_blank"; a.rel = "noopener"; }
    a.append(icon(ic), label);
    linkBox.append(a);
  });
  if (cfg.websiteSource) {
    const a = $("#website-source");
    a.href = cfg.websiteSource;
    a.hidden = false;
  }
  $("#bibtex").textContent = cfg.bibtex || "";
  if (cfg.arxivId) $("#citation-label").textContent = "arXiv:" + cfg.arxivId;

  $("[data-copy]").addEventListener("click", async e => {
    const label = $("span", e.currentTarget);
    try {
      await navigator.clipboard.writeText(cfg.bibtex || "");
      label.textContent = "Copied";
    } catch {
      label.textContent = "Select and copy";
    }
    setTimeout(() => (label.textContent = "Copy BibTeX"), 1800);
  });

  /* ── Header state ── */
  const header = $("[data-header]");
  const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 24);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ── Videos: load when near, play only while visible ── */
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const vio = new IntersectionObserver(entries => {
    entries.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) {
        if (!v.src && v.dataset.src) v.src = v.dataset.src;
        if (!reduce) v.play().catch(() => {});
      } else {
        v.pause();
      }
    });
  }, { rootMargin: "150px 0px", threshold: 0.15 });
  $$("video[data-autoplay]").forEach(v => {
    if (reduce) v.controls = true;
    vio.observe(v);
  });

  /* ── Reveal on scroll ── */
  const rio = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add("in"); rio.unobserve(e.target); }
    });
  }, { rootMargin: "0px 0px -8% 0px" });
  $$(".reveal").forEach(n => rio.observe(n));

  /* ── With / without tactile comparison ── */
  const notes = {
    ball: "Left: with tactile heatmaps. Right: vision only. From the front camera, the hand hides the ball, so the vision-only reward classifier accepts a grasp that did not happen and the policy moves on to placing with an empty hand.",
    twist: "Left: with tactile heatmaps. Right: vision only. Touch separates a stable grasp on the cap from incidental contact; without it the policy lifts the cap on an unstable grasp.",
    flip: "Left: with tactile heatmaps (thumb, index, middle). Right: vision only. An unverified grasp ends up near the upper edge of the object and leaves too little room for the middle finger to get underneath.",
    tube: "Left: with tactile heatmaps. Right: vision only. A falsely verified grasp lets the tube slip in the hand; it then hides the fixture in the wrist view and alignment fails."
  };
  const root = $("[data-compare-root]");
  if (root) {
    const video = $("[data-compare-video]", root);
    const note = $("[data-compare-note]", root);
    const tabs = $$("[data-compare]", root);
    tabs.forEach(tab => tab.addEventListener("click", () => {
      const k = tab.dataset.compare;
      tabs.forEach(t => t.setAttribute("aria-selected", String(t === tab)));
      video.poster = `assets/video/${k}.jpg`;
      video.src = `assets/video/${k}.mp4`;
      note.textContent = notes[k];
      if (!reduce) video.play().catch(() => {});
    }));
  }

  /* ── Success-rate bars. Each row: task, then one value per series. ── */
  const charts = {
    baselines: {
      series: [["HG-DAgger", "a"], ["Diffusion Policy", "b"], ["DexTacHIL-RL", "c"]],
      rows: [["Ball pick-and-place", 20, 60, 85], ["Bottle-cap twisting", 5, 30, 85], ["Object flipping", 65, 70, 90], ["Tube insertion", 0, 20, 100], ["Average", 23, 45, 90]]
    },
    tactile: {
      series: [["Vision only", "b"], ["Vision + touch", "c"]],
      rows: [["Ball pick-and-place", 15, 85], ["Bottle-cap twisting", 80, 85], ["Object flipping", 40, 90], ["Tube insertion", 35, 100], ["Average", 43, 90]]
    },
    user: {
      series: [["ViHaTeleop", "b"], ["Hand-state interface", "c"]],
      rows: [["Ball pick-and-place", 88, 100], ["Bottle-cap twisting", 53, 85], ["Tube insertion", 40, 88], ["Average", 60, 91]]
    }
  };
  $$("[data-bars]").forEach(box => {
    const { series, rows } = charts[box.dataset.bars];
    rows.forEach(([task, ...vals]) => {
      const group = el("div", { className: "bar-group" + (task === "Average" ? " avg" : "") });
      group.append(el("p", { className: "bar-task", textContent: task }));
      const list = el("div", { className: "bar-rows" });
      vals.forEach((v, i) => {
        const [name, sw] = series[i];
        const last = i === vals.length - 1;
        const row = el("div", { className: "bar-row", title: `${name} · ${task}: ${v}%` });
        const track = el("div", { className: "bar-track" });
        const fill = el("i", { className: "bar-fill s-" + sw });
        fill.style.setProperty("--v", v + "%");
        track.append(fill);
        row.append(track, el("span", { className: "bar-val" + (last ? " ours" : ""), textContent: v + "%" }));
        list.append(row);
      });
      group.append(list);
      box.append(group);
    });
  });
})();
