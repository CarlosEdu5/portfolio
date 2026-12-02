(function () {
  const D = CE.data,
    C = D.contact,
    $ = (s) => document.querySelector(s),
    $$ = (s) => document.querySelectorAll(s);
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const norm = (s) =>
    s
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const map = $("#map"),
    panel = $("#panel"),
    body = $("#panelBody"),
    pal = $("#palette"),
    term = $("#term"),
    loader = $("#loader");
  let cur = null,
    booted = false,
    tm;
  const dest = (id) => CE.dests.find((d) => d.id === id);
  const tags = (a) =>
    a.map((t) => `<span class="tag">${esc(t)}</span>`).join("");
  const short = (u) => esc(u.replace(/^https?:\/\/(www\.)?/, ""));
  const head = (d, t) =>
    `<p class="k rise">${d.code} / ${d.label.toUpperCase()}</p><h2 class="big rise" id="panelTitle"${t ? "" : " data-scr"}>${t || esc(d.label)}</h2>`;
  const tl = (a) =>
    a
      .map(
        (e) =>
          `<div class="tl rise"><i></i><p class="st">${esc(e.when)}</p><h3>${esc(e.title)}</h3><p class="mute">${esc(e.text)}</p></div>`,
      )
      .join("");
  const doc = (a) =>
    a
      .map(
        (e) =>
          `<p><b>${esc(e.title)}</b> — ${esc(e.when)}<br>${esc(e.text)}</p>`,
      )
      .join("");

  function plist(q, f) {
    const L = D.projects.filter(
      (p) =>
        (f === "all" || p.status === f) &&
        norm(p.name + p.desc + p.tech.join(" ")).includes(norm(q)),
    );
    return L.length
      ? L.map((p, i) => {
          const ls = [
            p.repo && { label: "GitHub", url: p.repo },
            p.demo && { label: "Demo", url: p.demo },
            ...p.links,
          ].filter(Boolean);
          return `<article class="row"><span class="n">${String(i + 1).padStart(2, "0")}</span><div><button class="pname" aria-expanded="false">${esc(p.name)}</button><div>${tags(p.tech)}</div><div class="detail" hidden><p>${esc(p.desc)}</p><p>${ls.length ? ls.map((l) => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join("") : "Links em breve."}</p></div></div><span class="st">${esc(p.status)}</span></article>`;
        }).join("")
      : '<p class="mute">Nenhum projeto encontrado.</p>';
  }
  function tsvg() {
    const S = D.skills,
      n = S.length,
      P = S.map((s, i) => {
        const a = -Math.PI / 2 + (i * 6.2832) / n;
        return [200 + 135 * Math.cos(a), 150 + 105 * Math.sin(a)];
      });
    let g = P.map(
      (p) => `<line x1="200" y1="150" x2="${p[0]}" y2="${p[1]}"/>`,
    ).join("");
    const w = S.map((s, i) => (s.web ? i : -1)).filter((i) => i >= 0);
    w.forEach((a, k) => {
      const b = w[(k + 1) % w.length];
      if (a !== b)
        g += `<line class="w" x1="${P[a][0]}" y1="${P[a][1]}" x2="${P[b][0]}" y2="${P[b][1]}"/>`;
    });
    g += '<circle cx="200" cy="150" r="6" class="hub"/>';
    S.forEach(
      (s, i) =>
        (g += `<g class="tn" tabindex="0" role="button" data-i="${i}" aria-label="${esc(s.id)}" transform="translate(${P[i][0]} ${P[i][1]})"><circle r="16" class="hit"/><circle r="6"/><text y="-14" text-anchor="middle">${esc(s.id)}</text></g>`),
    );
    return g;
  }
  function tsel(i) {
    const s = D.skills[i],
      rel = D.projects.filter((p) => p.tech.includes(s.id)).map((p) => p.name);
    $$(".tn").forEach((g, k) => g.classList.toggle("on", k === i));
    $("#tinfo").innerHTML =
      `<p class="st">${esc(s.level)}</p><h3>${esc(s.id)}</h3><p><b>Na prática:</b> ${esc(s.know)}</p><p><b>Aprendizado:</b> ${esc(s.learn)}</p><p><b>Projetos:</b> ${rel.length ? rel.map(esc).join(", ") : "—"}</p>`;
  }

  const R = {
    identidade(d) {
      const [a, b] = D.name.split(" ");
      return (
        head(d, `${esc(a)}<br><em>${esc(b)}</em>`) +
        `<p class="role rise">${esc(D.role)} · ${esc(D.goal)}</p><p class="lead rise">${esc(D.intro)}</p><div class="two rise"><div><h3 class="k">Interesses</h3>${tags(D.interests)}</div><div><h3 class="k">Como eu trabalho</h3>${tags(D.traits)}</div></div><p class="rise"><button class="btn" data-go="projetos" data-mag>Ver projetos <span>→</span></button><button class="btn" data-go="contato" data-mag>Falar comigo <span>→</span></button></p>`
      );
    },
    projetos(d) {
      const st = [...new Set(D.projects.map((p) => p.status))];
      return (
        head(d) +
        `<div class="tools2 rise"><input id="q" type="search" placeholder="Buscar projeto ou tecnologia…" aria-label="Buscar projetos"><div id="chips"><button class="chip on" data-f="all">Todos</button>${st.map((s) => `<button class="chip" data-f="${esc(s)}">${esc(s)}</button>`).join("")}</div></div><div id="plist" class="rise">${plist("", "all")}</div>`
      );
    },
    tecnologias(d) {
      return (
        head(d) +
        `<div class="tech rise"><svg viewBox="0 0 400 300" id="tsvg" role="group" aria-label="Mapa de tecnologias">${tsvg()}</svg><div id="tinfo" aria-live="polite"></div></div>`
      );
    },
    experiencia(d) {
      return head(d) + `<div class="line">${tl(D.experience)}</div>`;
    },
    educacao(d) {
      return (
        head(d) +
        `<div class="line">${tl(D.education)}</div><h3 class="k rise">Idiomas</h3>${D.languages.map((l) => `<p class="rise"><b>${esc(l[0])}</b> <span class="mute">— ${esc(l[1])}</span></p>`).join("")}`
      );
    },
    certificados(d) {
      return (
        head(d) +
        D.certs
          .map(
            (c) =>
              `<div class="row rise"><span class="n">${esc(c.code)}</span><h3>${esc(c.title)}</h3><span class="st">${esc(c.status)}</span></div>`,
          )
          .join("")
      );
    },
    contato(d) {
      const L = [
        ["E-mail", C.email, "mailto:" + C.email],
        ["WhatsApp", C.phone, "https://wa.me/" + C.whatsapp],
        ["LinkedIn", C.linkedin, C.linkedin],
        C.github && ["GitHub", C.github, C.github],
      ].filter(Boolean);
      return (
        head(d) +
        `<div class="links rise">${L.map((l) => `<a class="row" href="${esc(l[2])}"${/^mailto/.test(l[2]) ? "" : ' target="_blank" rel="noopener"'}><span class="st">${l[0]}</span><span>${/^mailto/.test(l[2]) ? esc(l[1]) : short(l[1])}</span><span>↗</span></a>`).join("")}</div><form id="cf" class="rise" novalidate><label>Nome<input name="name" autocomplete="name" required></label><label>E-mail<input name="email" type="email" autocomplete="email" required></label><label>Mensagem<textarea name="message" rows="5" required></textarea></label><input class="hp" name="website" tabindex="-1" autocomplete="off" aria-hidden="true"><button class="btn" data-mag>Enviar mensagem <span>→</span></button><p class="status" role="status"></p></form>`
      );
    },
    curriculo(d) {
      return (
        head(d) +
        `<article class="doc rise"><h3>${esc(D.name)}</h3><p>${esc(D.role)} · ${esc(D.goal)}</p><p>${esc(C.email)} · ${esc(C.phone)} · ${short(C.linkedin)}</p><h4>Resumo profissional</h4><p>${esc(D.intro)}</p><h4>Formação</h4>${doc(D.education)}<h4>Experiência</h4>${doc(D.experience)}<h4>Habilidades técnicas</h4><p>${D.skills.map((s) => esc(s.id) + " (" + esc(s.level) + ")").join(" · ")}</p><h4>Certificações</h4>${D.certs.map((c) => `<p>${esc(c.title)} — ${esc(c.status)}</p>`).join("")}<h4>Idiomas</h4><p>${D.languages.map((l) => esc(l[0]) + ": " + esc(l[1])).join(" · ")}</p><h4>Competências</h4><p>${D.traits.map(esc).join(" · ")}</p></article><p class="rise no-print"><button class="btn" id="pdf" data-mag>Baixar PDF <span>↓</span></button></p><p class="mute no-print">Na janela que abrir, escolha “Salvar como PDF”. O arquivo sai com texto real, legível por sistemas ATS.</p>`
      );
    },
  };

  function scr(el) {
    if (reduce) return;
    const t = el.textContent,
      G = "01<>/_-+=#";
    let n = 0;
    const iv = setInterval(() => {
      el.textContent = [...t]
        .map((c, i) =>
          i < n || c === " " ? c : G[(Math.random() * G.length) | 0],
        )
        .join("");
      if (++n > t.length) {
        clearInterval(iv);
        el.textContent = t;
      }
    }, 40);
  }
  const msg = (el, t, err) => {
    el.textContent = t;
    el.classList.toggle("err", !!err);
  };
  function pdf() {
    const t = document.title;
    document.title = "Curriculo-Carlos-Eduardo";
    addEventListener("afterprint", () => (document.title = t), { once: true });
    print();
  }

  function bind(id) {
    if (id === "projetos") {
      const q = $("#q");
      let f = "all";
      const upd = () => ($("#plist").innerHTML = plist(q.value, f));
      q.oninput = upd;
      $("#chips").onclick = (e) => {
        const b = e.target.closest(".chip");
        if (!b) return;
        f = b.dataset.f;
        $$(".chip").forEach((c) => c.classList.toggle("on", c === b));
        upd();
      };
      $("#plist").onclick = (e) => {
        const b = e.target.closest(".pname");
        if (!b) return;
        const x = b.parentElement.querySelector(".detail"),
          o = b.getAttribute("aria-expanded") === "true";
        b.setAttribute("aria-expanded", !o);
        x.hidden = o;
      };
    }
    if (id === "tecnologias") {
      tsel(0);
      const s = $("#tsvg");
      s.onclick = (e) => {
        const g = e.target.closest(".tn");
        g && tsel(+g.dataset.i);
      };
      s.onkeydown = (e) => {
        if (e.key === "Enter" || e.key === " ") {
          const g = e.target.closest(".tn");
          if (g) {
            e.preventDefault();
            tsel(+g.dataset.i);
          }
        }
      };
    }
    if (id === "curriculo") $("#pdf").onclick = pdf;
    if (id === "contato")
      $("#cf").onsubmit = async (e) => {
        e.preventDefault();
        const f = e.target,
          d = Object.fromEntries(new FormData(f)),
          st = f.querySelector(".status"),
          er = [];
        if (d.website) return;
        if (d.name.trim().length < 2) er.push("Informe seu nome.");
        if (!/^\S+@\S+\.\S+$/.test(d.email))
          er.push("Informe um e-mail válido.");
        if (d.message.trim().length < 10)
          er.push("Escreva uma mensagem com pelo menos 10 caracteres.");
        if (er.length) return msg(st, er.join(" "), 1);
        if (!C.formEndpoint) {
          location.href = `mailto:${C.email}?subject=${encodeURIComponent("Contato pelo portfólio — " + d.name)}&body=${encodeURIComponent(d.message + "\n\n" + d.name + " (" + d.email + ")")}`;
          return msg(st, "Abrindo seu app de e-mail para finalizar o envio…");
        }
        msg(st, "Enviando…");
        try {
          const r = await fetch(C.formEndpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              name: d.name,
              email: d.email,
              message: d.message,
            }),
          });
          if (!r.ok) throw 0;
          f.reset();
          msg(st, "Mensagem enviada. Obrigado!");
        } catch (_) {
          msg(
            st,
            "Não consegui enviar agora. Tente de novo ou use o e-mail acima.",
            1,
          );
        }
      };
  }

  function open(id, push) {
    const d = dest(id);
    if (!d) return;
    cur = id;
    body.innerHTML = R[id](d);
    body.scrollTop = 0;
    body
      .querySelectorAll(".rise")
      .forEach((e, i) => e.style.setProperty("--i", i));
    panel.hidden = false;
    $("#panelCode").textContent = d.code + " // " + d.label.toUpperCase();
    void panel.offsetWidth;
    panel.classList.add("open");
    map.inert = true;
    document.body.classList.add("in-panel");
    $("#hint").classList.add("off");
    CE.universe.setSel(id);
    bind(id);
    const t = $("[data-scr]");
    t && scr(t);
    if (push !== false && location.hash !== "#" + id)
      history.pushState(null, "", "#" + id);
    setTimeout(() => body.focus({ preventScroll: true }), 60);
  }
  function close(push) {
    if (!cur) return;
    const old = cur;
    cur = null;
    panel.classList.remove("open");
    map.inert = false;
    document.body.classList.remove("in-panel");
    CE.universe.setSel(null);
    setTimeout(() => {
      if (!cur) panel.hidden = true;
    }, 700);
    if (push !== false)
      history.pushState(null, "", location.pathname + location.search);
    const n = $('.node[data-id="' + old + '"]');
    n && n.focus();
  }
  CE.open = open;
  body.onscroll = () =>
    ($("#prog").style.transform =
      `scaleX(${body.scrollTop / Math.max(1, body.scrollHeight - body.clientHeight)})`);
  $("#back").onclick = () => close();
  $("#brand").onclick = (e) => {
    e.preventDefault();
    close();
  };
  document.addEventListener("click", (e) => {
    const g = e.target.closest("[data-go]");
    if (g) open(g.dataset.go);
  });
  addEventListener("popstate", () => {
    const id = location.hash.slice(1);
    dest(id) ? open(id, false) : close(false);
  });

  /* paleta de comandos (Ctrl+K) */
  const acts = [
    ...CE.dests.map((d) => ({
      t: d.code + " · " + d.label,
      k: d.label,
      run: () => open(d.id),
    })),
    { t: ">_ Terminal", k: "terminal comandos", run: () => openTerm() },
    {
      t: "@ Enviar e-mail",
      k: "email contato",
      run: () => {
        location.href = "mailto:" + C.email;
      },
    },
  ];
  let pi = 0,
    pl = [];
  function renderPal() {
    const q = norm($("#palIn").value);
    pl = acts.filter((a) => norm(a.t + a.k).includes(q));
    pi = Math.min(pi, Math.max(pl.length - 1, 0));
    $("#palList").innerHTML =
      pl
        .map(
          (a, i) =>
            `<li role="option" aria-selected="${i === pi}" data-i="${i}">${esc(a.t)}</li>`,
        )
        .join("") || '<li class="mute">Nada encontrado</li>';
  }
  function openPal() {
    term.hidden = true;
    pal.hidden = false;
    $("#palIn").value = "";
    pi = 0;
    renderPal();
    $("#palIn").focus();
  }
  function closeOv() {
    pal.hidden = true;
    term.hidden = true;
  }
  const runAct = (a) => {
    closeOv();
    a.run();
  };
  $("#palIn").oninput = () => {
    pi = 0;
    renderPal();
  };
  $("#palIn").onkeydown = (e) => {
    if (e.key === "ArrowDown") {
      pi = Math.min(pi + 1, pl.length - 1);
      renderPal();
      e.preventDefault();
    } else if (e.key === "ArrowUp") {
      pi = Math.max(pi - 1, 0);
      renderPal();
      e.preventDefault();
    } else if (e.key === "Enter" && pl[pi]) runAct(pl[pi]);
  };
  $("#palList").onclick = (e) => {
    const li = e.target.closest("li[data-i]");
    li && runAct(pl[+li.dataset.i]);
  };
  pal.onclick = (e) => {
    if (e.target === pal) closeOv();
  };
  term.onclick = (e) => {
    if (e.target === term) closeOv();
  };

  /* terminal */
  const out = $("#termOut"),
    tin = $("#termIn"),
    hist = [];
  let hi = 0;
  const tsay = (t) => {
    out.textContent += t + "\n";
    out.scrollTop = out.scrollHeight;
  };
  const nav = {
    about: "identidade",
    projects: "projetos",
    skills: "tecnologias",
    experience: "experiencia",
    education: "educacao",
    certs: "certificados",
    contact: "contato",
    resume: "curriculo",
  };
  function openTerm() {
    pal.hidden = true;
    term.hidden = false;
    if (!out.textContent)
      tsay(
        'CARLOS EDUARDO // UNIVERSE v1.0\nDigite "help" para ver os comandos.\n',
      );
    tin.focus();
  }
  tin.onkeydown = (e) => {
    if (e.key === "ArrowUp" && hist.length) {
      hi = Math.max(hi - 1, 0);
      tin.value = hist[hi];
      e.preventDefault();
    }
    if (e.key !== "Enter") return;
    const c = tin.value.trim().toLowerCase();
    tin.value = "";
    if (!c) return;
    hist.push(c);
    hi = hist.length;
    tsay("$ " + c);
    if (nav[c]) {
      closeOv();
      open(nav[c]);
    } else if (c === "help")
      tsay(
        "about · projects · skills · experience · education · certs · contact · github · resume · clear · exit",
      );
    else if (c === "github") {
      C.github
        ? window.open(C.github, "_blank", "noopener")
        : tsay("GitHub ainda não configurado (veja js/data.js).");
    } else if (c === "clear") out.textContent = "";
    else if (c === "exit") closeOv();
    else if (c === "whoami")
      tsay("carlos — estudante de Engenharia de Software");
    else if (c === "sudo hire carlos") {
      tsay("permissão concedida. abrindo contato…");
      setTimeout(() => {
        closeOv();
        open("contato");
      }, 700);
    } else tsay("comando não encontrado: " + c + " (digite help)");
  };
  $$("[data-act]").forEach(
    (b) =>
      (b.onclick = () =>
        b.dataset.act === "palette" ? openPal() : openTerm()),
  );

  /* teclado */
  function trap(e) {
    if (e.key !== "Tab") return;
    const root = !pal.hidden ? pal : !term.hidden ? term : cur ? panel : null;
    if (!root) return;
    const f = [
      ...root.querySelectorAll("button,a[href],input,textarea,.tn"),
    ].filter(
      (x) =>
        !x.disabled && x.getClientRects().length && !x.classList.contains("hp"),
    );
    if (!f.length) return;
    const a = f[0],
      z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) {
      z.focus();
      e.preventDefault();
    } else if (!e.shiftKey && document.activeElement === z) {
      a.focus();
      e.preventDefault();
    }
  }
  addEventListener("keydown", (e) => {
    if (!booted) {
      if (["Enter", "Escape", " "].includes(e.key)) {
        e.preventDefault();
        done();
      }
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      pal.hidden ? openPal() : closeOv();
      return;
    }
    if (e.key === "Escape") {
      !pal.hidden || !term.hidden ? closeOv() : close();
      return;
    }
    const typing = /INPUT|TEXTAREA/.test(document.activeElement.tagName);
    if (e.key === "`" && !typing) {
      e.preventDefault();
      openTerm();
      return;
    }
    if (!cur && pal.hidden && term.hidden && /^Arrow/.test(e.key)) {
      const ns = [...$$(".node")],
        i = ns.indexOf(document.activeElement),
        d = /Right|Down/.test(e.key) ? 1 : -1;
      ns[(i + d + ns.length) % ns.length].focus();
      e.preventDefault();
    }
    trap(e);
  });

  /* cursor + botões magnéticos */
  const ring = $("#ring");
  let mag = null;
  addEventListener(
    "pointermove",
    (e) => {
      if (e.pointerType === "touch") return;
      ring.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      ring.classList.toggle(
        "big",
        !!e.target.closest("button,a,input,textarea,.tn"),
      );
      const m = e.target.closest("[data-mag]");
      if (mag && mag !== m) {
        mag.style.transform = "";
        mag = null;
      }
      if (m && !reduce) {
        const r = m.getBoundingClientRect();
        m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.2}px,${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
        mag = m;
      }
    },
    { passive: true },
  );

  /* abertura */
  const msgs = [
    "INICIANDO AMBIENTE…",
    "ESTABELECENDO CONEXÃO…",
    "CARREGANDO MAPA DIGITAL…",
    "IDENTIFICANDO DESTINOS…",
    "SISTEMA ONLINE.",
  ];
  let li = 0;
  function step() {
    $("#loaderLog").textContent = msgs[li++];
    tm = setTimeout(
      li < msgs.length ? step : done,
      li < msgs.length ? 340 : 500,
    );
  }
  function done() {
    if (booted) return;
    booted = true;
    clearTimeout(tm);
    loader.classList.add("done");
    try {
      sessionStorage.setItem("ce-seen", "1");
    } catch (_) {}
    const id = location.hash.slice(1);
    if (dest(id)) open(id, false);
  }
  $("#skip").onclick = done;
  let seen = false;
  try {
    seen = !!sessionStorage.getItem("ce-seen");
  } catch (_) {}
  if (seen || reduce) {
    loader.style.display = "none";
    done();
  } else step();
})();
