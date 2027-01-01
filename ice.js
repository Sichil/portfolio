"use strict";

function playIceIntro() {
  const gate = document.getElementById("ice");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  if (motion.matches || gate.open || !gate.showModal) return;
  gate.classList.remove("breaking");

  const screen = gate.querySelector("canvas");
  const ctx = screen.getContext("2d");
  if (!ctx) return;
  const meter = gate.querySelector("progress");
  const hint = document.getElementById("ice-hint");
  const skip = document.getElementById("ice-skip");
  const ice = document.createElement("canvas");
  const base = ice.getContext("2d");
  const frost = new Image();
  const crystal = new Image();
  const events = new AbortController();
  const signal = events.signal;
  const tau = Math.PI * 2;
  const words = ["< />", "const", "0xFF", "=>", "async", "{}", "let", "await",
    "CSS", "return", "π", "git", "fn()", "++", "true", "break;"];
  const order = [5, 13, 2, 10, 7, 15, 4, 12, 1, 9, 6, 14, 3, 11, 0, 8];
  let w, h, size, ratio, cx, cy, radius;
  let edges = [], pieces = [], hits = [], sparks = [];
  let target = 0, progress = 0, burst = 0, frame, last = -40;
  const limit = x => Math.max(0, Math.min(1, x));
  const ease = x => 1 - (1 - limit(x)) ** 3;
  const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

  function enter() {
    if (signal.aborted) return;
    events.abort();
    cancelAnimationFrame(frame);
    gate.close();
    // 弹窗关闭会恢复触发按钮的焦点。重播结束后让键盘顺序从首页开始。
    if (document.activeElement.id === "replay") {
      document.querySelector(".brand").focus({ preventScroll: true });
      window.scrollTo({ top: 0, behavior: "instant" });
    }
    ice.width = screen.width = 0;
    pieces = edges = hits = sparks = [];
    frost.onload = crystal.onload = null;
  }

  function glow(c, x, y, r, color) {
    const light = c.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, color);
    light.addColorStop(1, "rgba(20,145,255,0)");
    c.fillStyle = light;
    c.fillRect(x - r, y - r, 2 * r, 2 * r);
  }

  function star(c, x, y, r) {
    c.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = tau * i / 8;
      const d = i % 2 ? r * .15 : r;
      c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
    }
    c.closePath();
    c.fill();
  }

  // 冰面和雪晶只在尺寸或贴图变化时合成。竖屏旋转冰面，保留四周的霜花。
  function paintIce() {
    base.setTransform(ratio, 0, 0, ratio, 0, 0);
    base.fillStyle = "#031839";
    base.fillRect(0, 0, w, h);
    if (frost.naturalWidth) {
      base.save();
      if (h > w) {
        base.translate(w, 0);
        base.rotate(Math.PI / 2);
      }
      base.drawImage(frost, 0, 0, Math.max(w, h), Math.min(w, h));
      base.restore();
    }
    glow(base, cx, cy, radius * 2.1, "#186cbb9e");
    base.save();
    base.translate(cx, cy);
    base.strokeStyle = "#abe9ff69";
    base.lineWidth = .8;
    for (const r of [.94, 1, 1.13]) {
      base.setLineDash(r === 1 ? [] : r > 1 ? [1, 6] : [16, 11, 2, 11]);
      base.beginPath();
      base.arc(0, 0, radius * r, 0, tau);
      base.stroke();
    }
    base.setLineDash([]);
    for (let i = 0; i < 120; i++) {
      base.rotate(tau / 120);
      const d = i % 10 === 0 ? 8 : i % 5 === 0 ? 4 : 1.5;
      base.fillStyle = i % 5 === 0 ? "#ddfaff" : "#aadfff88";
      base.fillRect(-.55, radius + 3, 1.1, d);
      if (i % 10 === 0) star(base, 0, radius * 1.13, i % 30 === 0 ? 9 : 4);
    }
    const r = radius * .88;
    if (crystal.naturalWidth) {
      base.shadowColor = "#5beaff";
      base.shadowBlur = 15 * ratio;
      base.drawImage(crystal, -r, -r, 2 * r, 2 * r);
    } else {
      base.fillStyle = "#acf8ff";
      for (let i = 0; i < 6; i++) {
        base.rotate(tau / 6);
        base.fillRect(-1, 0, 2, r);
        star(base, 0, r * .72, r * .18);
      }
    }
    base.restore();
  }

  // 共用同一条锯齿边生成裂缝与相邻冰块，保证破碎时两侧吻合。
  function buildMesh() {
    let seed = 2801;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const jitter = amount => (rand() - .5) * amount;
    edges = []; pieces = []; hits = []; sparks = [];
    const center = [cx, cy];
    const rings = [0, .23, .48, .74, 1.04].map((level, j) =>
      order.map((_, i) => {
        if (!j) return center;
        const side = Math.floor(i / 4);
        const u = (i % 4) / 4 + (i % 4 ? jitter(.13) : 0);
        const end = [[w * u, 0], [w, h * u], [w * (1 - u), h], [0, h * (1 - u)]][side];
        return mix(center, end, level + (j === 4 ? 0 : jitter(.145)));
      })
    );

    function fracture(a, b, strike, delay, inward, main) {
      const dx = b[0] - a[0], dy = b[1] - a[1];
      const steps = Math.max(5, Math.ceil(Math.hypot(dx, dy) / 13));
      const points = [a];
      for (let k = 1; k < steps; k++) {
        const p = mix(a, b, k / steps);
        const offset = jitter(.65) / steps + Math.sin(k * Math.PI / steps) * jitter(.03);
        points.push([p[0] + dy * offset, p[1] - dx * offset]);
      }
      points.push(b);
      const path = inward ? points.slice().reverse() : points;
      edges.push({ path, strike, delay, main, weight: .5 + rand() * .9 });
      // 发丝状分支从主裂纹侧面分叉。
      if (main) {
        const p = path[Math.floor(steps * .4)];
        const sign = rand() > .5 ? 1 : -1;
        const q = [p[0] + dx * .18 + dy * .24 * sign, p[1] + dy * .18 - dx * .24 * sign];
        const m = mix(p, q, .55);
        edges.push({ path: [p, [m[0] + jitter(9), m[1] + jitter(9)], q],
          strike, delay: delay + 65, main: false, weight: .68 });
        const branch = [path[Math.floor(steps * .7)]];
        for (let k = 1; k <= 6; k++) {
          const offset = sign * (.04 * k + jitter(.05));
          branch.push([branch[0][0] - dy * offset + dx * .04 * k,
            branch[0][1] + dx * offset + dy * .04 * k]);
        }
        edges.push({ path: branch, strike, delay: delay + 105, main: false, weight: .58 });
      }
      return points;
    }

    const rays = [], arcs = [];
    for (let j = 0; j < 4; j++) {
      rays[j] = []; arcs[j] = [];
      for (let i = 0; i < 16; i++) {
        const next = (i + 1) % 16;
        const strike = order.indexOf(i);
        const contact = strike % 3 === 0 ? 3 : 2;
        if (!j) {
          hits[strike] = { point: rings[contact][i], angle: jitter(.42), word: words[strike] };
        }
        const delay = Math.max(0, j < contact ? contact - j - 1 : j - contact);
        rays[j][i] = fracture(rings[j][i], rings[j + 1][i], strike, delay * 86, j < contact, true);
        const later = Math.max(strike, order.indexOf(next));
        arcs[j][i] = j ? fracture(rings[j][i], rings[j][next], later, rand() * 190, strike > order.indexOf(next), false) : [center];
      }
    }

    for (let j = 0; j < 4; j++) {
      for (let i = 0; i < 16; i++) {
        const next = (i + 1) % 16;
        const polygon = [...rays[j][i], ...(arcs[j + 1]?.[i] || []),
          ...rays[j][next].slice().reverse(), ...arcs[j][i].slice().reverse()];
        const xList = polygon.map(p => p[0]), yList = polygon.map(p => p[1]);
        const left = Math.min(...xList), top = Math.min(...yList);
        const width = Math.max(...xList) - left, height = Math.max(...yList) - top;
        const x = left + width / 2, y = top + height / 2;
        const shape = new Path2D();
        for (const p of polygon) shape.lineTo(p[0], p[1]);
        shape.closePath();
        pieces.push({ x, y, left, top, width, height, shape,
          delay: j * .064 + rand() * .1, speed: 1 + rand() * 1.8,
          vx: (x - cx) * 1.25 + jitter(size * .34),
          vy: (y - cy) * 1.05 - size * (.12 + rand() * .38),
          spin: jitter(4), turn: jitter(7), depth: jitter(.9) });
      }
    }
    // 贴近文字的撞击点向外侧弹出代码，给提示保留阅读空间。
    const text = gate.querySelector(".ice-copy").getBoundingClientRect();
    const gap = Math.min(w * .38, hint.offsetWidth / 2 + 28);
    for (const hit of hits) {
      const [x, y] = hit.point;
      hit.shift = y >= text.top - 5 && y <= text.bottom + 65 && Math.abs(x - cx) < gap
        ? Math.sign(x - cx || 1) * (gap - Math.abs(x - cx)) : 0;
    }
    for (let i = 0; i < 100; i++) {
      sparks.push({ x: rand() * w, y: rand() * h, phase: rand() * tau, r: .5 + rand() ** 5 * 3.5 });
    }
  }
  // 根据撞击时间沿折线逐段生长，冰缝两侧分别绘制暗部和受光棱边。
  function cracks(time) {
    ctx.save();
    ctx.lineJoin = "round";
    for (const edge of edges) {
      const { path, strike, delay, main, weight } = edge;
      const start = hits[strike].impact;
      if (start == null) continue;
      const t = (time - start - delay) / 185;
      if (t <= 0) continue;
      const length = ease(t) * (path.length - 1);
      ctx.beginPath();
      ctx.moveTo(...path[0]);
      for (let k = 1; k <= length; k++) ctx.lineTo(...path[k]);
      const n = Math.floor(length);
      if (n + 1 < path.length) ctx.lineTo(...mix(path[n], path[n + 1], length - n));
      ctx.lineWidth = weight * (main ? 3 : 1.5);
      ctx.strokeStyle = "#001733ce";
      ctx.stroke();
      if (main) {
        ctx.lineWidth = weight * 6;
        ctx.strokeStyle = "#6cdfff30";
        ctx.stroke();
      }
      ctx.lineWidth = weight * (main ? 1.35 : .75);
      ctx.strokeStyle = t < 1.4 ? "#efffff" : main ? "#a7ebffee" : "#96d8ffc2";
      ctx.save();
      ctx.translate(0, -.9);
      ctx.stroke();
      ctx.restore();
      if (main && t < 2) {
        glow(ctx, ...path[n], 23, "#69eaffb3");
      }
    }
    ctx.restore();
  }

  function impact(hit, time) {
    const age = time - hit.impact;
    if (age > 1060 || age < -210) return;
    const [x, y] = hit.point;
    const travel = limit(-age / 210);
    const fade = limit(1 - age / 1060);
    const t = limit(age / 670);
    ctx.save();
    ctx.translate(x, y);
    if (age >= 0 && age < 670) {
      ctx.globalAlpha = (1 - t) ** 2;
      glow(ctx, 0, 0, size * .15, "#80eaff");
      ctx.beginPath();
      ctx.arc(0, 0, 3 + ease(t) * size * .105, 0, tau);
      ctx.lineWidth = 2 - t;
      ctx.strokeStyle = "#bffaff";
      ctx.stroke();
      ctx.fillStyle = "#fff";
      star(ctx, 0, 0, 30 * (1 - t));
      // 反光的小冰屑带有独立初速度和下落加速度。
      for (let i = 0; i < 17; i++) {
        const a = 2.4 * i + hit.angle;
        const d = size * (.04 + i % 6 * .024) * ease(t);
        ctx.save();
        ctx.translate(d * Math.cos(a), d * Math.sin(a) + 62 * t * t);
        ctx.rotate(a + t * i);
        ctx.fillStyle = i % 2 ? "#68eaff" : "white";
        ctx.beginPath();
        ctx.moveTo(-3, -1);
        ctx.lineTo(4 + i % 4, 0);
        ctx.lineTo(-2, 2);
        ctx.fill();
        ctx.restore();
      }
    }
    // 从雪晶内部射出，击中后回弹并缓慢上浮。
    const away = travel * travel;
    const lift = y < 72 ? -1 : 1;
    ctx.translate((cx - x) * away + hit.shift * ease(t * 2),
      (cy - y) * away - (1 - travel) * (15 + 34 * t) * lift);
    ctx.rotate(hit.angle);
    ctx.globalAlpha = Math.min(1, fade * 1.65, (1 - travel) * 3);
    const font = Math.max(14, Math.min(21, size * .024)) * (1.08 - .36 * travel + .3 * Math.exp(-t * 8));
    ctx.font = "bold " + font + "px Consolas, monospace";
    ctx.textAlign = "center";
    ctx.strokeStyle = "#001433da";
    ctx.lineWidth = 4;
    ctx.strokeText(hit.word, 0, 0);
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#00cdff";
    ctx.fillStyle = "#ceffff";
    ctx.fillText(hit.word, 0, 0);
    ctx.restore();
  }

  // 每块沿自身重心旋转。平面翻转造成缩短，纵深变化产生近大远小的效果。
  function shatter(t) {
    for (const p of pieces) {
      const u = Math.max(0, (t - p.delay) * p.speed);
      if (u > 1.25) continue;
      ctx.save();
      const z = 1 / (1 - p.depth * u);
      ctx.translate(p.x + p.vx * u, p.y + p.vy * u + h * u * u * .85);
      ctx.rotate(p.spin * u);
      ctx.scale(z * Math.cos(p.turn * u), z);
      ctx.translate(-p.x, -p.y);
      ctx.globalAlpha = .78 * limit(1.25 - u * 1.3) * limit((1.26 - t) * 4);
      ctx.strokeStyle = "#bcfaff";
      ctx.lineWidth = 1.8;
      ctx.stroke(p.shape);
      ctx.clip(p.shape);
      ctx.drawImage(ice, p.left * ratio, p.top * ratio, p.width * ratio, p.height * ratio,
        p.left, p.top, p.width, p.height);
      ctx.globalAlpha *= Math.abs(Math.sin(p.turn * u)) * .65;
      ctx.fillStyle = "#c1faff";
      ctx.fillRect(p.left, p.top, p.width, p.height);
      ctx.restore();
    }
    if (t < .45) {
      ctx.globalAlpha = 1 - t / .45;
      glow(ctx, cx, cy, size * (.36 + t * 1.8), "#c4faff");
      ctx.globalAlpha = 1;
    }
  }

  function render(time) {
    const dt = Math.min(55, time - last);
    if (!burst && target === progress && dt < 32 && (!progress ||
        time - hits[Math.ceil(progress) - 1].impact > 1100)) return;
    last = time;
    ctx.clearRect(0, 0, w, h);
    if (burst) {
      const t = (time - burst) / 1000;
      if (t > 1.26) return enter();
      shatter(t);
      return;
    }

    // 限制单帧推进量，让触控板惯性、急滑与鼠标滚轮都有连续的撞击节奏。
    progress = Math.min(target, progress + dt * .009);
    meter.value = progress * 100 / words.length;
    for (let i = 0; i < progress; i++) {
      hits[i].impact ??= time + 210;
    }
    ctx.globalAlpha = 1 - .22 * (progress / words.length) ** 2;
    ctx.drawImage(ice, 0, 0, w, h);
    ctx.globalAlpha = 1;
    for (const p of sparks) {
      ctx.globalAlpha = .52 + Math.sin(time / 750 + p.phase) * .42;
      ctx.fillStyle = "#defbff";
      star(ctx, p.x, (p.y + time * .006) % h, p.r);
    }
    ctx.globalAlpha = 1;
    glow(ctx, cx, cy, radius * (.32 + .05 * Math.sin(time * .003)), "#adfaffbb");
    if (progress) {
      ctx.beginPath();
      ctx.arc(cx, cy, radius, -tau / 4, tau * (progress / words.length - .25));
      ctx.strokeStyle = "#beffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      cracks(time);
      for (const hit of hits) if (hit.impact != null) impact(hit, time);
      if (progress === words.length && time - hits.at(-1).impact > 245) {
        burst = time;
        gate.classList.add("breaking");
      }
    }
  }

  function animate(time) {
    try {
      render(time);
      if (!signal.aborted) frame = requestAnimationFrame(animate);
    } catch (error) {
      enter();
      console.error(error);
    }
  }

  function resize() {
    w = gate.clientWidth;
    h = gate.clientHeight;
    size = Math.min(w, h);
    cx = w / 2;
    cy = h * .37;
    radius = Math.min(h * .19, w * .29);
    ratio = Math.min(Math.max(devicePixelRatio, 1), 2, Math.sqrt(2400000 / (w * h)));
    ice.width = screen.width = Math.ceil(w * ratio);
    ice.height = screen.height = Math.ceil(h * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    paintIce();
    const times = hits.map(hit => hit.impact);
    buildMesh();
    hits.forEach((hit, i) => hit.impact = times[i]);
  }

  function push(amount) {
    target = Math.min(words.length, target + amount);
  }

  let touchY;
  gate.addEventListener("wheel", event => {
    if (event.ctrlKey) return;
    event.preventDefault();
    const unit = event.deltaMode === 1 ? 20 : event.deltaMode === 2 ? h : 1;
    push(Math.min(5, Math.abs(event.deltaY) * unit / 40));
  }, { passive: false, signal });
  gate.addEventListener("touchstart", event => {
    touchY = event.touches.length === 1 ? event.touches[0].clientY : null;
  }, { passive: true, signal });
  gate.addEventListener("touchmove", event => {
    if (touchY == null || event.touches.length !== 1) return;
    const y = event.touches[0].clientY;
    push(Math.max(0, touchY - y) * words.length / Math.min(610, h * .76));
    touchY = y;
  }, { passive: true, signal });
  gate.addEventListener("keydown", event => {
    if (["ArrowDown", "PageDown", " "].includes(event.key)) {
      if ((event.target === skip || event.target.closest?.("[data-language-toggle]")) && event.key === " ") return;
      event.preventDefault();
      push(4);
    }
  }, { signal });
  hint.addEventListener("click", () => push(4), { signal });
  // 触摸或点击雪晶也能破冰，保留原有的滑动和键盘通道。
  gate.addEventListener("click", event => {
    if (event.target === gate && Math.hypot(event.clientX - cx, event.clientY - cy) < radius * 1.15) {
      push(4);
    }
  }, { signal });
  skip.addEventListener("click", enter, { signal });
  gate.addEventListener("cancel", enter, { signal });
  motion.addEventListener("change", enter, { signal });
  window.addEventListener("hashchange", enter, { signal });
  window.addEventListener("resize", resize, { signal });
  try {
    gate.showModal();
    window.scrollTo({ top: 0, behavior: "instant" });
    frost.onload = crystal.onload = paintIce;
    frost.src = "./assets/frost.webp";
    crystal.src = "./assets/crystal.svg";
    resize();
    animate(performance.now());
  } catch (error) {
    enter();
    console.error(error);
  }
}

(() => {
  const replay = document.getElementById("replay");
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  function syncReplay() {
    replay.hidden = motion.matches || !document.getElementById("ice").showModal;
  }
  syncReplay();
  motion.addEventListener("change", syncReplay);
  replay.addEventListener("click", () => {
    if (location.hash) history.replaceState(history.state, "", location.pathname + location.search);
    playIceIntro();
  });
  // 通过作品锚点直接进入时，不发起冰面纹理请求。
  if (!location.hash) playIceIntro();
})();
