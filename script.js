/* =========================================================
   DAILYFIT – Main interactions
   ========================================================= */

// ---------- 상품 데이터 (Figma 시안 기준) ----------
// 실제 쇼핑몰에서는 이 부분을 서버(API)에서 받아오게 바꾸면 돼요.
const PRODUCTS = [
  { id: 1, name: "울 블렌드 싱글 코트",       price: 229000, rate: 20, bg: ["#e6d9c8", "#b8a28a"] },
  { id: 2, name: "소프트 캐시미어 라운드 니트", price: 89000,  rate: 10, bg: ["#dcd5cc", "#9e9488"] },
  { id: 3, name: "실크 터치 리본 블라우스",     price: 69000,  rate: 15, bg: ["#efe6dc", "#cdb8a2"] },
  { id: 4, name: "세미 와이드 슬랙스",         price: 59000,  rate: 10, bg: ["#cfc7bd", "#857a6d"] },
  { id: 5, name: "하이웨스트 A라인 스커트",     price: 55000,  rate: 20, bg: ["#e9ded6", "#bfa393"] },
  { id: 6, name: "크롭 트위드 재킷",           price: 139000, rate: 15, bg: ["#ded5c9", "#a9977f"] },
  { id: 7, name: "미니멀 셔츠 원피스",         price: 79000,  rate: 10, bg: ["#e4d8ca", "#a38b73"] },
  { id: 8, name: "하프 집업 니트 베스트",       price: 49000,  rate: 20, bg: ["#d8d1c9", "#7f7468"] },
];

const LISTS = {
  new: [1, 2, 3, 4, 5, 6, 7, 8],
  best: [2, 4, 1, 6, 3, 8, 5, 7], // 베스트 순위 (예시)
  collection: [1, 6, 4, 3],
};

const won = (n) => n.toLocaleString("ko-KR");
const salePrice = (p) => Math.round((p.price * (100 - p.rate)) / 100 / 10) * 10;

function cardHTML(p, rank) {
  return `
    <article class="card">
      <div class="card__thumb">
        ${rank ? `<span class="card__rank">${rank}</span>` : ""}
        <a href="#" class="card__img" aria-label="${p.name}"
           style="background-image:linear-gradient(135deg, ${p.bg[0]} 0%, ${p.bg[1]} 71.429%)"></a>
        <button type="button" class="card__add" data-id="${p.id}">장바구니 담기</button>
      </div>
      <a href="#" class="card__name">${p.name}</a>
      <div class="card__price">
        <del>${won(p.price)}</del>
        <span class="rate">${p.rate}%</span>
        <strong>${won(salePrice(p))}원</strong>
      </div>
      <img class="card__colors" src="assets/colors.svg" alt="컬러: 블랙, 베이지, 브라운" width="48" height="12" />
    </article>`;
}

function renderGrid(el, key, withRank = false) {
  el.innerHTML = LISTS[key]
    .map((id, i) => cardHTML(PRODUCTS.find((p) => p.id === id), withRank ? i + 1 : 0))
    .join("");
}

const productGrid = document.getElementById("productGrid");
const collectionGrid = document.getElementById("collectionGrid");
renderGrid(productGrid, "new");
renderGrid(collectionGrid, "collection");

// ---------- 탭 (NEW ARRIVALS / BEST SELLER) ----------
document.querySelectorAll(".tabs__btn").forEach((tab) => {
  tab.addEventListener("click", () => {
    if (tab.classList.contains("is-active")) return;
    document.querySelectorAll(".tabs__btn").forEach((t) => {
      t.classList.toggle("is-active", t === tab);
      t.setAttribute("aria-selected", t === tab);
    });
    productGrid.classList.add("is-fading");
    setTimeout(() => {
      renderGrid(productGrid, tab.dataset.tab, tab.dataset.tab === "best");
      productGrid.classList.remove("is-fading");
    }, 250);
  });
});

// ---------- 장바구니 담기 ----------
const cartCount = document.getElementById("cartCount");
const toast = document.getElementById("toast");
let toastTimer;

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add("is-show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("is-show"), 2000);
}

document.addEventListener("click", (e) => {
  const btn = e.target.closest(".card__add");
  if (!btn) return;
  e.preventDefault();
  const p = PRODUCTS.find((x) => x.id === Number(btn.dataset.id));
  cartCount.textContent = Number(cartCount.textContent) + 1;
  cartCount.classList.remove("bump");
  void cartCount.offsetWidth; // 애니메이션 재시작
  cartCount.classList.add("bump");
  showToast(`'${p.name}'을(를) 장바구니에 담았어요`);
});

// ---------- 히어로 슬라이더 ----------
const hero = document.getElementById("hero");
const slides = hero.querySelectorAll(".hero__slide");
const bars = hero.querySelectorAll(".hero__bar");
const heroCurrent = document.getElementById("heroCurrent");
let current = 0;
let autoplay;

function goTo(i) {
  current = (i + slides.length) % slides.length;
  slides.forEach((s, idx) => s.classList.toggle("is-active", idx === current));
  bars.forEach((b, idx) => b.classList.toggle("is-active", idx === current));
  heroCurrent.textContent = String(current + 1).padStart(2, "0");
  hero.dataset.active = current + 1;
}
function startAutoplay() {
  clearInterval(autoplay);
  autoplay = setInterval(() => goTo(current + 1), 5000);
}
bars.forEach((bar, i) => bar.addEventListener("click", () => { goTo(i); startAutoplay(); }));

// 모바일 스와이프
let touchX = null;
hero.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
hero.addEventListener("touchend", (e) => {
  if (touchX === null) return;
  const dx = e.changedTouches[0].clientX - touchX;
  if (Math.abs(dx) > 40) { goTo(current + (dx < 0 ? 1 : -1)); startAutoplay(); }
  touchX = null;
});

if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) startAutoplay();

// ---------- 띠배너: 끊김 없이 흐르도록 내용 복제 ----------
const track = document.getElementById("marqueeTrack");
const original = track.innerHTML;
track.innerHTML = original.repeat(4); // 4세트 → 절반(2세트) 이동 후 처음으로 돌아가요

// ---------- 모바일 메뉴 ----------
const drawer = document.getElementById("drawer");
document.getElementById("menuOpen").addEventListener("click", () => {
  drawer.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
});
drawer.querySelectorAll("[data-close]").forEach((el) =>
  el.addEventListener("click", () => {
    drawer.classList.remove("is-open");
    drawer.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  })
);

// ---------- 뉴스레터 구독 ----------
const form = document.getElementById("newsletterForm");
const emailInput = document.getElementById("email");
const msg = document.getElementById("newsletterMsg");
const DEFAULT_MSG = msg.textContent;

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const value = emailInput.value.trim();
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
  emailInput.classList.toggle("is-error", !valid);
  msg.classList.toggle("is-error", !valid);
  msg.classList.toggle("is-success", valid);

  if (!valid) {
    msg.textContent = value ? "이메일 형식이 올바르지 않아요" : "이메일 주소를 입력해 주세요";
    emailInput.focus();
    return;
  }
  // 실제 서비스에서는 여기서 서버로 이메일을 보내요 (fetch 등)
  msg.textContent = "구독해 주셔서 감사해요! 첫 소식을 곧 보내 드릴게요";
  form.reset();
});

emailInput.addEventListener("input", () => {
  if (!emailInput.classList.contains("is-error")) return;
  emailInput.classList.remove("is-error");
  msg.classList.remove("is-error");
  msg.textContent = DEFAULT_MSG;
});
