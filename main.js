// ====== 小道具 ======
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

// ====== 年号 ======
$("#year").textContent = new Date().getFullYear();

// ====== モバイルメニュー ======
const menuBtn = $("#menuBtn");
const mobileMenu = $("#mobileMenu");
menuBtn?.addEventListener("click", () => {
  mobileMenu.classList.toggle("open");
  mobileMenu.setAttribute("aria-hidden", !mobileMenu.classList.contains("open"));
});

// モバイルメニューをクリックで閉じる
mobileMenu?.addEventListener("click", (e) => {
  if (e.target.tagName === "A") {
    mobileMenu.classList.remove("open");
    mobileMenu.setAttribute("aria-hidden", "true");
  }
});

// ====== スムーススクロール ======
document.addEventListener("click", (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (!a) return;
  const id = a.getAttribute("href");
  const el = $(id);
  if (el) {
    e.preventDefault();
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
});

// ====== ナビのアクティブ切替 ======
const sections = ["#features", "#projects", "#faq", "#contact"]
  .map(id => $(id))
  .filter(Boolean);

const navLinks = $$(".links a");
const setActiveLink = () => {
  const y = window.scrollY + 120;
  let current = null;
  for (const sec of sections) {
    if (sec.offsetTop <= y) current = sec.id;
  }
  navLinks.forEach(a => {
    const target = a.getAttribute("href")?.slice(1);
    a.classList.toggle("active", target === current);
  });
};
window.addEventListener("scroll", setActiveLink);
setActiveLink();

// ====== テーマ切替（保存あり） ======
const themeBtn = $("#themeBtn");
const setTheme = (t) => {
  document.body.setAttribute("data-theme", t);
  themeBtn.textContent = t === "light" ? "☀️" : "🌙";
  localStorage.setItem("theme", t);
};
const saved = localStorage.getItem("theme");
if (saved) setTheme(saved);

themeBtn.addEventListener("click", () => {
  const now = document.body.getAttribute("data-theme");
  setTheme(now === "dark" ? "light" : "dark");
});

// ====== Reveal（ふわっと表示） ======
const io = new IntersectionObserver((entries) => {
  entries.forEach(ent => {
    if (ent.isIntersecting) ent.target.classList.add("show");
  });
}, { threshold: 0.12 });

$$(".reveal").forEach(el => io.observe(el));

// ====== Heroメーター ======
const animateBars = () => {
  $$(".bar i").forEach((i) => {
    const target = Number(i.dataset.bar || 0);
    requestAnimationFrame(()=> i.style.width = clamp(target,0,100) + "%");
  });
};
animateBars();

// ====== カウントアップ ======
const countUp = (el, target, dur = 900) => {
  const start = performance.now();
  const step = (t) => {
    const p = clamp((t - start) / dur, 0, 1);
    el.textContent = Math.round(target * p);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
const statIO = new IntersectionObserver((entries)=>{
  entries.forEach(ent=>{
    if(ent.isIntersecting){
      const el = ent.target;
      countUp(el, Number(el.dataset.count || 0));
      statIO.unobserve(el);
    }
  })
},{threshold:0.6});
$$(".stat-num").forEach(el=>statIO.observe(el));

// ====== Features（JS生成） ======
const features = [
  { tag:"FAST", title:"軽量で速い", desc:"フレームワーク無し、読み込みも軽い。" },
  { tag:"MODERN", title:"今っぽいUI", desc:"グラデ/丸み/余白でそれっぽく。" },
  { tag:"ANIM", title:"ほどよい動き", desc:"IntersectionObserverでふわっと表示。" },
];

const featureGrid = $("#featureGrid");
const renderFeatures = () => {
  featureGrid.innerHTML = "";
  features.forEach((f, idx) => {
    const card = document.createElement("article");
    card.className = "card reveal";
    card.innerHTML = `
      <div class="tag">${f.tag}</div>
      <h3>${f.title}</h3>
      <p>${f.desc}</p>
    `;
    featureGrid.appendChild(card);
    io.observe(card);
    setTimeout(()=>card.classList.add("show"), idx * 70);
  });
};
renderFeatures();

$("#addFeatureBtn").addEventListener("click", () => {
  const n = features.length + 1;
  features.push({
    tag:"NEW",
    title:`New Feature ${n}`,
    desc:"ボタンで追加されるカード。"
  });
  renderFeatures();
});

$("#shuffleBtn").addEventListener("click", () => {
  features.sort(()=>Math.random()-0.5);
  renderFeatures();
});

// ====== Projects（フィルター） ======
const projects = [
  { type:"Web", title:"Landing Page", desc:"アニメ付LP / レスポンシブ", link:"#"},
  { type:"App", title:"ToDo App", desc:"LocalStorage保存 / CRUD", link:"#"},
  { type:"Game", title:"Mini Game", desc:"Canvasの軽いゲーム", link:"#"},
  { type:"Web", title:"Portfolio", desc:"作品集 / ダーク対応", link:"#"},
  { type:"App", title:"Chat UI", desc:"UI練習 / 状態管理", link:"#"},
];

const filters = ["All", ...new Set(projects.map(p=>p.type))];
const filterRow = $("#filterRow");
const projectGrid = $("#projectGrid");

let activeFilter = "All";

const renderFilters = () => {
  filterRow.innerHTML = "";
  filters.forEach(f => {
    const b = document.createElement("button");
    b.className = "filter" + (f === activeFilter ? " active" : "");
    b.type = "button";
    b.role = "tab";
    b.textContent = f;
    b.addEventListener("click", () => {
      activeFilter = f;
      renderFilters();
      renderProjects();
    });
    filterRow.appendChild(b);
  });
};

const renderProjects = () => {
  projectGrid.innerHTML = "";
  const shown = activeFilter === "All"
    ? projects
    : projects.filter(p => p.type === activeFilter);

  shown.forEach((p, idx) => {
    const card = document.createElement("article");
    card.className = "card reveal";
    card.innerHTML = `
      <div class="tag">${p.type}</div>
      <h3>${p.title}</h3>
      <p>${p.desc}</p>
      <a class="muted small" href="${p.link}">View →</a>
    `;
    projectGrid.appendChild(card);
    io.observe(card);
    setTimeout(()=>card.classList.add("show"), idx * 70);
  });
};

renderFilters();
renderProjects();

// ====== FAQ（アコーディオン） ======
const faqs = [
  { q:"JSだけでサイト作れる？", a:"作れる。HTMLは土台として必要だけど、見せ方はJSでいくらでも作れる。" },
  { q:"テンプレは改造していい？", a:"もちろんOK。好きに増やして育ててこ。" },
  { q:"公開したい時は？", a:"index.htmlにしてGitHub PagesやNetlifyに上げれば一瞬。" },
];

const faqList = $("#faqList");
faqList.innerHTML = faqs.map((f,i)=>`
  <div class="faq-item" data-i="${i}">
    <div class="faq-q">
      <span>${f.q}</span>
      <span class="muted">＋</span>
    </div>
    <div class="faq-a">${f.a}</div>
  </div>
`).join("");

faqList.addEventListener("click",(e)=>{
  const item = e.target.closest(".faq-item");
  if(!item) return;
  item.classList.toggle("open");
});

// ====== フォーム検証 & トースト ======
const toast = $("#toast");
const showToast = (msg) => {
  toast.textContent = msg;
  toast.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(()=>toast.classList.remove("show"), 1800);
};

const form = $("#contactForm");
form.addEventListener("submit",(e)=>{
  e.preventDefault();

  let ok = true;
  $$(".field", form).forEach(field=>{
    const input = $("input, textarea", field);
    const errorEl = $(".error", field);
    errorEl.textContent = "";

    if(!input.checkValidity()){
      ok = false;
      if(input.validity.valueMissing) errorEl.textContent = "必須だよ";
      else if(input.validity.typeMismatch) errorEl.textContent = "形式が違うかも";
      else if(input.validity.tooShort) errorEl.textContent = `短すぎ（${input.minLength}文字以上）`;
    }
  });

  if(!ok){
    showToast("入力を確認してね");
    return;
  }

  showToast("送信OK（デモ）");
  form.reset();
});

// ====== URLコピー ======
$("#copyBtn").addEventListener("click", async ()=>{
  try{
    await navigator.clipboard.writeText(location.href);
    showToast("URLコピーした！");
  }catch{
    showToast("コピー失敗（権限かも）");
  }
});
