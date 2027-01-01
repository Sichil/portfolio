"use strict";

// 增删作品时，只需调整这个数组。glow 用于图片不可用时的渐变背景。
const projects = [
  {
    name: "个人博客",
    summary: "走进 3D 小屋，翻看我的日常。",
    category: "互动空间",
    story: "从花园小径走到门前，看看红信箱里有什么。点一下月亮，还能看见入夜后的小屋。",
    action: "走进小屋",
    preview: "./assets/blog-preview.webp",
    scene: "博客前院实景，花园小径通往红瓦小屋",
    star: "小屋",
    url: "https://sichil.dpdns.org/",
    cover: "./assets/blog.webp",
    alt: "黄昏的 Sichil 小屋，红瓦和圆窗下，花园里立着一只红信箱",
    glow: "#ff996a"
  },
  {
    name: "雪夜小站",
    summary: "伴着落雪，读几篇编程随笔。",
    category: "个人随笔",
    story: "喜欢安静的话，就在这里停一会儿。从第一篇文章读起，看看我怎么搭建小站，又为什么偏爱这样的排版。",
    action: "去读文章",
    preview: "./assets/station-preview.webp",
    scene: "小站深色首页与最近发布的文章",
    star: "小站",
    url: "https://sichil.github.io/",
    cover: "./assets/station.webp",
    alt: "窗外雪落无声，桌灯照着摊开的笔记本和钢笔",
    glow: "#6297ec"
  },
  {
    name: "弹弹堂对战",
    summary: "读风向，调角度，一炮越过障碍。",
    category: "回合制弹射",
    story: "先选角色和地图，再和电脑来一场对决。留意每回合的风向，试试看能不能让炮弹越过障碍，落在对手脚边。",
    action: "开始对战",
    preview: "./assets/battle-preview.webp",
    scene: "几何空间地图上，一发炮弹飞向中央圆环",
    star: "对战",
    url: "https://sichil.github.io/bollbolltang/",
    cover: "./assets/battle.webp",
    alt: "蓝发与紫发的两位对手在发光的几何平台上展开弹射对决",
    glow: "#39e2f1"
  },
  {
    name: "异世界恋爱模拟器",
    summary: "在暮钟镇，选择与谁共度一生。",
    category: "互动叙事",
    story: "从第一声啼哭到最后一响暮钟，你会和谁共度一生？再来一次，你也许会遇见另一个人，走上一条全新的路。",
    action: "前往暮钟镇",
    preview: "./assets/love-preview.webp",
    scene: "暮钟镇游戏首页，红日下牵手的两人和钟楼",
    star: "暮钟镇",
    url: "https://sichil.dpdns.org/game/lrs/",
    cover: "./assets/love.webp",
    alt: "暮钟镇红日下，两人牵手站在钟楼前",
    glow: "#ef5449"
  }
];

const $ = selector => document.querySelector(selector);
const locale = window.portfolioI18n || {t:value=>value,bind:()=>{},en:false};
const tr = locale.t;
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
$("#year").textContent = new Date().getFullYear();

// 图片可能在脚本运行前就已报错，两个时机都需要处理。
function guardImage(image) {
  const hide = () => { image.style.display = "none"; };
  image.addEventListener("error", hide, { once: true });
  if (image.complete && image.src && !image.naturalWidth) hide();
}
document.querySelectorAll("img").forEach(guardImage);

const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    if (!reduced.matches) entry.target.classList.add("reveal");
    reveal.unobserve(entry.target);
  }
});

const atlas = $("#atlas");
function updateCardLanguage(card,item){
  const label=tr(item.name);
  card.querySelector("img").alt=tr(item.alt);
  card.querySelector("h3").textContent=label;
  card.querySelector(".details p").textContent=tr(item.summary||"");
  card.querySelector(".preview").setAttribute("aria-label",tr("预览")+(locale.en?" ":"")+label);
  card.querySelector(".details a").setAttribute("aria-label",tr("访问")+(locale.en?" ":"")+label+tr("（新窗口）"));
}
for (const [index, item] of projects.entries()) {
  const card = $("#project").content.firstElementChild.cloneNode(true);
  const image = card.querySelector("img");
  const link = card.querySelector("a");
  guardImage(image);
  image.alt = tr(item.alt);
  image.src = item.cover;
  card.style.setProperty("--glow", item.glow);

  const preview = card.querySelector(".preview");
  preview.hidden = !atlas.showModal;

  preview.addEventListener("click", () => openAtlas(index));
  link.href = item.url;
  $(".projects").append(card);
  locale.bind(card);
  updateCardLanguage(card,item);
  document.addEventListener("portfolio:languagechange",()=>updateCardLanguage(card,item));

  // 仅在有精确指针时启用轻微倾斜，避免干扰触摸滚动。
  function resetCard() {
    card.style.removeProperty("--rx");
    card.style.removeProperty("--ry");
  }
  card.addEventListener("pointermove", event => {
    if (reduced.matches || !finePointer.matches || event.buttons) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--rx", -y * 7 + "deg");
    card.style.setProperty("--ry", x * 7 + "deg");
  });
  card.addEventListener("pointerleave", resetCard);
  card.addEventListener("pointerdown", resetCard);
  reduced.addEventListener("change", resetCard);
}

// 单行循环：只移动原有卡片，不复制预览按钮或链接。
(() => {
  const reel = $(".reel");
  const track = $(".projects");
  const cards = [...track.children];
  const count = cards.length;
  const compact = matchMedia("(max-width: 620px)");
  reveal.observe(reel);
  track.style.setProperty("--limit", Math.max(1, count - 1));
  if (count < 2) return;
  $(".reel-controls").hidden = false;
  const toggle = $("#reel-toggle");
  let step, position = 0, first = -1;
  let visible = false, hovered = false, paused = false, focused = false;
  let frame, timer, lastTime, slide, drag;

  // position 以单张卡片（含间距）为单位，尺寸变化时保留当前进度。
  function paint() {
    const whole = Math.floor(position);
    const index = ((whole % count) + count) % count;
    if (first !== index) {
      first = index;
      cards.forEach((card, i) => { card.style.order = i < first ? 1 : 0; });
    }
    const x = (position - whole) * step;
    track.style.transform = "translate3d(" + -x + "px,0,0)";
    reel.style.setProperty("--fade", Math.min(36, x, step - x) + "px");
  }
  function measure() {
    step = parseFloat(getComputedStyle(cards[0]).width) + parseFloat(getComputedStyle(track).columnGap);
    paint();
  }
  measure();
  new ResizeObserver(measure).observe(reel);

  function tick(now) {
    if (slide) {
      const t = Math.min(1, Math.max(0, (now - slide.start) / slide.duration));
      const ease = t * t * (3 - 2 * t);
      position = slide.from + (slide.to - slide.from) * ease;
      if (t === 1) {
        position = slide.to;
        slide = null;
        paint();
        sync(1800);
        return;
      }
    } else {
      // 按实际帧间隔匀速前进，限制切回标签页时的位移。
      position += Math.min(50, Math.max(0, now - lastTime)) * .038 / step;
    }
    lastTime = now;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function sync(delay = 0) {
    cancelAnimationFrame(frame);
    clearTimeout(timer);
    if (!visible || document.hidden || $("dialog[open]") || drag) return;
    if (!slide && (paused || reduced.matches || hovered || focused)) return;
    // 单卡模式保留完整阅读时间，等待期间不持续绘制。
    if (!slide && compact.matches) {
      timer = setTimeout(() => go(Math.round(position) + 1, 950), 3700);
      return;
    }
    if (!slide && delay > 0) {
      timer = setTimeout(sync, delay);
      return;
    }
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function go(to, duration = 440) {
    slide = null;
    if (reduced.matches) {
      position = to;
      paint();
    } else {
      slide = { from: position, to, start: performance.now(), duration };
    }
    sync();
  }

  $("#reel-prev").addEventListener("click", () => go((slide?.to ?? Math.round(position)) - 1));
  $("#reel-next").addEventListener("click", () => go((slide?.to ?? Math.round(position)) + 1));
  function updateReelLabel(){
    toggle.title=tr(paused?"继续自动滚动":"暂停自动滚动");
    toggle.setAttribute("aria-label",toggle.title);
  }
  updateReelLabel();
  document.addEventListener("portfolio:languagechange",updateReelLabel);
  toggle.addEventListener("click", () => {
    paused = !paused;
    toggle.classList.toggle("paused", paused);
    updateReelLabel();
    sync();
  });
  reel.addEventListener("pointerenter", event => {
    if (event.pointerType === "mouse") { hovered = true; sync(); }
  });
  reel.addEventListener("pointerleave", () => { hovered = false; sync(); });
  reel.addEventListener("focusin", event => {
    if (!event.target.matches(":focus-visible")) return;
    focused = true;
    slide = null;
    const index = cards.indexOf(event.target.closest("article"));
    const offset = (index - first + count) % count;
    if ((!offset && !Number.isInteger(position)) || offset >= reel.clientWidth / step) {
      position = index;
      paint();
    }
    sync();
  });
  reel.addEventListener("focusout", () => { focused = false; sync(); });

  // 仅水平拖动接管指针，保留页面纵向滚动和卡片正常点击。
  reel.addEventListener("dragstart", event => event.preventDefault());
  reel.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: position };
    slide = null;
    sync();
  });
  // 横滑被轮播接管后，阻止浏览器继续惯性滑动并吞掉下一次轻点。
  reel.addEventListener("touchmove", event => {
    if (drag?.active && event.touches.length === 1 && event.cancelable) event.preventDefault();
  }, { passive: false });
  window.addEventListener("pointermove", event => {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    if (!drag.active) {
      if (Math.abs(dx) < 7 || Math.abs(dx) <= Math.abs(event.clientY - drag.y)) return;
      drag.active = true;
      reel.setPointerCapture(drag.id);
    }
    position = drag.start - dx / step;
    paint();
  });
  function finish(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { start, active } = drag;
    drag = null;
    if (!active) return sync();
    const delta = position - start;
    const shift = Math.abs(delta) < .1 ? 0 : Math.sign(delta) * Math.max(1, Math.round(Math.abs(delta)));
    go(Math.round(start) + shift);
  }
  window.addEventListener("pointerup", finish);
  window.addEventListener("pointercancel", finish);
  window.addEventListener("blur", () => { hovered = false; drag = null; sync(); });

  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); }).observe(reel);
  const modals = new MutationObserver(() => sync());
  document.querySelectorAll("dialog").forEach(dialog => modals.observe(dialog, { attributeFilter: ["open"] }));
  document.addEventListener("visibilitychange", () => sync());
  function realign() {
    slide = null;
    position = Math.round(position);
    measure();
    sync();
  }
  reduced.addEventListener("change", realign);
  compact.addEventListener("change", realign);
})();

// 星图沿用唯一的作品数组。增删作品后，星点、连线和页码一起更新。
let current = 0;
const map = $(".constellation");
const points = [];
const stars = projects.map((item, i) => {
  const x = projects.length === 1 ? 50 : 10 + i * 80 / (projects.length - 1);
  const y = [56, 18, 63, 29][i % 4];
  points.push(x + "," + y);
  const button = document.createElement("button");
  button.style.left = x + "%";
  button.style.top = y + "%";
  button.style.setProperty("--starlight", item.glow || "#a6e2ff");
  button.setAttribute("aria-label", tr(item.name));
  button.append($("#works .heading svg").cloneNode(true),tr(item.star||item.name));
  document.addEventListener("portfolio:languagechange",()=>{
    button.setAttribute("aria-label",tr(item.name));
    const label=[...button.childNodes].find(n=>n.nodeType===Node.TEXT_NODE);
    if(label)label.nodeValue=tr(item.star||item.name);
  });
  button.addEventListener("click", () => showProject(i));
  map.append(button);
  return button;
});
$(".orbit polyline").setAttribute("points", points.join(" "));

// 沿连接线掠过一颗流星。跨站时依次经过中途的星点。
const guide = document.createElement("i");
guide.setAttribute("aria-hidden", "true");
map.append(guide);
function traceStars(from, to) {
  guide.getAnimations().forEach(animation => animation.cancel());
  if (reduced.matches || !atlas.open || from === to) return;
  const path = [];
  const direction = Math.sign(to - from);
  for (let i = from; i !== to + direction; i += direction) {
    const { left, top } = stars[i].style;
    path.push({ left, top, opacity: i === to ? .5 : 1 });
  }
  guide.animate(path, { duration: 250 + path.length * 55, easing: "ease-in-out" });
}

function updateAtlasLanguage(item){
  $(".chapter").textContent=tr(item.category||"精选作品");
  $(".story h3").textContent=tr(item.name);
  $(".story p").textContent=tr(item.story||item.summary||"");
  $(".story a span").textContent=tr(item.action||"访问作品");
  const snapshot=$(".snapshot img");
  if(snapshot)snapshot.alt=tr(snapshot.dataset.altSource||item.scene||item.alt);
}
document.addEventListener("portfolio:languagechange",()=>updateAtlasLanguage(projects[current]));
function showProject(index) {
  const next = (index + projects.length) % projects.length;
  if (atlas.open && current === next) return;
  if (guide.animate) traceStars(current, next);
  current = next;
  const item = projects[current];
  stars.forEach((button, i) => button.setAttribute("aria-pressed", String(i === current)));
  atlas.style.setProperty("--tint", item.glow || "#a6e2ff");
  updateAtlasLanguage(item);
  $(".story a").href = item.url;
  $(".switcher span").textContent = [current + 1, projects.length]
    .map(n => String(n).padStart(2, "0")).join("  /  ");

  // 快速切换时只显示最后选中的截图。截图失败则沿用原插画。
  const frame = $(".snapshot");
  frame.replaceChildren();
  const image = new Image();
  image.width = 1200;
  image.height = 750;
  image.dataset.altSource=item.scene||item.alt;
  image.alt=tr(image.dataset.altSource);
  image.draggable = false;
  image.onload = () => {
    if (projects[current] === item && atlas.open) { image.alt=tr(image.dataset.altSource); frame.replaceChildren(image); }
  };
  image.onerror = () => {
    image.onerror = null;
    image.dataset.altSource=item.alt;
    image.alt=tr(item.alt);
    image.src = item.cover;
  };
  image.src = item.preview || item.cover;
}

function openAtlas(index) {
  showProject(index);
  atlas.showModal();
  atlas.scrollTop = 0;
}
$("#map-open").hidden = !atlas.showModal || !projects.length;
$("#map-open").addEventListener("click", () => openAtlas(current));
$(".previous").addEventListener("click", () => showProject(current - 1));
$(".next").addEventListener("click", () => showProject(current + 1));
atlas.addEventListener("keydown", event => {
  if (event.altKey || event.metaKey || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  showProject(current + (event.key === "ArrowLeft" ? -1 : 1));
  if (map.contains(document.activeElement)) stars[current].focus();
});
let startTouch;
atlas.addEventListener("touchstart", event => {
  startTouch = event.touches.length === 1 ? event.touches[0] : null;
}, { passive: true });
atlas.addEventListener("touchend", event => {
  if (!startTouch) return;
  const dx = event.changedTouches[0].clientX - startTouch.clientX;
  const dy = event.changedTouches[0].clientY - startTouch.clientY;
  if (Math.abs(dx) > 48 && Math.abs(dx) > 1.6 * Math.abs(dy)) showProject(current - Math.sign(dx));
  startTouch = null;
});

// 月亮也是入口。按原图中月心坐标与 object-fit 的实际裁切量定位。
const landscape = $(".landscape");
const moon = $("#moon");
function positionMoon() {
  const w = landscape.clientWidth, h = landscape.clientHeight;
  if (!w || !h || !landscape.naturalWidth || !projects.length || !atlas.showModal) return;
  const scale = Math.max(w / landscape.naturalWidth, h / landscape.naturalHeight);
  const pos = parseFloat(getComputedStyle(landscape).objectPosition) / 100;
  moon.style.left = 1450 * scale + (w - landscape.naturalWidth * scale) * pos + "px";
  moon.style.top = 216 * scale + (h - landscape.naturalHeight * scale) / 2 + "px";
  moon.style.width = 208 * scale + "px";
  moon.hidden = false;
}
new ResizeObserver(positionMoon).observe(landscape);
landscape.addEventListener("load", positionMoon);
moon.addEventListener("click", () => openAtlas(current));

const about = $("#about");
$("#about-open").addEventListener("click", () => about.showModal());
about.querySelector("a").addEventListener("click", () => about.close());
const contact = $("#contact");
$("#contact-open").addEventListener("click", () => contact.showModal());
const contactStatus = $("#contact-status");
contact.querySelectorAll("[data-copy]").forEach(button => button.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(button.dataset.copy);
    contactStatus.textContent = tr("已复制：") + button.dataset.copy;
  } catch (_) {
    contactStatus.textContent = tr("自动复制不可用，请选中联系方式后手动复制。");
  }
}));
contact.addEventListener("close", () => { contactStatus.textContent = ""; });
for (const dialog of [about, atlas, contact]) dialog.addEventListener("click", event => {
  if (event.target !== dialog) return;
  const { left, top, right, bottom } = dialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right ||
      event.clientY < top || event.clientY > bottom) dialog.close();
});

// 首屏飘雪限制在 30 帧。页面隐藏、主图移出视口和减少动态效果时停绘。
const snow = $("#snow");
const canvas = $(".hero canvas");
const ctx = canvas.getContext("2d");
let width, height, flakes, frame, lastTime;
let inView = false;
let snowWanted = true;

function fitCanvas() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio, 1.5);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  ctx.scale(ratio, ratio);
  flakes = Array.from({ length: Math.min(105, Math.ceil(width / 12)) }, () => ({
    x: Math.random() * width,
    y: Math.random() * height,
    radius: 0.6 + Math.random() ** 3 * 2.5,
    phase: Math.random() * Math.PI * 2
  }));
}

function draw(time) {
  frame = requestAnimationFrame(draw);
  const delta = time - lastTime;
  if (delta < 32) return;
  const seconds = Math.min(delta, 60) / 1000;
  lastTime = time;
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#eefaff";
  for (const f of flakes) {
    const wave = Math.sin(f.phase + time * 0.0008);
    f.x += (wave * 9 - 6) * seconds;
    f.y += (9 + f.radius * 9) * seconds;
    if (f.y > height + 4) f.y = -4;
    if (f.x < -4) f.x = width + 4;
    if (f.x > width + 4) f.x = -4;
    ctx.globalAlpha = (0.54 + 0.28 * wave) * Math.min(1, (height + 4 - f.y) / 70);
    ctx.beginPath();
    ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
    ctx.fill();
  }
}

function syncSnow() {
  cancelAnimationFrame(frame);
  const enabled = snowWanted && !reduced.matches;
  snow.disabled = reduced.matches;
  snow.setAttribute("aria-pressed", String(enabled));
  snow.title = tr(reduced.matches ? "已跟随系统减少动态效果" : enabled ? "关闭飘雪" : "开启飘雪");
  ctx.clearRect(0, 0, width, height);
  if (enabled && inView && !document.hidden && !$("dialog[open]")) {
    lastTime = performance.now() - 33;
    frame = requestAnimationFrame(draw);
  }
}
fitCanvas();
syncSnow();
new ResizeObserver(fitCanvas).observe(canvas);
new IntersectionObserver(([entry]) => {
  inView = entry.isIntersecting;
  syncSnow();
}).observe(canvas);
snow.addEventListener("click", () => {
  snowWanted = !snowWanted;
  syncSnow();
});
reduced.addEventListener("change", syncSnow);
document.addEventListener("portfolio:languagechange",syncSnow);
document.addEventListener("visibilitychange", syncSnow);
const dialogChanges = new MutationObserver(syncSnow);
document.querySelectorAll("dialog").forEach(node => {
  dialogChanges.observe(node, { attributes: true, attributeFilter: ["open"] });
});

// 点击后才创建音频上下文。用缓慢起落的正弦波叠出轻柔的钟声。
const music = $("#music");
const melody = [74, 81, 78, 76, 69, 73, 76, 81, 78, 74, 71, 69, 66, 69, 73, 76];
let audio, timer, beat = 0;
function updateMusicLabel(){music.title=tr(music.disabled?"当前浏览器无法播放音乐":audio?"关闭音乐":"播放音乐");}
updateMusicLabel();
document.addEventListener("portfolio:languagechange",updateMusicLabel);
function playNote() {
  const t = audio.currentTime;
  const frequency = 440 * 2 ** ((melody[beat] - 69) / 12);
  for (const octave of [0.5, 1, 2]) {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    tone.frequency.value = frequency * octave;
    volume.gain.setValueAtTime(0, t);
    volume.gain.linearRampToValueAtTime(octave === 2 ? 0.009 : 0.036, t + 0.12);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 4);
    tone.connect(volume).connect(audio.destination);
    tone.start(t);
    tone.stop(t + 4.1);
  }
  beat = (beat + 1) % melody.length;
}

function stopMusic() {
  clearInterval(timer);
  audio?.close();
  audio = null;
  music.setAttribute("aria-pressed", "false");
  updateMusicLabel();
}
music.addEventListener("click", async () => {
  if (audio) return stopMusic();
  try {
    const context = audio = new AudioContext();
    await context.resume();
    if (context !== audio) return;
    playNote();
    timer = setInterval(playNote, 1350);
    music.setAttribute("aria-pressed", "true");
    updateMusicLabel();
  } catch {
    stopMusic();
    music.disabled = true;
    updateMusicLabel();
  }
});
window.addEventListener("pagehide", stopMusic);

// 光标星尘。交给浏览器合成位移和透明度，静止后不再有常驻动画循环。
(() => {
  if (!Element.prototype.animate) return;
  const layer = document.createElement("div");
  layer.className = "cursor-fx";
  layer.setAttribute("aria-hidden", "true");
  const words = ["const", "</>", "git", "=>", "async", "{ }", "fn()", "++", "let", "0xFF"];
  const pick = (min, max) => min + Math.random() * (max - min);
  let last, lastBurst = -Infinity, sequence = 0;

  function clear() {
    last = null;
    layer.replaceChildren();
  }

  // 原生 dialog 位于浏览器顶层，开关弹窗时将特效层随之移入或移出。
  function attach() {
    clear();
    (document.querySelector("dialog[open]") || document.body).append(layer);
  }
  const observer = new MutationObserver(attach);
  document.querySelectorAll("dialog").forEach(dialog => {
    observer.observe(dialog, { attributes: true, attributeFilter: ["open"] });
  });
  attach();
  reduced.addEventListener("change", clear);
  document.addEventListener("visibilitychange", clear);
  window.addEventListener("pagehide", clear);

  function emit(kind, x, y, size, duration, frames, word = "") {
    const bit = document.createElement("span");
    bit.className = kind;
    bit.textContent = word;
    bit.style.left = x + "px";
    bit.style.top = y + "px";
    if (size) bit.style.width = bit.style.height = size + "px";
    layer.append(bit);
    const animation = bit.animate(frames.map(([offset, dx, dy, angle, scale, opacity]) => ({
      offset, opacity,
      transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) rotate(${angle}deg) scale(${scale})`
    })), { duration, easing: "linear" });
    animation.onfinish = () => bit.remove();
  }

  // 同时按时间和距离采样，避免高刷新率鼠标或慢速移动留下密集亮斑。
  document.addEventListener("pointermove", event => {
    if (reduced.matches || event.pointerType !== "mouse" || event.buttons) return;
    const { clientX: x, clientY: y, timeStamp: time } = event;
    const prev = last;
    if (!prev || time - prev.time > 180) {
      last = { x, y, time };
      return;
    }
    const distance = Math.hypot(x - prev.x, y - prev.y);
    if (time - prev.time < 40 || distance < 12) return;
    last = { x, y, time };
    if (distance > 250) return;
    const gem = sequence++ % 3 === 1;
    const size = gem ? pick(7, 11) : pick(5, 12);
    const angle = pick(-26, 26);
    const drift = pick(-9, 9);
    emit(gem ? "chip" : "glint", prev.x + pick(-4, 4), prev.y + pick(-4, 4),
      size, pick(580, 840), [
        [0, 0, 0, angle, .35, 0],
        [.12, 0, 0, angle + 8, 1, .95],
        [.48, drift * .6, 4, angle + 27, .74, .65],
        [1, drift, 18, angle + 58, .12, 0]
      ]);
  }, { passive: true });

  // 使用 click 区分点击与滑动。触屏只发一枚代码词，快速连点也限制总量。
  document.addEventListener("click", event => {
    if (reduced.matches || !event.detail || event.button !== 0 ||
        event.timeStamp - lastBurst < 210 || layer.querySelectorAll(".token").length >= 3) return;
    lastBurst = event.timeStamp;
    const { clientX: x, clientY: y } = event;
    // 等表单的默认动作（如关闭弹窗）完成后，再在当前可见层播放。
    requestAnimationFrame(() => {
      if (!reduced.matches && !document.hidden) burst(x, y, event.pointerType === "touch");
    });
  });

  function burst(x, y, touch) {
    const index = Math.floor(Math.random() * words.length);
    const down = y < 90 ? 1 : -1;
    const side = x < 95 ? 1 : x > innerWidth - 95 ? -1 : 0;
    for (let i = 0; i < (touch ? 1 : 2); i++) {
      const dir = i ? 1 : -1;
      const dx = (side || dir) * (side && i ? 26 : pick(48, 68));
      const dy = down * (i ? 76 : 46);
      emit("token", x, y, 0, pick(850, 1050), [
        [0, 0, 0, 0, .45, 0],
        [.17, dx * .63, dy * .72, dir * 7, 1.04, 1],
        [.42, dx * .92, dy, dir * 10, 1, .97],
        [1, dx * 1.12, dy + 16, dir * 14, .82, 0]
      ], words[(index + i) % words.length]);
    }
    const count = touch ? 4 : 6;
    for (let i = 0; i < count; i++) {
      const a = i * Math.PI * 2 / count + pick(-.18, .18);
      const speed = pick(34, 65);
      const dx = Math.cos(a) * speed, dy = Math.sin(a) * speed;
      const spin = pick(-110, 110);
      emit(i % 2 ? "flake" : "glint", x, y, i % 2 ? pick(13, 18) : pick(6, 10),
        pick(660, 980), [
          [0, 0, 0, 0, .25, 0],
          [.15, dx * .55, dy * .55, spin * .2, 1, 1],
          [.43, dx * .9, dy * .9 + 4, spin * .6, .92, .88],
          [1, dx * 1.1, dy + 27, spin, .35, 0]
        ]);
    }
  }
})();
