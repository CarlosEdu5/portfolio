(function () {
  const cv = document.getElementById("universe"),
    ctx = cv.getContext("2d"),
    box = document.getElementById("nodes");
  const map = document.getElementById("map"),
    core = document.querySelector(".core");
  const reduce = matchMedia("(prefers-reduced-motion:reduce)").matches;
  let W,
    H,
    R,
    ratio,
    rot,
    P = [],
    mx = 0,
    my = 0,
    sx = 0,
    sy = 0,
    sel = -1,
    hov = -1,
    last = performance.now(),
    raf = 0;

  const N = CE.dests.map((d, i) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "node";
    el.dataset.id = d.id;
    el.setAttribute("aria-label", "Abrir " + d.label);
    el.innerHTML =
      '<i class="g s' +
      i +
      '"></i><span class="l"><b>' +
      d.code +
      "</b>" +
      d.label +
      "</span>";
    el.onpointerenter = el.onfocus = () => {
      hov = i;
      draw();
    };
    el.onpointerleave = el.onblur = () => {
      hov = -1;
      draw();
    };
    el.onclick = () => CE.open(d.id);
    box.appendChild(el);
    return {
      el,
      i,
      a: (i * Math.PI) / 4 + 0.4,
      sp: 0.00011 / Math.sqrt(0.3 + i * 0.096),
      x: 0,
      y: 0,
      d: 0,
      w: 100,
    };
  });

  function size() {
    const dpr = Math.min(devicePixelRatio || 1, 2),
      nr = innerWidth < 700;
    W = innerWidth;
    H = innerHeight;
    cv.width = W * dpr;
    cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ratio = nr ? 1.15 : 0.5;
    rot = nr ? 0 : -0.2;
    R = Math.min(W * (nr ? 0.36 : 0.38), (H * 0.4) / (0.97 * ratio));
    core.style.width = R * 0.36 + "px";
    P = Array.from({ length: nr ? 34 : 70 }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.15,
      vy: (Math.random() - 0.5) * 0.15,
      z: Math.random() * 0.8 + 0.2,
      px: 0,
      py: 0,
    }));
    N.forEach((n) => (n.w = n.el.offsetWidth));
    draw();
  }
  function draw() {
    if (reduce) frame(performance.now());
  }

  function frame(now) {
    const dt = Math.min(now - last, 50);
    last = now;
    sx += (mx - sx) * 0.06;
    sy += (my - sy) * 0.06;
    const cx = W / 2 - sx * 14,
      cy = H / 2 - sy * 10,
      k = sel >= 0 ? 0.3 : 1,
      c = Math.cos(rot),
      s = Math.sin(rot);
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 1;
    N.forEach((n) => {
      const rad = R * (0.3 + n.i * 0.096),
        on = n.i === sel || n.i === hov;
      ctx.strokeStyle = on
        ? "rgba(179,40,63,.85)"
        : "rgba(244,239,238," + (n.i % 2 ? 0.06 : 0.1) + ")";
      ctx.setLineDash(n.i % 2 ? [3, 7] : []);
      ctx.beginPath();
      ctx.ellipse(cx, cy, rad, rad * ratio, rot, 0, 6.2832);
      ctx.stroke();
      if (!reduce && n.i !== hov) n.a += n.sp * dt * k;
      const ex = rad * Math.cos(n.a),
        ey = rad * ratio * Math.sin(n.a);
      n.x = cx + ex * c - ey * s - sx * (6 + n.i * 2);
      n.y = cy + ex * s + ey * c - sy * (6 + n.i * 2);
      n.d = Math.sin(n.a);
    });
    ctx.setLineDash([]);
    ctx.strokeStyle = "rgba(244,239,238,.07)";
    ctx.beginPath();
    N.forEach((n, i) => (i ? ctx.lineTo(n.x, n.y) : ctx.moveTo(n.x, n.y)));
    ctx.stroke();
    const a = N[sel >= 0 ? sel : hov];
    if (a) {
      ctx.strokeStyle = "#b3283f";
      ctx.setLineDash([6, 6]);
      ctx.lineDashOffset = -now * 0.02;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(a.x, a.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    const rc = R * 0.2;
    ctx.strokeStyle = "rgba(179,40,63,.6)";
    ctx.beginPath();
    for (let q = 0; q < 24; q++) {
      const t = q * 0.2618 + now * 0.00004,
        l = q % 6 ? 5 : 11;
      ctx.moveTo(cx + Math.cos(t) * rc, cy + Math.sin(t) * rc);
      ctx.lineTo(cx + Math.cos(t) * (rc + l), cy + Math.sin(t) * (rc + l));
    }
    ctx.stroke();
    ctx.strokeStyle = "rgba(244,239,238,.12)";
    ctx.beginPath();
    ctx.arc(cx, cy, rc, 0, 6.2832);
    ctx.stroke();
    ctx.fillStyle = "#f4efee";
    P.forEach((p) => {
      if (!reduce) {
        p.x += p.vx * dt * 0.06;
        p.y += p.vy * dt * 0.06;
        if (p.x < 0) p.x = W;
        if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H;
        if (p.y > H) p.y = 0;
      }
      p.px = p.x - sx * 22 * p.z;
      p.py = p.y - sy * 16 * p.z;
      ctx.globalAlpha = 0.15 + 0.4 * p.z;
      ctx.fillRect(p.px, p.py, p.z * 1.8, p.z * 1.8);
    });
    ctx.globalAlpha = 1;
    ctx.lineWidth = 0.6;
    for (let i = 0; i < P.length; i++)
      for (let j = i + 1; j < P.length; j++) {
        const dx = P[i].px - P[j].px,
          dy = P[i].py - P[j].py,
          d2 = dx * dx + dy * dy;
        if (d2 < 9000) {
          ctx.strokeStyle = "rgba(244,239,238," + 0.14 * (1 - d2 / 9000) + ")";
          ctx.beginPath();
          ctx.moveTo(P[i].px, P[i].py);
          ctx.lineTo(P[j].px, P[j].py);
          ctx.stroke();
        }
      }
    ctx.fillStyle = "rgba(167,155,160,.7)";
    ctx.font = '10px "IBM Plex Mono",monospace';
    ctx.fillText(
      "X " +
        ((sx * 100) | 0) +
        "  Y " +
        ((sy * 100) | 0) +
        "  T " +
        ((now / 1000) | 0) +
        "s",
      W - 140,
      H - 20,
    );
    N.forEach((n) => {
      const f = n.x > W / 2,
        on = n.i === sel || n.i === hov;
      n.el.classList.toggle("flip", f);
      n.el.classList.toggle("on", n.i === sel);
      n.el.style.transform =
        "translate3d(" +
        (f ? n.x - n.w + 17 : n.x - 17) +
        "px," +
        n.y +
        "px,0) translateY(-50%)";
      n.el.style.opacity = on
        ? 1
        : sel >= 0
          ? 0.35
          : 0.55 + (0.45 * (n.d + 1)) / 2;
      n.el.style.zIndex = on ? 30 : 10 + Math.round(n.d * 5) + 5;
    });
    core.style.transform =
      "translate(-50%,-50%) translate(" + -sx * 14 + "px," + -sy * 10 + "px)";
    map.style.setProperty("--px", -sx * 18 + "px");
    map.style.setProperty("--py", -sy * 18 + "px");
    if (!reduce && !document.hidden) raf = requestAnimationFrame(frame);
  }

  addEventListener(
    "pointermove",
    (e) => {
      mx = (e.clientX / W - 0.5) * 2;
      my = (e.clientY / H - 0.5) * 2;
      draw();
    },
    { passive: true },
  );
  let rt;
  addEventListener("resize", () => {
    clearTimeout(rt);
    rt = setTimeout(size, 150);
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !reduce) {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
  });
  CE.universe = {
    setSel(id) {
      sel = id ? CE.dests.findIndex((d) => d.id === id) : -1;
      draw();
    },
  };
  size();
  if (document.fonts) document.fonts.ready.then(size);
  if (!reduce) raf = requestAnimationFrame(frame);
})();
