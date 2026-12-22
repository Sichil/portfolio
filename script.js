"use strict";

// 增删作品时，只需调整这个数组。glow 用于图片不可用时的渐变背景。
const projects = [
  {
    name: "个人博客",
    url: "https://sichil.dpdns.org/",
    cover: "./assets/blog.webp",
    alt: "黄昏的 Sichil 小屋，红瓦和圆窗下，花园里立着一只红信箱",
    glow: "#ff996a"
  },
  {
    name: "雪夜小站",
    url: "https://sichil.github.io/",
    cover: "./assets/station.webp",
    alt: "窗外雪落无声，桌灯照着摊开的笔记本和钢笔",
    glow: "#6297ec"
  },
  {
    name: "弹弹堂对战",
    url: "https://sichil.github.io/bollbolltang/",
    cover: "./assets/battle.webp",
    alt: "蓝发与紫发的两位对手在发光的几何平台上展开弹射对决",
    glow: "#39e2f1"
  },
  {
    name: "异世界恋爱模拟器",
    url: "https://sichil.dpdns.org/game/lrs/",
    cover: "./assets/love.webp",
    alt: "暮钟镇红日下，两人牵手站在钟楼前",
    glow: "#ef5449"
  }
];

const $ = selector => document.querySelector(selector);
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

for (const item of projects) {
  const card = $("#project").content.firstElementChild.cloneNode(true);
  const image = card.querySelector("img");
  const link = card.querySelector("a");
  guardImage(image);
  image.alt = item.alt;
  image.src = item.cover;
  card.style.setProperty("--glow", item.glow);
  card.querySelector("h3").textContent = item.name;
  link.href = item.url;
  link.setAttribute("aria-label", "访问" + item.name + "（新窗口）");
  $(".projects").append(card);
  reveal.observe(card);

  // 仅在有精确指针时启用轻微倾斜，避免干扰触摸滚动。
  function resetCard() {
    card.style.removeProperty("--rx");
    card.style.removeProperty("--ry");
  }
  card.addEventListener("pointermove", event => {
    if (reduced.matches || !finePointer.matches) return;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty("--rx", -y * 7 + "deg");
    card.style.setProperty("--ry", x * 7 + "deg");
  });
  card.addEventListener("pointerleave", resetCard);
  reduced.addEventListener("change", resetCard);
}

const about = $("#about");
$("#about-open").addEventListener("click", () => about.showModal());
about.querySelector("a").addEventListener("click", () => about.close());
about.addEventListener("click", event => {
  if (event.target !== about) return;
  const { left, top, right, bottom } = about.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right ||
      event.clientY < top || event.clientY > bottom) about.close();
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
  snow.title = reduced.matches ? "已跟随系统减少动态效果" : enabled ? "关闭飘雪" : "开启飘雪";
  ctx.clearRect(0, 0, width, height);
  if (enabled && inView && !document.hidden && !$("#ice").open) {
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
document.addEventListener("visibilitychange", syncSnow);
$("#ice").addEventListener("close", syncSnow);

// 点击后才创建音频上下文。用缓慢起落的正弦波叠出轻柔的钟声。
const music = $("#music");
const melody = [74, 81, 78, 76, 69, 73, 76, 81, 78, 74, 71, 69, 66, 69, 73, 76];
let audio, timer, beat = 0;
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
  music.title = "播放音乐";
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
    music.title = "关闭音乐";
  } catch {
    stopMusic();
    music.disabled = true;
    music.title = "当前浏览器无法播放音乐";
  }
});
window.addEventListener("pagehide", stopMusic);
