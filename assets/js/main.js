/* =====================================================================
   CORENTIN STEPPE — Portfolio · interactions
   Vanilla JS, sans dépendance. Respecte prefers-reduced-motion.
   ===================================================================== */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Preloader (page d'accueil) ---------- */
  const preloader = $("#preloader");
  if (preloader) {
    const countEl = $("#count");
    let n = 0;
    const tick = () => {
      n += Math.floor(Math.random() * 12) + 4;
      if (n >= 100) n = 100;
      if (countEl) countEl.textContent = n + "%";
      if (n < 100) {
        setTimeout(tick, reduceMotion ? 10 : 90);
      } else {
        setTimeout(() => preloader.classList.add("is-done"), reduceMotion ? 0 : 350);
      }
    };
    window.addEventListener("load", tick);
    // Sécurité : ne jamais bloquer l'écran
    setTimeout(() => preloader.classList.add("is-done"), 4000);
  }

  /* ---------- Année courante ---------- */
  $$("#year").forEach((el) => (el.textContent = new Date().getFullYear()));

  /* ---------- Nav : état "stuck" au scroll ---------- */
  const nav = $("#nav");
  if (nav && !nav.classList.contains("is-stuck")) {
    const onScroll = () => nav.classList.toggle("is-stuck", window.scrollY > 60);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Menu mobile ---------- */
  const burger = $("#burger");
  const mobileMenu = $("#mobileMenu");
  if (burger && mobileMenu) {
    const toggle = (open) => {
      burger.classList.toggle("is-open", open);
      mobileMenu.classList.toggle("is-open", open);
      document.body.classList.toggle("no-scroll", open);
    };
    burger.addEventListener("click", () =>
      toggle(!mobileMenu.classList.contains("is-open"))
    );
    $$("a", mobileMenu).forEach((a) => a.addEventListener("click", () => toggle(false)));
  }

  /* ---------- Back to top ---------- */
  const toTop = $("#toTop");
  if (toTop) {
    toTop.addEventListener("click", (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- Reveal au scroll ---------- */
  const revealEls = $$("[data-reveal], [data-reveal-line]");
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry, i) => {
          if (entry.isIntersecting) {
            const el = entry.target;
            // léger stagger entre voisins
            const delay = el.dataset.delay ? parseFloat(el.dataset.delay) : (i % 4) * 70;
            setTimeout(() => el.classList.add("is-visible"), delay);
            io.unobserve(el);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- Curseur personnalisé ---------- */
  const dot = $("#cursorDot");
  const ring = $("#cursorRing");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  if (dot && ring && finePointer && !reduceMotion) {
    let mx = innerWidth / 2, my = innerHeight / 2;
    let rx = mx, ry = my;
    window.addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });
    const loop = () => {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("mouseover", (e) => {
      ring.classList.toggle("is-hover", !!e.target.closest("[data-cursor], a, button"));
    });
  } else if (dot && ring) {
    dot.style.display = ring.style.display = "none";
  }

  /* ---------- Hero : monogramme interactif (souris + scroll + rotation) ---------- */
  const watermark = $("#watermark");
  if (watermark && !reduceMotion) {
    let mxN = 0, myN = 0;
    window.addEventListener("mousemove", (e) => {
      mxN = e.clientX / window.innerWidth - 0.5;
      myN = e.clientY / window.innerHeight - 0.5;
    });
    const renderMark = () => {
      const sy = window.scrollY;
      const tx = mxN * 50;
      const ty = myN * 50 + sy * 0.12;
      watermark.style.transform =
        `translate(${tx}px, calc(-50% + ${ty}px)) ` +
        `rotateX(${-myN * 14}deg) rotateY(${mxN * 14}deg) ` +
        `rotate(90deg)`;                       // orientation horizontale figée
      requestAnimationFrame(renderMark);
    };
    renderMark();
  }

  /* ---------- Hero : métiers qui défilent (effet glitch / décodage) ---------- */
  const rotWord = $("#rotWord");
  if (rotWord && !reduceMotion) {
    const roles = ["Graphiste", "Web designer", "Directeur artistique"];
    const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#@$%/*+=?";
    const rotator = rotWord.parentElement;
    let ri = 0;

    const scrambleTo = (text) => {
      const old = rotWord.textContent;
      const len = Math.max(old.length, text.length);
      const q = [];
      for (let i = 0; i < len; i++) {
        const start = Math.floor(Math.random() * 18);
        const end = start + 16 + Math.floor(Math.random() * 24);
        q.push({ from: old[i] || "", to: text[i] || "", start: start, end: end, char: "" });
      }
      let frame = 0, tick = 0;
      rotator.classList.add("is-glitching");
      const update = () => {
        let out = "", done = 0;
        for (const it of q) {
          if (frame >= it.end) { done++; out += it.to; }
          else if (frame >= it.start) {
            if (!it.char || Math.random() < 0.18) {
              it.char = glyphs[Math.floor(Math.random() * glyphs.length)];
            }
            out += '<span class="glitch-char">' + it.char + "</span>";
          } else { out += it.from; }
        }
        rotWord.innerHTML = out;
        if (done === q.length) {
          rotator.classList.remove("is-glitching");
        } else {
          if (++tick % 2 === 0) frame++; // cadence ralentie
          requestAnimationFrame(update);
        }
      };
      update();
    };

    setInterval(() => {
      ri = (ri + 1) % roles.length;
      scrambleTo(roles[ri]);
    }, 3600);
  }

  /* ---------- Formulaire de contact → Web3Forms (AJAX) ---------- */
  const form = $("#contactForm");
  if (form) {
    const note = $("#formNote");
    const setNote = (msg, accent) => {
      if (!note) return;
      note.textContent = msg;
      note.style.color = accent ? "var(--accent)" : "var(--muted)";
    };
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = form.querySelector("button[type=submit]");
      setNote("Envoi en cours…", false);
      if (btn) btn.disabled = true;
      try {
        const res = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          headers: { Accept: "application/json" },
          body: new FormData(form),
        });
        const data = await res.json();
        if (data.success) {
          setNote("Merci, votre message a bien été envoyé ✓", true);
          form.reset();
        } else {
          setNote("Oups, une erreur est survenue. Réessayez ou écrivez à Corentin.steppe59@gmail.com", true);
        }
      } catch (err) {
        setNote("Erreur réseau. Réessayez ou écrivez à Corentin.steppe59@gmail.com", true);
      } finally {
        if (btn) btn.disabled = false;
      }
    });
  }
  /* ---------- Lightbox galerie (page graphisme) ---------- */
  const lightbox = $("#lightbox");
  if (lightbox) {
    const img = $("#lbImg"), vid = $("#lbVideo"), thumbs = $("#lbThumbs"), countEl = $("#lbCount"),
          titleEl = $("#lbTitle"), catEl = $("#lbCat"), descEl = $("#lbDesc"),
          tagsEl = $("#lbTags"), webEl = $("#lbWeb");
    let imgs = [], idx = 0, folder = "";
    const pad = (n) => String(n).padStart(2, "0");
    const isVideo = (s) => s.toLowerCase().endsWith(".mp4");
    const show = (i) => {
      idx = (i + imgs.length) % imgs.length;
      const src = imgs[idx];
      if (vid && isVideo(src)) {
        img.style.display = "none";
        vid.style.display = "";
        vid.src = src; vid.play().catch(() => {});
      } else {
        if (vid) { vid.pause(); vid.removeAttribute("src"); vid.load(); vid.style.display = "none"; }
        img.style.display = "";
        img.src = src;
      }
      countEl.textContent = pad(idx + 1) + " / " + pad(imgs.length);
      [...thumbs.children].forEach((t, k) => t.classList.toggle("is-active", k === idx));
    };
    const open = (card) => {
      folder = card.dataset.folder;
      imgs = card.dataset.imgs.split(",").map((s) => folder + "/" + s.trim());
      titleEl.textContent = card.dataset.title || "";
      catEl.textContent = card.dataset.cat || "";
      descEl.textContent = card.dataset.desc || "";
      tagsEl.innerHTML = (card.dataset.tags || "").split(",").filter(Boolean)
        .map((t) => "<span>" + t.trim() + "</span>").join("");
      if (card.dataset.web) {
        webEl.style.display = "inline-flex";
        webEl.href = card.dataset.web;
        webEl.innerHTML = (card.dataset.weblabel || "Voir le site") + " <span>→</span>";
      } else {
        webEl.style.display = "none";
        webEl.removeAttribute("href");
        webEl.innerHTML = "";
      }
      thumbs.innerHTML = imgs.map((s, k) => {
        const poster = isVideo(s) ? folder + "/cover.jpg" : s;
        return '<img src="' + poster + '" data-k="' + k + '" alt="">';
      }).join("");
      [...thumbs.children].forEach((t) => t.addEventListener("click", () => show(+t.dataset.k)));
      show(0);
      lightbox.classList.add("is-open");
      document.body.classList.add("no-scroll");
    };
    const close = () => {
      lightbox.classList.remove("is-open");
      document.body.classList.remove("no-scroll");
      if (vid) vid.pause();
    };
    $$("[data-folder]").forEach((card) =>
      card.addEventListener("click", (e) => { e.preventDefault(); open(card); })
    );
    $("#lbClose").addEventListener("click", close);
    $("#lbPrev").addEventListener("click", () => show(idx - 1));
    $("#lbNext").addEventListener("click", () => show(idx + 1));
    lightbox.addEventListener("click", (e) => { if (e.target === lightbox) close(); });
    document.addEventListener("keydown", (e) => {
      if (!lightbox.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowRight") show(idx + 1);
      else if (e.key === "ArrowLeft") show(idx - 1);
    });
  }
})();
