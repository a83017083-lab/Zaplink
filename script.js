const WEBHOOK_URL = "https://n8nabhi78.app.n8n.cloud/webhook/Tiny%20url";

// 1. Static Starfield Canvas
(function renderStars() {
  const canvas = document.getElementById("starfield");
  const ctx = canvas.getContext("2d");

  function draw() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const count = Math.floor((w * h) / 7500);
    let seed = 4219;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = rand() < 0.82 ? 0.8 : 1.45;
      const alpha = 0.25 + rand() * 0.7;
      ctx.fillStyle = `rgba(247, 247, 248, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  draw();
  window.addEventListener("resize", draw);
})();

// 2. Polar Violet Planet Rim Fallback + Smooth Video Crossfade
(function setupPlanetRim() {
  const fallback = document.getElementById("planet-fallback");
  const ctx = fallback.getContext("2d");
  const w = fallback.width;
  const h = fallback.height;

  const cx = w / 2;
  const cy = 1120;
  const radius = 940;

  const outerGlow = ctx.createRadialGradient(cx, cy, radius - 90, cx, cy, radius + 160);
  outerGlow.addColorStop(0, "rgba(0, 0, 0, 0)");
  outerGlow.addColorStop(0.45, "rgba(122, 28, 248, 0.22)");
  outerGlow.addColorStop(0.62, "rgba(160, 32, 255, 0.78)");
  outerGlow.addColorStop(0.67, "rgba(235, 190, 255, 0.95)");
  outerGlow.addColorStop(0.73, "rgba(147, 18, 255, 0.45)");
  outerGlow.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = outerGlow;
  ctx.fillRect(0, 0, w, h);

  const video = document.getElementById("planet-video");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isDesktop = window.innerWidth >= 900 && window.innerWidth > window.innerHeight;

  if (!prefersReducedMotion && isDesktop && video) {
    video.addEventListener("canplay", () => {
      video.classList.add("ready");
      video.play().catch(() => {});
    }, { once: true });

    video.addEventListener("timeupdate", () => {
      if (video.duration && video.duration - video.currentTime < 0.85) {
        const fade = Math.max(0.35, (video.duration - video.currentTime) / 0.85);
        video.style.opacity = fade.toFixed(2);
      } else if (video.classList.contains("ready")) {
        video.style.opacity = "1";
      }
    });
  }
})();

// 3. Confetti Celebration Engine
const launchConfetti = (function () {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let animId = null;

  const colors = ["#a020ff", "#c77dff", "#7a1cf8", "#45b558", "#f7f7f8", "#ff6bd6"];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.alpha -= 0.008;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    particles = particles.filter((p) => p.alpha > 0 && p.y < canvas.height + 40);
    if (particles.length > 0) {
      animId = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      animId = null;
    }
  }

  return function trigger() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const originX = canvas.width / 2;
    const originY = canvas.height * 0.45;

    for (let i = 0; i < 110; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const speed = 5 + Math.random() * 11;
      particles.push({
        x: originX + (Math.random() - 0.5) * 140,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        alpha: 1
      });
    }

    if (!animId) animate();
  };
})();

// 4. URL Shortener Webhook Logic
const form = document.getElementById("shorten-form");
const input = document.getElementById("long-url");
const clearBtn = document.getElementById("clear-btn");
const submitBtn = document.getElementById("submit-btn");
const loadingBox = document.getElementById("loading-box");
const resultBox = document.getElementById("result-box");
const errorBox = document.getElementById("error-box");
const tinyUrlOutput = document.getElementById("tiny-url-output");
const openBtn = document.getElementById("open-btn");
const copyBtn = document.getElementById("copy-btn");
const copyLabel = document.getElementById("copy-label");

input.addEventListener("input", () => {
  clearBtn.style.display = input.value.trim() ? "flex" : "none";
});

clearBtn.addEventListener("click", () => {
  input.value = "";
  clearBtn.style.display = "none";
  errorBox.classList.remove("active");
  input.focus();
});

function extractShortUrl(data) {
  if (!data) return null;
  if (typeof data === "string") {
    const trimmed = data.trim();
    try {
      const parsed = JSON.parse(trimmed);
      return extractShortUrl(parsed);
    } catch (_) {
      const match = trimmed.match(/https?:\/\/[^\s"'<>]+/i);
      return match ? match[0] : trimmed;
    }
  }
  if (Array.isArray(data) && data.length > 0) {
    return extractShortUrl(data[0]);
  }
  if (typeof data === "object") {
    const priorityKeys = [
      "tiny_url", "tinyUrl", "shortUrl", "short_url",
      "url", "link", "result", "output", "text", "message", "data"
    ];
    for (const key of priorityKeys) {
      if (data[key]) {
        const found = extractShortUrl(data[key]);
        if (found) return found;
      }
    }
    for (const val of Object.values(data)) {
      const found = extractShortUrl(val);
      if (found) return found;
    }
  }
  return null;
}

async function callWebhook(longUrl) {
  try {
    const postRes = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: longUrl, longUrl: longUrl })
    });
    if (postRes.ok) {
      const rawText = await postRes.text();
      return rawText;
    }
  } catch (_) {
    // Fallback to GET if webhook only accepts GET
  }

  const getUrl = `${WEBHOOK_URL}?url=${encodeURIComponent(longUrl)}`;
  const getRes = await fetch(getUrl, { method: "GET" });
  if (!getRes.ok) {
    throw new Error(`Webhook returned status ${getRes.status}`);
  }
  return await getRes.text();
}

form.addEventListener("submit", async (e) => {
  e.preventDefault();
  let rawUrl = input.value.trim();

  if (!rawUrl) {
    errorBox.textContent = "Please enter a valid URL to shorten.";
    errorBox.classList.add("active");
    input.focus();
    return;
  }

  if (!/^https?:\/\//i.test(rawUrl)) {
    rawUrl = "https://" + rawUrl;
    input.value = rawUrl;
  }

  try {
    new URL(rawUrl);
  } catch (_) {
    errorBox.textContent = "Please enter a valid web address (e.g., https://example.com).";
    errorBox.classList.add("active");
    return;
  }

  // Reset UI to loading state
  errorBox.classList.remove("active");
  resultBox.classList.remove("active");
  loadingBox.classList.add("active");
  submitBtn.disabled = true;

  try {
    const responseText = await callWebhook(rawUrl);
    const shortUrl = extractShortUrl(responseText);

    if (!shortUrl) {
      throw new Error("No shortened URL was returned from the webhook.");
    }

    const displayHref = /^https?:\/\//i.test(shortUrl) ? shortUrl : `https://${shortUrl}`;
    tinyUrlOutput.textContent = shortUrl;
    tinyUrlOutput.href = displayHref;
    openBtn.href = displayHref;

    loadingBox.classList.remove("active");
    resultBox.classList.add("active");
    launchConfetti();
  } catch (err) {
    loadingBox.classList.remove("active");
    errorBox.textContent = `Could not generate Tiny URL: ${err.message || "Network or CORS error from webhook."}`;
    errorBox.classList.add("active");
  } finally {
    submitBtn.disabled = false;
  }
});

copyBtn.addEventListener("click", async () => {
  const textToCopy = tinyUrlOutput.textContent;
  if (!textToCopy) return;

  try {
    await navigator.clipboard.writeText(textToCopy);
  } catch (_) {
    const temp = document.createElement("textarea");
    temp.value = textToCopy;
    document.body.appendChild(temp);
    temp.select();
    document.execCommand("copy");
    document.body.removeChild(temp);
  }

  copyBtn.classList.add("copied");
  copyLabel.textContent = "Copied!";
  setTimeout(() => {
    copyBtn.classList.remove("copied");
    copyLabel.textContent = "Copy";
  }, 2000);
});

