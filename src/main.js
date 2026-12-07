import './style.css';
import {
  getAttribution,
  getPrice,
  getPriceFormatted,
  getPriceVariant,
  initPricingAndAttribution,
  subscribePrice,
  UTM_KEYS,
} from './pricing.js';
import {
  initTracking,
  trackGamePlayStart,
  trackInitiateCheckout,
  trackReservationSubmit,
  trackViewContent,
} from './tracking.js';
import {
  GAME_EMBED_URL,
  HERO_HOTSPOTS,
  PRO12_SPECS,
  TEARDOWN_STEPS,
  WEBHOOK_URL,
} from './data.js';
import { mountDebugDrawer } from './debug.js';

// Initialize pricing & UTM capture before rendering
initPricingAndAttribution();
initTracking();

const state = {
  activeHotspotId: 3, // Highlight Captive Green Screws by default or on tap
  activeStep: 1,
  activeBoxTab: 'front',
  gameLoaded: false,
  gameExpandedFallback: false,
  modalOpen: false,
  modalSource: 'hero_cta',
  qtyMode: 1, // 1, 2, or 3
  customQty: 3,
  submitting: false,
  reservationReceipt: null,
  specsViewed: false,
};

function getEffectiveQty() {
  return state.qtyMode === 3 ? Math.max(3, state.customQty) : state.qtyMode;
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderFallbackImage({ src, alt, className = '', eager = false, fallbackTitle = 'BIG TRUCK Pro 12', fallbackSub = 'Render asset ready in /public/assets/' }) {
  return `
    <div class="relative w-full h-full overflow-hidden">
      <img
        src="${src}"
        alt="${escapeHtml(alt)}"
        ${eager ? 'fetchpriority="high" decoding="sync"' : 'loading="lazy" decoding="async"'}
        class="${className}"
        onerror="this.style.display='none'; this.nextElementSibling.classList.remove('hidden'); this.nextElementSibling.classList.add('flex');"
      />
      <div class="hidden absolute inset-0 flex-col items-center justify-center bg-[#F1EEE6] workshop-grid p-6 text-center border-2 border-dashed border-[#33383D]/20 rounded-2xl">
        <div class="mb-2 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#F5B81C] text-[#33383D] font-display font-bold text-lg shadow-sm">P12</div>
        <div class="font-display font-semibold text-base text-[#33383D]">${escapeHtml(fallbackTitle)}</div>
        <div class="mt-1 font-mono text-[11px] text-[#33383D]/65">${escapeHtml(fallbackSub)}</div>
      </div>
    </div>
  `;
}

function buildPageHtml() {
  const priceText = getPriceFormatted();

  return `
    <!-- 1. STICKY TOP BAR -->
    <header class="sticky top-0 z-40 border-b border-[#33383D]/10 bg-[#F1EEE6]/92 backdrop-blur-md">
      <div class="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        <a href="#hero" class="flex items-center gap-2.5 focus:outline-none" aria-label="BIG TRUCK Pro 12 Home">
          <img
            src="./assets/logo-horizontal.svg"
            alt="BIG TRUCK"
            class="h-7 w-auto sm:h-8"
            onerror="this.onerror=null; this.src='./assets/logo.png';"
          />
          <span class="hidden rounded-full bg-[#33383D] px-2.5 py-0.5 font-mono text-[11px] font-bold tracking-wider text-[#F5B81C] sm:inline-block">
            PRO 12
          </span>
        </a>

        <nav class="hidden items-center gap-6 text-sm font-medium text-[#33383D]/80 md:flex">
          <a href="#zero-lost-screws" class="hover:text-[#2468B0] transition">Zero Lost Screws</a>
          <a href="#teardown" class="hover:text-[#2468B0] transition">7-Step Build</a>
          <a href="#game-section" class="hover:text-[#2468B0] transition">3D Sandbox</a>
          <a href="#specs" class="hover:text-[#2468B0] transition">Specs</a>
        </nav>

        <button
          type="button"
          data-open-modal="top_bar"
          class="btn-tactile inline-flex items-center gap-1.5 rounded-xl bg-[#F26A1B] px-3.5 py-2 text-xs font-bold text-white shadow-[0_3px_0_#b94808] hover:bg-[#df5d12] sm:px-4 sm:py-2.5 sm:text-sm cursor-pointer"
        >
          <span>Reserve Now</span>
          <span class="opacity-65">—</span>
          <span class="font-mono" data-price-text>${priceText}</span>
        </button>
      </div>
    </header>

    <main class="pb-24 md:pb-12">
      <!-- 2. HERO SECTION (ABOVE THE FOLD) -->
      <section id="hero" class="relative overflow-hidden pt-4 pb-8 sm:pt-7 sm:pb-12">
        <div class="mx-auto max-w-6xl px-4 sm:px-6">
          <div class="grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <!-- Hero Copy Column -->
            <div class="order-1 lg:col-span-6">
              <div class="mb-3 inline-flex items-center gap-2 rounded-full border border-[#33383D]/15 bg-white/85 px-3 py-1 text-xs font-semibold text-[#33383D] shadow-xs">
                <span class="inline-block h-2 w-2 rounded-full bg-[#35A557]"></span>
                <span>PRO 12 • First Production Batch • Ages 3+</span>
              </div>

              <h1 class="font-display text-[2.25rem] leading-[1.06] font-bold tracking-tight text-[#33383D] sm:text-5xl lg:text-[3.35rem]">
                Take it apart.<br />
                Build it back.<br />
                <span class="text-[#35A557]">Zero lost screws.</span>
              </h1>

              <p class="mt-4 max-w-xl text-[15px] leading-relaxed text-[#33383D]/80 sm:text-lg">
                12.4 inches of heavy-duty play. Removable V8 engine &amp; transmission, 9 captive screws, and 2 real tools. Ages 3+. No batteries.
              </p>

              <!-- Desktop Primary / Secondary CTAs -->
              <div class="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
                <button
                  type="button"
                  id="hero-primary-cta"
                  data-open-modal="hero_cta"
                  class="btn-tactile inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-[#F26A1B] px-6 py-4 font-display text-lg font-bold text-white shadow-[0_4px_0_#b94808] hover:bg-[#df5d12] sm:w-auto cursor-pointer"
                >
                  <span>Reserve Pro 12 —</span>
                  <span class="font-mono" data-price-text>${priceText}</span>
                </button>

                <a
                  href="#game-section"
                  data-scroll-and-play
                  class="btn-tactile inline-flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-[#33383D]/20 bg-white px-5 py-3.5 font-display text-base font-semibold text-[#33383D] shadow-[0_4px_0_rgba(51,56,61,0.1)] hover:border-[#2468B0] hover:text-[#2468B0] sm:w-auto"
                >
                  <span>Play the 3D Truck Game</span>
                  <span aria-hidden="true">↓</span>
                </a>
              </div>

              <p class="mt-2.5 text-xs font-medium text-[#33383D]/65">
                No charge today • Lock in <span class="font-mono font-bold text-[#33383D]" data-price-text>${priceText}</span> launch pricing for Batch 1
              </p>

              <!-- Trust Strip -->
              <div class="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-[#33383D]/10 bg-white/80 p-3 text-xs font-semibold text-[#33383D] sm:flex sm:flex-wrap sm:items-center sm:gap-x-4 sm:gap-y-2 sm:px-4">
                <span class="inline-flex items-center gap-1.5"><span class="inline-block h-2 w-2 rounded-full bg-[#F5B81C]"></span>Ages 3+</span>
                <span class="inline-flex items-center gap-1.5"><span class="inline-block h-2 w-2 rounded-full bg-[#2468B0]"></span>No Batteries</span>
                <span class="inline-flex items-center gap-1.5"><span class="inline-block h-2 w-2 rounded-full bg-[#35A557]"></span>No Loose Small Parts</span>
                <span class="inline-flex items-center gap-1.5"><span class="inline-block h-2 w-2 rounded-full bg-[#F26A1B]"></span>2 Real Tools Included</span>
              </div>
            </div>

            <!-- Hero Visual + 6 Interactive Numbered Hotspots -->
            <div class="order-2 lg:col-span-6">
              <div class="relative rounded-3xl border border-[#33383D]/12 bg-white p-2.5 shadow-[0_14px_40px_rgba(51,56,61,0.09)] sm:p-4">
                <div class="mb-2 flex items-center justify-between px-1">
                  <span class="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold uppercase tracking-wider text-[#2468B0]">
                    <span class="inline-block h-2 w-2 rounded-full bg-[#F26A1B]"></span>
                    Tap any number to inspect Pro 12
                  </span>
                  <span class="font-mono text-[11px] font-semibold text-[#33383D]/55">12.4&quot; SCALE</span>
                </div>

                <!-- Aspect-square stage matching hero.jpg so hotspot coordinates stay exact at all widths -->
                <div id="hero-hotspot-stage" class="relative mx-auto aspect-square w-full max-w-[440px] overflow-hidden rounded-2xl bg-white">
                  ${renderFallbackImage({
                    src: './assets/hero.jpg',
                    alt: 'BIG TRUCK Pro 12 yellow and blue take-apart dump and plow truck with green screwdriver and orange lug wrench',
                    className: 'h-full w-full object-contain select-none',
                    eager: true,
                    fallbackTitle: 'BIG TRUCK Pro 12 Hero Render',
                    fallbackSub: 'public/assets/hero.jpg',
                  })}

                  <!-- 6 Numbered Interactive Hotspot Pins -->
                  ${HERO_HOTSPOTS.map(
                    (spot) => `
                    <button
                      type="button"
                      data-hotspot-id="${spot.id}"
                      data-active="${spot.id === state.activeHotspotId ? 'true' : 'false'}"
                      aria-label="Inspect ${escapeHtml(spot.label)}"
                      style="left: ${spot.x}%; top: ${spot.y}%;"
                      class="hotspot-pin absolute z-20 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white font-mono text-[11px] font-bold shadow-md transition-transform focus:outline-none focus:ring-2 focus:ring-[#2468B0] sm:h-8 sm:w-8 sm:text-xs cursor-pointer ${
                        spot.id === state.activeHotspotId
                          ? 'bg-[#33383D] text-[#F5B81C] ring-4 ring-[#F5B81C]/45'
                          : 'bg-[#F26A1B] text-white hover:scale-110'
                      }"
                    >
                      ${spot.id}
                    </button>`
                  ).join('')}
                </div>

                <!-- Active Hotspot Callout Card (1-sentence crisp explanation) -->
                <div id="hero-hotspot-callout" class="mt-3 rounded-2xl border border-[#33383D]/12 bg-[#F1EEE6] p-3.5 transition-all sm:p-4">
                  <!-- Hydrated dynamically -->
                </div>

                <!-- Quick-Tap Number Pills -->
                <div class="mt-2.5 flex flex-wrap gap-1.5" aria-label="Quick hotspot selector">
                  ${HERO_HOTSPOTS.map(
                    (spot) => `
                    <button
                      type="button"
                      data-hotspot-pill="${spot.id}"
                      class="rounded-full border px-2.5 py-1 text-[11px] font-semibold transition cursor-pointer ${
                        spot.id === state.activeHotspotId
                          ? 'border-[#33383D] bg-[#33383D] text-white'
                          : 'border-[#33383D]/15 bg-white text-[#33383D]/80 hover:border-[#33383D]/40'
                      }"
                    >
                      <span class="font-mono font-bold mr-0.5">${spot.id}.</span> ${escapeHtml(spot.label.replace('Removable ', '').replace('Heavy-Duty ', '').replace('Working ', '').replace('Orange 16mm ', ''))}
                    </button>`
                  ).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 3. THE "ZERO LOST SCREWS" ENGINEERING SHOWCASE -->
      <section id="zero-lost-screws" class="border-y border-[#33383D]/10 bg-white py-14 sm:py-20">
        <div class="mx-auto max-w-6xl px-4 sm:px-6">
          <div class="max-w-2xl">
            <span class="inline-flex items-center gap-2 rounded-full bg-[#35A557]/12 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#35A557]">
              Patented-Style Captive Hardware
            </span>
            <h2 class="mt-3 font-display text-3xl font-bold tracking-tight text-[#33383D] sm:text-4xl">
              Screws that physically cannot get lost.
            </h2>
            <p class="mt-2.5 text-base leading-relaxed text-[#33383D]/75">
              Every other take-apart toy ends up missing half its bolts under the couch in a week. All 9 green Pro 12 screws are locked into their parts at the factory.
            </p>
          </div>

          <div class="mt-8 grid items-stretch gap-6 lg:grid-cols-12">
            <!-- Captive Screw Cutaway Render -->
            <div class="flex flex-col justify-between rounded-3xl border border-[#33383D]/12 bg-[#F1EEE6] p-4 sm:p-6 lg:col-span-6">
              <div class="overflow-hidden rounded-2xl bg-white p-3 shadow-xs">
                <div class="aspect-[4/3] w-full">
                  ${renderFallbackImage({
                    src: './assets/captive-screw-cutaway.jpg',
                    alt: 'Cutaway engineering diagram showing captive green screw locked in place when unscrewed 13mm',
                    className: 'h-full w-full object-contain',
                    fallbackTitle: 'Captive Screw Cutaway',
                    fallbackSub: 'public/assets/captive-screw-cutaway.jpg',
                  })}
                </div>
                <div class="mt-2 grid grid-cols-2 border-t border-[#33383D]/10 pt-2 text-center font-mono text-xs font-bold text-[#33383D]">
                  <span>Screwed In</span>
                  <span class="text-[#35A557]">Pops Up 13mm &amp; Stops</span>
                </div>
              </div>

              <!-- 3-Step Visual Breakdown -->
              <div class="mt-4 grid gap-2.5 sm:grid-cols-3">
                <div class="rounded-2xl bg-white p-3.5 border border-[#33383D]/10">
                  <div class="mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#35A557] font-mono text-xs font-bold text-white">1</div>
                  <h3 class="font-display text-sm font-bold text-[#33383D]">Unscrew</h3>
                  <p class="mt-1 text-xs leading-snug text-[#33383D]/75">Turn any green screw with the chunky green screwdriver.</p>
                </div>
                <div class="rounded-2xl bg-white p-3.5 border border-[#33383D]/10">
                  <div class="mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#35A557] font-mono text-xs font-bold text-white">2</div>
                  <h3 class="font-display text-sm font-bold text-[#33383D]">Pops up 13mm &amp; stops</h3>
                  <p class="mt-1 text-xs leading-snug text-[#33383D]/75">An internal collar wider than the hole halts travel cleanly.</p>
                </div>
                <div class="rounded-2xl bg-white p-3.5 border border-[#33383D]/10">
                  <div class="mb-1.5 inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#35A557] font-mono text-xs font-bold text-white">3</div>
                  <h3 class="font-display text-sm font-bold text-[#33383D]">Lift part off</h3>
                  <p class="mt-1 text-xs leading-snug text-[#33383D]/75">Pull the part free—every screw stays attached right onboard.</p>
                </div>
              </div>
            </div>

            <!-- Color-Coded Tool System + Wheel Axle Cutaway -->
            <div class="flex flex-col gap-5 lg:col-span-6">
              <!-- Color-Coded Tool Callout -->
              <div class="rounded-3xl border border-[#33383D]/12 bg-[#33383D] p-5 text-white sm:p-6">
                <div class="font-mono text-[11px] font-bold uppercase tracking-wider text-[#F5B81C]">
                  Zero-Guesswork Color-Coded Tools
                </div>
                <h3 class="mt-1.5 font-display text-2xl font-bold">
                  Kids know which tool goes where at age 3.
                </h3>

                <div class="mt-4 grid gap-3 sm:grid-cols-2">
                  <div class="rounded-2xl border border-[#35A557]/40 bg-[#35A557]/15 p-4">
                    <div class="flex items-center gap-2">
                      <span class="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#35A557] font-mono text-sm font-bold text-white">+</span>
                      <div>
                        <div class="font-display text-base font-bold text-white">Green Screwdriver</div>
                        <div class="font-mono text-[11px] text-[#86efac]">9 Captive Screws</div>
                      </div>
                    </div>
                    <p class="mt-2.5 text-xs leading-relaxed text-white/80">
                      Turns every green captive screw across the V8 engine, cab, transmission, front plow, and dump bed.
                    </p>
                  </div>

                  <div class="rounded-2xl border border-[#F26A1B]/45 bg-[#F26A1B]/15 p-4">
                    <div class="flex items-center gap-2">
                      <span class="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-[#F26A1B] font-mono text-sm font-bold text-white">⬡</span>
                      <div>
                        <div class="font-display text-base font-bold text-white">Orange Lug Wrench</div>
                        <div class="font-mono text-[11px] text-[#fdba74]">5 × 16mm Lug Nuts</div>
                      </div>
                    </div>
                    <p class="mt-2.5 text-xs leading-relaxed text-white/80">
                      Spins off all 4 wheel lug nuts—plus a <strong>5th spare orange lug nut</strong> parked right on the rear chassis stud.
                    </p>
                  </div>
                </div>
              </div>

              <!-- Real POM Axle & Wheel Engineering Cutaway -->
              <div class="flex-1 rounded-3xl border border-[#33383D]/12 bg-[#F1EEE6] p-4 sm:p-5">
                <div class="mb-2.5 flex items-center justify-between">
                  <span class="font-display text-base font-bold text-[#33383D]">Built like real workshop hardware</span>
                  <span class="font-mono text-[11px] font-bold text-[#2468B0]">12mm POM AXLE</span>
                </div>
                <div class="overflow-hidden rounded-2xl bg-white p-2.5 border border-[#33383D]/10">
                  <div class="aspect-[21/10] w-full">
                    ${renderFallbackImage({
                      src: './assets/axle-and-wheel-cutaways.jpg',
                      alt: 'CAD cutaway showing 12mm fixed POM axle, orange lug nut stop shoulder, and snap-in chassis hooks',
                      className: 'h-full w-full object-contain',
                      fallbackTitle: 'Axle & Wheel Engineering Cutaway',
                      fallbackSub: 'public/assets/axle-and-wheel-cutaways.jpg',
                    })}
                  </div>
                </div>
                <p class="mt-2.5 text-xs leading-relaxed text-[#33383D]/75">
                  Each orange lug nut bottoms out on a 0.25mm shoulder stop so even the strongest little mechanic can tighten a wheel hard and it still spins freely.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- 4. INTERACTIVE 7-STEP TEAR-DOWN SEQUENCE -->
      <section id="teardown" class="py-14 sm:py-20">
        <div class="mx-auto max-w-6xl px-4 sm:px-6">
          <div class="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div class="max-w-2xl">
              <span class="inline-flex items-center gap-2 rounded-full bg-[#2468B0]/12 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#2468B0]">
                Real-World Mechanical Sequence
              </span>
              <h2 class="mt-3 font-display text-3xl font-bold tracking-tight text-[#33383D] sm:text-4xl">
                7 steps from full truck to bare chassis.
              </h2>
              <p class="mt-2 text-base text-[#33383D]/75">
                Tap through the exact teardown order—from popping the hood to pulling the transmission and all four wheels.
              </p>
            </div>
            <div class="flex items-center gap-2">
              <button
                type="button"
                id="teardown-prev"
                class="btn-tactile rounded-xl border border-[#33383D]/20 bg-white px-3.5 py-2 text-sm font-bold text-[#33383D] shadow-xs hover:bg-[#33383D] hover:text-white cursor-pointer"
                aria-label="Previous step"
              >
                ← Prev
              </button>
              <button
                type="button"
                id="teardown-next"
                class="btn-tactile rounded-xl bg-[#2468B0] px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_#194b81] hover:bg-[#1e5a99] cursor-pointer"
                aria-label="Next step"
              >
                Next →
              </button>
            </div>
          </div>

          <!-- Horizontal Tappable Stepper Pills -->
          <div id="teardown-tabs" class="no-scrollbar mt-6 flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="7-step teardown sequence">
            ${TEARDOWN_STEPS.map(
              (item) => `
              <button
                type="button"
                role="tab"
                data-step-tab="${item.step}"
                aria-selected="${item.step === state.activeStep ? 'true' : 'false'}"
                class="flex shrink-0 items-center gap-2 rounded-2xl border-2 px-3.5 py-2.5 text-left transition cursor-pointer ${
                  item.step === state.activeStep
                    ? 'border-[#33383D] bg-[#33383D] text-white shadow-md'
                    : 'border-[#33383D]/12 bg-white text-[#33383D] hover:border-[#2468B0]/50'
                }"
              >
                <span class="flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
                  item.step === state.activeStep ? 'bg-[#F5B81C] text-[#33383D]' : 'bg-[#F1EEE6] text-[#33383D]'
                }">${item.step}</span>
                <span class="font-display text-sm font-semibold whitespace-nowrap">${escapeHtml(item.part)}</span>
              </button>`
            ).join('')}
          </div>

          <!-- Active Step Detail Card -->
          <div id="teardown-panel" class="mt-4 overflow-hidden rounded-3xl border border-[#33383D]/12 bg-white shadow-[0_10px_30px_rgba(51,56,61,0.07)]">
            <!-- Hydrated dynamically -->
          </div>
        </div>
      </section>

      <!-- 5. EMBEDDED PLAYABLE 3D GAME SECTION ("TEST DRIVE THE PRO 12") -->
      <section id="game-section" class="border-y border-[#33383D]/10 bg-[#33383D] py-14 text-white sm:py-20">
        <div class="mx-auto max-w-6xl px-4 sm:px-6">
          <div class="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div class="max-w-2xl">
              <span class="inline-flex items-center gap-2 rounded-full bg-[#F5B81C]/15 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#F5B81C]">
                Interactive WebGL Toy Sandbox
              </span>
              <h2 class="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Test Drive the Pro 12 in 3D.
              </h2>
              <p class="mt-2 text-base text-white/75">
                Spin the truck, grab the green screwdriver and orange lug wrench, and tear Pro 12 down right inside your browser—zero downloads required.
              </p>
            </div>

            <div class="flex items-center gap-2.5">
              <button
                type="button"
                id="game-fullscreen-btn"
                class="hidden items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 font-mono text-xs font-semibold text-white hover:bg-white/20 transition cursor-pointer"
              >
                <span>⛶</span>
                <span id="game-fullscreen-label">Fullscreen</span>
              </button>
              <button
                type="button"
                data-open-modal="game_section_cta"
                class="btn-tactile rounded-xl bg-[#F5B81C] px-4 py-2 font-display text-sm font-bold text-[#33383D] shadow-[0_3px_0_#b68408] hover:bg-[#e7aa0f] cursor-pointer"
              >
                Reserve — <span class="font-mono" data-price-text>${priceText}</span>
              </button>
            </div>
          </div>

          <!-- Lazy Click-to-Load 3D Game Container -->
          <div
            id="game-stage"
            class="relative mt-6 min-h-[480px] aspect-[4/5] w-full overflow-hidden rounded-3xl border-2 border-white/15 bg-[#1e2226] shadow-2xl sm:min-h-[540px] sm:aspect-[16/9]"
          >
            <!-- Click-to-Play Facade (keeps initial mobile page paint < 1.5s) -->
            <div id="game-facade" class="relative flex h-full w-full items-center justify-center overflow-hidden">
              <img
                src="./assets/engine-and-transmission.jpg"
                alt="BIG TRUCK Pro 12 3D Sandbox preview"
                loading="lazy"
                class="absolute inset-0 h-full w-full scale-105 object-cover opacity-45 blur-[4px]"
                onerror="this.style.display='none'"
              />
              <div class="absolute inset-0 bg-gradient-to-t from-[#1a1e22]/90 via-[#1a1e22]/55 to-[#1a1e22]/70"></div>

              <div class="relative z-10 flex max-w-md flex-col items-center px-6 text-center">
                <div class="mb-3 inline-flex items-center gap-2 rounded-full border border-[#F5B81C]/40 bg-[#1e2226]/80 px-3 py-1 font-mono text-[11px] font-bold text-[#F5B81C]">
                  <span class="inline-block h-2 w-2 rounded-full bg-[#35A557] animate-pulse"></span>
                  LIVE 3D PLAYABLE SANDBOX
                </div>
                <h3 class="font-display text-2xl font-bold text-white sm:text-3xl">
                  Unbolt the V8 Engine Yourself
                </h3>
                <p class="mt-2 text-xs leading-relaxed text-white/80 sm:text-sm">
                  Tap below to launch the interactive 3D Big Truck Pro 12 workbench. Loads only when you play so this page stays lightning-fast.
                </p>
                <button
                  type="button"
                  id="start-game-btn"
                  class="btn-tactile mt-5 inline-flex items-center gap-2.5 rounded-2xl bg-[#35A557] px-7 py-4 font-display text-lg font-bold text-white shadow-[0_4px_0_#22733a] hover:bg-[#2f944d] cursor-pointer"
                >
                  <span class="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-sm">▶</span>
                  <span>Start 3D Sandbox</span>
                </button>
              </div>
            </div>

            <!-- Mounted iframe slot (populated only on Start 3D Sandbox click) -->
            <div id="game-iframe-mount" class="hidden h-full w-full"></div>

            <!-- Close button shown only in fullscreen fallback mode -->
            <button
              type="button"
              id="game-exit-fallback-btn"
              class="hidden absolute top-3 right-3 z-30 rounded-xl bg-[#33383D]/90 border border-white/25 px-3 py-1.5 font-mono text-xs font-bold text-white shadow-lg cursor-pointer"
            >
              ✕ Exit Fullscreen
            </button>
          </div>
        </div>
      </section>

      <!-- 6. SPECS & WHAT'S IN THE BOX -->
      <section id="specs" class="py-14 sm:py-20">
        <div class="mx-auto max-w-6xl px-4 sm:px-6">
          <div class="max-w-2xl">
            <span class="inline-flex items-center gap-2 rounded-full bg-[#F5B81C]/25 px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider text-[#33383D]">
              Technical Specs &amp; Packaging
            </span>
            <h2 class="mt-3 font-display text-3xl font-bold tracking-tight text-[#33383D] sm:text-4xl">
              Specs &amp; What&apos;s in the Box
            </h2>
            <p class="mt-2 text-base text-[#33383D]/75">
              18 big pieces engineered for years of backyard dirt, living-room carpet, and endless disassembly.
            </p>
          </div>

          <!-- Scannable Spec Grid -->
          <div class="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
            ${PRO12_SPECS.map(
              (spec) => `
              <div class="rounded-2xl border border-[#33383D]/10 bg-white p-4 shadow-xs">
                <div class="text-[11px] font-semibold uppercase tracking-wider text-[#33383D]/55">${escapeHtml(spec.label)}</div>
                <div class="mt-1.5 font-mono text-base font-bold text-[#33383D] sm:text-lg">${escapeHtml(spec.value)}</div>
                <div class="mt-1 text-xs text-[#33383D]/70">${escapeHtml(spec.note)}</div>
              </div>`
            ).join('')}
          </div>

          <!-- Box Front / Back / Parts Flatlay Gallery -->
          <div class="mt-8 rounded-3xl border border-[#33383D]/12 bg-white p-4 shadow-sm sm:p-6">
            <div class="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <h3 class="font-display text-xl font-bold text-[#33383D]">Display Box &amp; Full Parts Layout</h3>
                <p class="text-xs text-[#33383D]/70 sm:text-sm">Gift-ready open window packaging—everything visible right out of the box.</p>
              </div>
              <div class="flex flex-wrap gap-2" id="box-gallery-tabs">
                <button type="button" data-box-tab="front" class="rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer bg-[#33383D] text-white">Box Front</button>
                <button type="button" data-box-tab="back" class="rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer bg-[#F1EEE6] text-[#33383D] hover:bg-[#33383D]/10">Box Back</button>
                <button type="button" data-box-tab="parts" class="rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer bg-[#F1EEE6] text-[#33383D] hover:bg-[#33383D]/10">18-Piece Flatlay</button>
              </div>
            </div>

            <div id="box-gallery-stage" class="mt-4 overflow-hidden rounded-2xl bg-[#F1EEE6]">
              <!-- Hydrated dynamically -->
            </div>
          </div>

          <!-- Final High-Conversion Bottom CTA Banner -->
          <div class="mt-10 rounded-3xl bg-[#2468B0] p-6 text-white shadow-xl sm:p-10">
            <div class="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div class="max-w-xl">
                <span class="inline-block rounded-full bg-[#F5B81C] px-3 py-1 font-mono text-xs font-bold text-[#33383D]">
                  BATCH 1 DEMAND RESERVATION • NO CHARGE TODAY
                </span>
                <h3 class="mt-3 font-display text-2xl font-bold sm:text-3xl">
                  Lock in your <span class="font-mono text-[#F5B81C]" data-price-text>${priceText}</span> launch price today.
                </h3>
                <p class="mt-2 text-sm leading-relaxed text-white/85 sm:text-base">
                  Reserve your Pro 12 spot in seconds. Zero upfront payment—we&apos;ll email you first when Batch 1 ships with your guaranteed launch price.
                </p>
              </div>
              <button
                type="button"
                data-open-modal="bottom_banner"
                class="btn-tactile w-full shrink-0 rounded-2xl bg-[#F5B81C] px-7 py-4 font-display text-lg font-bold text-[#33383D] shadow-[0_4px_0_#b68408] hover:bg-[#eab015] lg:w-auto cursor-pointer"
              >
                Reserve Pro 12 — <span class="font-mono" data-price-text>${priceText}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- FOOTER -->
    <footer class="border-t border-[#33383D]/10 bg-[#33383D] py-8 pb-28 text-white/75 md:pb-10">
      <div class="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
        <div class="flex items-center gap-3">
          <img
            src="./assets/logo-reversed.svg"
            alt="BIG TRUCK"
            class="h-6 w-auto"
            onerror="this.style.display='none'"
          />
          <span class="font-mono text-xs text-[#F5B81C]">PRO 12</span>
        </div>
        <p class="text-xs text-white/60">
          Ages 3+ • Zero Batteries • 18 Big Pieces • 9 Captive Green Screws • 2 Real Tools Included
        </p>
      </div>
    </footer>

    <!-- 8. STICKY MOBILE BOTTOM BAR (appears after scrolling past Hero) -->
    <div
      id="sticky-mobile-bar"
      class="fixed inset-x-0 bottom-0 z-40 translate-y-full border-t border-[#33383D]/15 bg-white/95 px-4 py-3 shadow-[0_-8px_24px_rgba(51,56,61,0.14)] backdrop-blur-md transition-transform duration-300 md:hidden"
      style="padding-bottom: max(0.75rem, env(safe-area-inset-bottom));"
    >
      <div class="mx-auto flex max-w-lg items-center justify-between gap-3">
        <div>
          <div class="font-display text-sm font-bold text-[#33383D]">BIG TRUCK Pro 12</div>
          <div class="text-[11px] font-medium text-[#35A557]">No charge today • Lock <span class="font-mono font-bold" data-price-text>${priceText}</span></div>
        </div>
        <button
          type="button"
          data-open-modal="sticky_mobile_bar"
          class="btn-tactile shrink-0 rounded-xl bg-[#F26A1B] px-4 py-2.5 font-display text-sm font-bold text-white shadow-[0_3px_0_#b94808] cursor-pointer"
        >
          Reserve Pro 12 — <span class="font-mono" data-price-text>${priceText}</span>
        </button>
      </div>
    </div>

    <!-- 7. PRE-ORDER / RESERVATION MODAL -->
    <div
      id="reserve-modal-backdrop"
      class="fixed inset-0 z-50 hidden items-end justify-center bg-[#1b1f23]/70 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reserve-modal-title"
    >
      <div
        id="reserve-modal-card"
        class="relative max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-[#F1EEE6] p-5 pb-7 shadow-2xl sm:rounded-3xl sm:p-6 sm:pb-7"
      >
        <button
          type="button"
          id="close-modal-btn"
          aria-label="Close reservation modal"
          class="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#33383D] shadow-xs hover:bg-[#33383D] hover:text-white transition cursor-pointer"
        >
          ✕
        </button>

        <div id="reserve-modal-body">
          <!-- Hydrated dynamically -->
        </div>
      </div>
    </div>
  `;
}

function renderHotspotCallout() {
  const spot = HERO_HOTSPOTS.find((h) => h.id === state.activeHotspotId) || HERO_HOTSPOTS[0];
  const calloutEl = document.getElementById('hero-hotspot-callout');
  if (!calloutEl) return;

  calloutEl.innerHTML = `
    <div class="flex items-start gap-3">
      <div
        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-sm font-bold text-white shadow-xs"
        style="background-color: ${spot.color}; ${spot.color === '#F5B81C' ? 'color:#33383D;' : ''}"
      >
        ${spot.id}
      </div>
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-2">
          <span class="font-display text-base font-bold text-[#33383D]">${escapeHtml(spot.label)}</span>
          <span class="rounded-full bg-white px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-[#33383D]/75 border border-[#33383D]/10">
            ${escapeHtml(spot.badge)}
          </span>
        </div>
        <p class="mt-1 text-xs leading-relaxed text-[#33383D]/80 sm:text-sm">${escapeHtml(spot.summary)}</p>
      </div>
    </div>
  `;

  // Update pin & pill active states
  document.querySelectorAll('[data-hotspot-id]').forEach((btn) => {
    const isActive = Number(btn.getAttribute('data-hotspot-id')) === spot.id;
    btn.setAttribute('data-active', isActive ? 'true' : 'false');
    btn.classList.toggle('bg-[#33383D]', isActive);
    btn.classList.toggle('text-[#F5B81C]', isActive);
    btn.classList.toggle('ring-4', isActive);
    btn.classList.toggle('ring-[#F5B81C]/45', isActive);
    btn.classList.toggle('bg-[#F26A1B]', !isActive);
    btn.classList.toggle('text-white', !isActive);
  });

  document.querySelectorAll('[data-hotspot-pill]').forEach((btn) => {
    const isActive = Number(btn.getAttribute('data-hotspot-pill')) === spot.id;
    btn.classList.toggle('border-[#33383D]', isActive);
    btn.classList.toggle('bg-[#33383D]', isActive);
    btn.classList.toggle('text-white', isActive);
    btn.classList.toggle('border-[#33383D]/15', !isActive);
    btn.classList.toggle('bg-white', !isActive);
    btn.classList.toggle('text-[#33383D]/80', !isActive);
  });
}

function renderTeardownPanel() {
  const item = TEARDOWN_STEPS.find((s) => s.step === state.activeStep) || TEARDOWN_STEPS[0];
  const panelEl = document.getElementById('teardown-panel');
  if (!panelEl) return;

  panelEl.innerHTML = `
    <div class="grid items-center md:grid-cols-12">
      <div class="bg-[#F1EEE6]/60 p-4 sm:p-6 md:col-span-6">
        <div class="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-white p-2 border border-[#33383D]/10">
          ${renderFallbackImage({
            src: item.image,
            alt: `Step ${item.step}: ${item.part}`,
            className: 'h-full w-full object-contain',
            fallbackTitle: item.fallbackLabel,
            fallbackSub: item.image,
          })}
        </div>
      </div>
      <div class="p-5 sm:p-8 md:col-span-6">
        <div class="flex flex-wrap items-center gap-2">
          <span class="rounded-full bg-[#33383D] px-3 py-1 font-mono text-xs font-bold text-[#F5B81C]">
            STEP ${item.step} OF 7
          </span>
          <span
            class="rounded-full px-3 py-1 font-mono text-xs font-bold"
            style="background-color: ${item.toolColor}; color: ${item.toolTextColor};"
          >
            ${escapeHtml(item.tool)}
          </span>
        </div>
        <h3 class="mt-3 font-display text-2xl font-bold text-[#33383D] sm:text-3xl">
          ${escapeHtml(item.part)}
        </h3>
        <div class="mt-1 font-mono text-xs font-semibold text-[#2468B0]">
          Fastener: ${escapeHtml(item.fasteners)}
        </div>
        <p class="mt-3 text-sm leading-relaxed text-[#33383D]/80 sm:text-base">
          ${escapeHtml(item.description)}
        </p>

        <!-- Progress bar -->
        <div class="mt-6">
          <div class="mb-1.5 flex justify-between font-mono text-[11px] font-semibold text-[#33383D]/60">
            <span>Teardown Progress</span>
            <span>${Math.round((item.step / 7) * 100)}%</span>
          </div>
          <div class="h-2 w-full overflow-hidden rounded-full bg-[#F1EEE6]">
            <div class="h-full rounded-full bg-[#35A557] transition-all duration-300" style="width: ${(item.step / 7) * 100}%"></div>
          </div>
        </div>
      </div>
    </div>
  `;

  document.querySelectorAll('[data-step-tab]').forEach((tab) => {
    const isActive = Number(tab.getAttribute('data-step-tab')) === item.step;
    tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    tab.className = `flex shrink-0 items-center gap-2 rounded-2xl border-2 px-3.5 py-2.5 text-left transition cursor-pointer ${
      isActive
        ? 'border-[#33383D] bg-[#33383D] text-white shadow-md'
        : 'border-[#33383D]/12 bg-white text-[#33383D] hover:border-[#2468B0]/50'
    }`;
    const numSpan = tab.querySelector('span');
    if (numSpan) {
      numSpan.className = `flex h-6 w-6 items-center justify-center rounded-full font-mono text-xs font-bold ${
        isActive ? 'bg-[#F5B81C] text-[#33383D]' : 'bg-[#F1EEE6] text-[#33383D]'
      }`;
    }
  });
}

function renderBoxGallery() {
  const stage = document.getElementById('box-gallery-stage');
  if (!stage) return;

  const slides = {
    front: {
      src: './assets/display-box-front.jpg',
      alt: 'BIG TRUCK Pro 12 display box front showing yellow and blue truck and both real tools',
      caption: 'Front Window Display Box — shows Pro 12, green screwdriver, and orange lug wrench ready for gifting.',
      aspect: 'aspect-[4/3] sm:aspect-[16/10]',
    },
    back: {
      src: './assets/display-box-back.jpg',
      alt: 'BIG TRUCK Pro 12 display box back panel with 18-piece breakdown and captive screw diagram',
      caption: 'Back Panel — full 18-piece inventory and visual guide showing how the 9 captive green screws stay attached.',
      aspect: 'aspect-[4/3] sm:aspect-[16/10]',
    },
    parts: {
      src: './assets/back-panel-art.jpg',
      alt: 'All 18 big pieces of BIG TRUCK Pro 12 laid out flat with numbered labels',
      caption: '18 Big Pieces Flatlay — Chassis, Plow, Dump Bed, Cab, Hood, V8 Engine, Transmission, 4 Wheels, 5 Lug Nuts, and 2 Tools.',
      aspect: 'aspect-[16/9]',
    },
  };

  const active = slides[state.activeBoxTab] || slides.front;
  stage.innerHTML = `
    <div class="${active.aspect} w-full bg-[#dceaf7]/45 p-2 sm:p-4">
      ${renderFallbackImage({
        src: active.src,
        alt: active.alt,
        className: 'h-full w-full object-contain rounded-xl',
        fallbackTitle: 'BIG TRUCK Pro 12 Packaging',
        fallbackSub: active.src,
      })}
    </div>
    <div class="border-t border-[#33383D]/10 bg-[#F1EEE6] px-4 py-3 text-xs font-medium text-[#33383D]/80 sm:text-sm">
      ${escapeHtml(active.caption)}
    </div>
  `;

  document.querySelectorAll('[data-box-tab]').forEach((btn) => {
    const isActive = btn.getAttribute('data-box-tab') === state.activeBoxTab;
    btn.className = `rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
      isActive
        ? 'bg-[#33383D] text-white'
        : 'bg-[#F1EEE6] text-[#33383D] hover:bg-[#33383D]/10'
    }`;
  });
}

function syncAllPriceDisplays() {
  const formatted = getPriceFormatted();
  document.querySelectorAll('[data-price-text]').forEach((el) => {
    el.textContent = formatted;
  });

  if (state.modalOpen && !state.reservationReceipt) {
    updateModalTotals();
  }
}

function updateModalTotals() {
  const unitPrice = getPrice();
  const qty = getEffectiveQty();
  const total = unitPrice * qty;

  const totalEl = document.getElementById('modal-total-price');
  if (totalEl) totalEl.textContent = getPriceFormatted(total);

  const unitEl = document.getElementById('modal-unit-price');
  if (unitEl) unitEl.textContent = getPriceFormatted(unitPrice);

  const noticePriceEl = document.getElementById('modal-notice-price');
  if (noticePriceEl) noticePriceEl.textContent = getPriceFormatted(unitPrice);

  const submitPriceEl = document.getElementById('modal-submit-price');
  if (submitPriceEl) submitPriceEl.textContent = getPriceFormatted(total);

  const hiddenPrice = document.querySelector('#reserve-form input[name="price"]');
  if (hiddenPrice) hiddenPrice.value = unitPrice.toFixed(2);
  const hiddenVariant = document.querySelector('#reserve-form input[name="price_variant"]');
  if (hiddenVariant) hiddenVariant.value = getPriceVariant();
  const hiddenQty = document.querySelector('#reserve-form input[name="qty"]');
  if (hiddenQty) hiddenQty.value = String(qty);
  const hiddenTotal = document.querySelector('#reserve-form input[name="total"]');
  if (hiddenTotal) hiddenTotal.value = total.toFixed(2);
}

function renderModalBody() {
  const body = document.getElementById('reserve-modal-body');
  if (!body) return;

  const unitPrice = getPrice();
  const qty = getEffectiveQty();
  const total = unitPrice * qty;
  const attribution = getAttribution();

  if (state.reservationReceipt) {
    const r = state.reservationReceipt;
    body.innerHTML = `
      <div class="pt-2 text-center">
        <div class="mx-auto inline-flex items-center gap-2 rounded-full bg-[#35A557] px-4 py-1.5 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-sm">
          <span>✓</span>
          <span>Reserve Confirmed</span>
        </div>

        <h2 id="reserve-modal-title" class="mt-4 font-display text-2xl font-bold text-[#33383D] sm:text-3xl">
          You&apos;re in Batch 1, ${escapeHtml(r.name.split(' ')[0] || 'Friend')}!
        </h2>
        <p class="mt-2 text-sm text-[#33383D]/75">
          We locked in <span class="font-mono font-bold text-[#33383D]">${getPriceFormatted(r.unitPrice)}</span> per truck for <span class="font-mono font-bold text-[#33383D]">${r.qty} × BIG TRUCK Pro 12</span>. No charge today—watch <span class="font-semibold text-[#33383D]">${escapeHtml(r.email)}</span> for your Batch 1 shipping invite.
        </p>

        <!-- Shareable Reserve Confirmed Badge -->
        <div class="mt-5 rounded-2xl border-2 border-[#33383D]/15 bg-white p-4 text-left shadow-xs">
          <div class="flex items-center justify-between border-b border-[#33383D]/10 pb-3">
            <div>
              <div class="font-mono text-[10px] font-bold uppercase tracking-wider text-[#2468B0]">BATCH 1 PRIORITY PASS</div>
              <div class="font-display text-lg font-bold text-[#33383D]">BIG TRUCK — Pro 12</div>
            </div>
            <div class="rounded-xl bg-[#F5B81C] px-2.5 py-1 font-mono text-xs font-bold text-[#33383D]">
              #${escapeHtml(r.code)}
            </div>
          </div>
          <div class="mt-3 grid grid-cols-3 gap-2 font-mono text-xs">
            <div>
              <div class="text-[10px] text-[#33383D]/55">QTY</div>
              <div class="font-bold text-[#33383D]">${r.qty}</div>
            </div>
            <div>
              <div class="text-[10px] text-[#33383D]/55">LOCKED PRICE</div>
              <div class="font-bold text-[#35A557]">${getPriceFormatted(r.total)}</div>
            </div>
            <div>
              <div class="text-[10px] text-[#33383D]/55">DUE TODAY</div>
              <div class="font-bold text-[#33383D]">$0.00</div>
            </div>
          </div>
          <button
            type="button"
            id="copy-badge-btn"
            class="mt-3 w-full rounded-xl border border-[#33383D]/15 bg-[#F1EEE6] py-2 font-mono text-xs font-bold text-[#33383D] hover:bg-[#33383D] hover:text-white transition cursor-pointer"
          >
            Share My Batch 1 Reservation Link
          </button>
        </div>

        <button
          type="button"
          id="keep-playing-btn"
          class="btn-tactile mt-5 w-full rounded-2xl bg-[#2468B0] px-6 py-3.5 font-display text-base font-bold text-white shadow-[0_4px_0_#194b81] hover:bg-[#1e5a99] cursor-pointer"
        >
          Keep Playing the 3D Game →
        </button>
      </div>
    `;
    return;
  }

  body.innerHTML = `
    <div>
      <div class="inline-flex items-center gap-1.5 rounded-full bg-[#F5B81C]/35 px-3 py-1 font-mono text-[11px] font-bold text-[#33383D]">
        <span>FIRST PRODUCTION BATCH</span>
        ${state.modalSource === 'game_embed' ? '<span class="text-[#2468B0]">• FROM 3D GAME</span>' : ''}
      </div>

      <h2 id="reserve-modal-title" class="mt-2.5 font-display text-2xl font-bold text-[#33383D] sm:text-3xl">
        Reserve BIG TRUCK Pro 12
      </h2>

      <!-- Demand-Test Mode Notice -->
      <div class="mt-3 rounded-2xl border border-[#35A557]/30 bg-[#35A557]/10 p-3 text-xs leading-relaxed text-[#1d5e31] sm:text-sm">
        <strong>No charge today</strong> — reserve your spot in the first production batch and lock in your
        <span id="modal-notice-price" class="font-mono font-bold">${getPriceFormatted(unitPrice)}</span> launch price.
      </div>

      <form id="reserve-form" class="mt-3.5 space-y-3">
        <!-- Quantity Selector (1, 2, or 3+) -->
        <div>
          <label class="mb-1.5 block text-xs font-bold uppercase tracking-wider text-[#33383D]/70">
            Select Quantity
          </label>
          <div class="grid grid-cols-3 gap-2">
            ${[1, 2, 3]
              .map((n) => {
                const active = state.qtyMode === n;
                const label = n === 1 ? '1 Truck' : n === 2 ? '2 Trucks' : '3+ Trucks';
                return `
                  <button
                    type="button"
                    data-qty-option="${n}"
                    class="rounded-xl border-2 py-2.5 font-display text-sm font-bold transition cursor-pointer ${
                      active
                        ? 'border-[#33383D] bg-[#33383D] text-[#F5B81C]'
                        : 'border-[#33383D]/15 bg-white text-[#33383D] hover:border-[#33383D]/40'
                    }"
                  >
                    ${label}
                  </button>`;
              })
              .join('')}
          </div>

          ${
            state.qtyMode === 3
              ? `
            <div class="mt-2.5 flex items-center justify-between rounded-xl border border-[#33383D]/15 bg-white px-3.5 py-2">
              <span class="text-xs font-semibold text-[#33383D]">How many trucks?</span>
              <div class="flex items-center gap-2">
                <button type="button" data-custom-qty="-1" class="h-7 w-7 rounded-lg bg-[#F1EEE6] font-mono font-bold text-[#33383D] cursor-pointer">−</button>
                <span class="w-6 text-center font-mono text-sm font-bold text-[#33383D]">${state.customQty}</span>
                <button type="button" data-custom-qty="1" class="h-7 w-7 rounded-lg bg-[#F1EEE6] font-mono font-bold text-[#33383D] cursor-pointer">+</button>
              </div>
            </div>`
              : ''
          }
        </div>

        <!-- Live Dynamic Price Summary -->
        <div class="flex items-center justify-between rounded-2xl border border-[#33383D]/12 bg-white px-4 py-3">
          <div>
            <div class="text-xs font-semibold text-[#33383D]/70">
              ${qty} × BIG TRUCK Pro 12 (<span id="modal-unit-price" class="font-mono">${getPriceFormatted(unitPrice)}</span>)
            </div>
            <div class="font-mono text-[11px] font-bold text-[#35A557]">Due today: $0.00</div>
          </div>
          <div class="text-right">
            <div class="text-[10px] font-semibold uppercase text-[#33383D]/55">Locked Total</div>
            <div id="modal-total-price" class="font-mono text-xl font-bold text-[#33383D]">${getPriceFormatted(total)}</div>
          </div>
        </div>

        <!-- Name, Email, Optional ZIP -->
        <div class="space-y-3">
          <div>
            <label for="res-name" class="mb-1 block text-xs font-bold text-[#33383D]">Full Name *</label>
            <input
              id="res-name"
              name="name"
              type="text"
              required
              autocomplete="name"
              placeholder="Alex Rivera"
              class="w-full rounded-xl border border-[#33383D]/20 bg-white px-3.5 py-2.5 text-sm text-[#33383D] placeholder:text-[#33383D]/35 focus:border-[#2468B0] focus:outline-none focus:ring-2 focus:ring-[#2468B0]/20"
            />
          </div>

          <div>
            <label for="res-email" class="mb-1 block text-xs font-bold text-[#33383D]">Email Address *</label>
            <input
              id="res-email"
              name="email"
              type="email"
              required
              autocomplete="email"
              placeholder="alex@example.com"
              class="w-full rounded-xl border border-[#33383D]/20 bg-white px-3.5 py-2.5 text-sm text-[#33383D] placeholder:text-[#33383D]/35 focus:border-[#2468B0] focus:outline-none focus:ring-2 focus:ring-[#2468B0]/20"
            />
          </div>

          <div>
            <label for="res-zip" class="mb-1 block text-xs font-bold text-[#33383D]">
              ZIP / Postal Code <span class="font-normal text-[#33383D]/50">(Optional — helps us plan regional shipping)</span>
            </label>
            <input
              id="res-zip"
              name="zip"
              type="text"
              inputmode="numeric"
              autocomplete="postal-code"
              placeholder="78701"
              class="w-full rounded-xl border border-[#33383D]/20 bg-white px-3.5 py-2.5 text-sm text-[#33383D] placeholder:text-[#33383D]/35 focus:border-[#2468B0] focus:outline-none focus:ring-2 focus:ring-[#2468B0]/20"
            />
          </div>
        </div>

        <!-- Hidden Attribution & Pricing Fields -->
        <input type="hidden" name="price" value="${unitPrice.toFixed(2)}" />
        <input type="hidden" name="price_variant" value="${getPriceVariant()}" />
        <input type="hidden" name="qty" value="${qty}" />
        <input type="hidden" name="total" value="${total.toFixed(2)}" />
        <input type="hidden" name="source" value="${escapeHtml(state.modalSource)}" />
        ${UTM_KEYS.map(
          (k) => `<input type="hidden" name="${k}" value="${escapeHtml(attribution[k] || '')}" />`
        ).join('')}

        <button
          type="submit"
          id="reserve-submit-btn"
          class="btn-tactile w-full rounded-2xl bg-[#F26A1B] px-6 py-4 font-display text-lg font-bold text-white shadow-[0_4px_0_#b94808] hover:bg-[#df5d12] disabled:opacity-60 cursor-pointer"
        >
          Lock In My Spot — <span id="modal-submit-price" class="font-mono">${getPriceFormatted(total)}</span>
        </button>

        <p class="text-center text-[11px] text-[#33383D]/60">
          Zero obligation. Cancel anytime before Batch 1 ships.
        </p>
      </form>
    </div>
  `;
}

function openModal(source = 'hero_cta') {
  // Exit fullscreen if triggered from inside the 3D game embed
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
  if (state.gameExpandedFallback) {
    toggleFallbackFullscreen(false);
  }

  state.modalSource = source;
  state.modalOpen = true;
  state.reservationReceipt = null;
  renderModalBody();

  const backdrop = document.getElementById('reserve-modal-backdrop');
  if (backdrop) {
    backdrop.classList.remove('hidden');
    backdrop.classList.add('flex');
  }
  document.body.style.overflow = 'hidden';

  trackInitiateCheckout({ source, qty: getEffectiveQty() });

  // Focus first input smoothly on desktop
  setTimeout(() => {
    const nameInput = document.getElementById('res-name');
    if (nameInput && window.innerWidth >= 640) nameInput.focus();
  }, 60);
}

function closeModal() {
  state.modalOpen = false;
  const backdrop = document.getElementById('reserve-modal-backdrop');
  if (backdrop) {
    backdrop.classList.add('hidden');
    backdrop.classList.remove('flex');
  }
  document.body.style.overflow = '';
}

function mountGameIframe() {
  if (state.gameLoaded) return;
  state.gameLoaded = true;

  trackGamePlayStart({ trigger: 'facade_click' });

  const facade = document.getElementById('game-facade');
  const mount = document.getElementById('game-iframe-mount');
  const fsBtn = document.getElementById('game-fullscreen-btn');

  if (facade) facade.classList.add('hidden');
  if (mount) {
    mount.classList.remove('hidden');
    mount.innerHTML = `
      <iframe
        id="big-truck-game-iframe"
        src="${GAME_EMBED_URL}"
        title="BIG TRUCK Pro 12 Interactive 3D Sandbox"
        class="h-full w-full border-0"
        allow="fullscreen; autoplay; xr-spatial-tracking"
        allowfullscreen
      ></iframe>
    `;
  }
  if (fsBtn) {
    fsBtn.classList.remove('hidden');
    fsBtn.classList.add('inline-flex');
  }
}

function toggleFallbackFullscreen(forceState) {
  const stage = document.getElementById('game-stage');
  const exitBtn = document.getElementById('game-exit-fallback-btn');
  const label = document.getElementById('game-fullscreen-label');
  if (!stage) return;

  const next = typeof forceState === 'boolean' ? forceState : !state.gameExpandedFallback;
  state.gameExpandedFallback = next;
  stage.classList.toggle('game-expanded-fallback', next);
  if (exitBtn) exitBtn.classList.toggle('hidden', !next);
  if (label) label.textContent = next ? 'Exit Fullscreen' : 'Fullscreen';
  document.body.style.overflow = next ? 'hidden' : '';
}

async function handleFullscreenToggle() {
  const stage = document.getElementById('game-stage');
  if (!stage) return;

  if (document.fullscreenElement) {
    try {
      await document.exitFullscreen();
      return;
    } catch {
      // Fallback below
    }
  }

  if (stage.requestFullscreen) {
    try {
      await stage.requestFullscreen();
      return;
    } catch {
      // iOS / in-app browser fallback
    }
  }

  toggleFallbackFullscreen();
}

async function submitReservationForm(form) {
  if (state.submitting) return;
  state.submitting = true;

  const submitBtn = document.getElementById('reserve-submit-btn');
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = 'Locking in your spot...';
  }

  const fd = new FormData(form);
  const unitPrice = getPrice();
  const qty = getEffectiveQty();
  const total = Number((unitPrice * qty).toFixed(2));
  const code = `P12-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

  const payload = {
    reservation_code: code,
    timestamp: new Date().toISOString(),
    name: String(fd.get('name') || '').trim(),
    email: String(fd.get('email') || '').trim(),
    zip: String(fd.get('zip') || '').trim(),
    qty,
    unit_price: unitPrice,
    total,
    currency: 'USD',
    price_variant: getPriceVariant(),
    source: state.modalSource,
    page_url: window.location.href,
  };

  for (const key of UTM_KEYS) {
    payload[key] = String(fd.get(key) || '');
  }

  // Persist locally as graceful fallback & audit log
  try {
    const existing = JSON.parse(window.localStorage.getItem('bt_pro12_reservations') || '[]');
    existing.push(payload);
    window.localStorage.setItem('bt_pro12_reservations', JSON.stringify(existing));
  } catch {
    // Ignore storage restrictions
  }

  // Fire configurable webhook if set
  if (WEBHOOK_URL) {
    try {
      await fetch(WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // Graceful fallback already captured in localStorage
    }
  }

  trackReservationSubmit({ qty, source: state.modalSource });

  state.submitting = false;
  state.reservationReceipt = {
    code,
    name: payload.name,
    email: payload.email,
    qty,
    unitPrice,
    total,
  };
  renderModalBody();
}

function setupObservers() {
  // 1. Sticky Mobile Bottom Bar visibility after scrolling past Hero CTA
  const heroCta = document.getElementById('hero-primary-cta') || document.getElementById('hero');
  const mobileBar = document.getElementById('sticky-mobile-bar');
  if (heroCta && mobileBar && 'IntersectionObserver' in window) {
    const heroObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const pastHeroCta = !entry.isIntersecting && entry.boundingClientRect.top < 80;
          mobileBar.classList.toggle('translate-y-full', !pastHeroCta);
          mobileBar.classList.toggle('translate-y-0', pastHeroCta);
        });
      },
      { threshold: 0 }
    );
    heroObserver.observe(heroCta);
  }

  // 2. Fire ViewContent when scrolling to Pro 12 Specs section
  const specs = document.getElementById('specs');
  if (specs && 'IntersectionObserver' in window) {
    const specsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !state.specsViewed) {
            state.specsViewed = true;
            trackViewContent({ trigger: 'scroll_specs_section' });
            specsObserver.disconnect();
          }
        });
      },
      { threshold: 0.25 }
    );
    specsObserver.observe(specs);
  }
}

function bindEvents() {
  // Global click delegation
  document.addEventListener('click', (e) => {
    const openBtn = e.target.closest('[data-open-modal]');
    if (openBtn) {
      openModal(openBtn.getAttribute('data-open-modal') || 'page_cta');
      return;
    }

    const hotspotBtn = e.target.closest('[data-hotspot-id], [data-hotspot-pill]');
    if (hotspotBtn) {
      const id = Number(
        hotspotBtn.getAttribute('data-hotspot-id') ||
          hotspotBtn.getAttribute('data-hotspot-pill')
      );
      if (id) {
        state.activeHotspotId = id;
        renderHotspotCallout();
        const spot = HERO_HOTSPOTS.find((h) => h.id === id);
        trackViewContent({
          trigger: 'hero_hotspot',
          hotspot_id: id,
          hotspot_label: spot?.label || String(id),
        });
      }
      return;
    }

    const stepTab = e.target.closest('[data-step-tab]');
    if (stepTab) {
      state.activeStep = Number(stepTab.getAttribute('data-step-tab'));
      renderTeardownPanel();
      return;
    }

    if (e.target.closest('#teardown-prev')) {
      state.activeStep = state.activeStep <= 1 ? 7 : state.activeStep - 1;
      renderTeardownPanel();
      return;
    }

    if (e.target.closest('#teardown-next')) {
      state.activeStep = state.activeStep >= 7 ? 1 : state.activeStep + 1;
      renderTeardownPanel();
      return;
    }

    const boxTab = e.target.closest('[data-box-tab]');
    if (boxTab) {
      state.activeBoxTab = boxTab.getAttribute('data-box-tab');
      renderBoxGallery();
      return;
    }

    if (e.target.closest('#start-game-btn')) {
      mountGameIframe();
      return;
    }

    if (e.target.closest('[data-scroll-and-play]')) {
      mountGameIframe();
      return;
    }

    if (e.target.closest('#game-fullscreen-btn')) {
      handleFullscreenToggle();
      return;
    }

    if (e.target.closest('#game-exit-fallback-btn')) {
      toggleFallbackFullscreen(false);
      return;
    }

    if (e.target.closest('#close-modal-btn') || e.target.id === 'reserve-modal-backdrop') {
      closeModal();
      return;
    }

    const qtyBtn = e.target.closest('[data-qty-option]');
    if (qtyBtn) {
      state.qtyMode = Number(qtyBtn.getAttribute('data-qty-option'));
      renderModalBody();
      return;
    }

    const customQtyBtn = e.target.closest('[data-custom-qty]');
    if (customQtyBtn) {
      const delta = Number(customQtyBtn.getAttribute('data-custom-qty'));
      state.customQty = Math.min(20, Math.max(3, state.customQty + delta));
      renderModalBody();
      return;
    }

    if (e.target.closest('#copy-badge-btn')) {
      const shareText = `I just reserved BIG TRUCK Pro 12 (Batch 1)! Check out the playable 3D toy truck: ${window.location.origin}${window.location.pathname}`;
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(shareText).catch(() => {});
      }
      const btn = document.getElementById('copy-badge-btn');
      if (btn) btn.textContent = '✓ Share Link Copied!';
      return;
    }

    if (e.target.closest('#keep-playing-btn')) {
      closeModal();
      const gameEl = document.getElementById('game-section');
      if (gameEl) gameEl.scrollIntoView({ behavior: 'smooth' });
      mountGameIframe();
    }
  });

  // Form submit handler
  document.addEventListener('submit', (e) => {
    if (e.target && e.target.id === 'reserve-form') {
      e.preventDefault();
      submitReservationForm(e.target);
    }
  });

  // Escape key closes modal or fullscreen fallback
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (state.modalOpen) closeModal();
      else if (state.gameExpandedFallback) toggleFallbackFullscreen(false);
    }
  });

  // Sync fullscreen button label when native fullscreen changes
  document.addEventListener('fullscreenchange', () => {
    const label = document.getElementById('game-fullscreen-label');
    if (label) {
      label.textContent = document.fullscreenElement ? 'Exit Fullscreen' : 'Fullscreen';
    }
  });

  // Live postMessage Bridge from embedded 3D Big Truck game
  window.addEventListener('message', (event) => {
    if (event?.data && event.data.type === 'BIG_TRUCK_PREORDER_CLICK') {
      openModal('game_embed');
    }
  });

  // React to dynamic price changes (e.g. from ?debug=true drawer)
  subscribePrice(syncAllPriceDisplays);
}

// Mount app
const app = document.getElementById('app');
app.innerHTML = buildPageHtml();
renderHotspotCallout();
renderTeardownPanel();
renderBoxGallery();
bindEvents();
setupObservers();
mountDebugDrawer();
