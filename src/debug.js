/**
 * Collapsible Debug Drawer (?debug=true only)
 * Allows toggling $44.99 vs $49.99, inspecting captured UTMs, viewing fired fbq events,
 * and simulating the 3D game iframe postMessage trigger.
 */

import {
  ALLOWED_PRICES,
  getAttribution,
  getPrice,
  getPriceFormatted,
  isDebugMode,
  setPrice,
  subscribePrice,
} from './pricing.js';
import { getTrackedEvents, subscribeTrackedEvents } from './tracking.js';

export function mountDebugDrawer() {
  if (!isDebugMode()) return;

  let isOpen = false;

  const root = document.createElement('div');
  root.id = 'bt-debug-drawer';
  root.className = 'fixed bottom-20 right-4 z-[90] font-mono text-xs sm:bottom-5';
  document.body.appendChild(root);

  function render() {
    const price = getPrice();
    const utms = getAttribution();
    const events = getTrackedEvents();

    root.innerHTML = `
      <div class="flex flex-col items-end gap-2">
        ${
          isOpen
            ? `
          <div class="w-[330px] max-w-[calc(100vw-2rem)] rounded-2xl border border-slate-700 bg-[#1e2226]/95 text-slate-100 shadow-2xl backdrop-blur-md overflow-hidden">
            <div class="flex items-center justify-between border-b border-slate-700/80 px-3.5 py-2.5 bg-[#15181b]">
              <span class="font-semibold tracking-wide text-[#F5B81C]">PRO 12 AD DEBUGGER</span>
              <button type="button" data-debug-toggle class="rounded-md px-2 py-0.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer">Close ✕</button>
            </div>
            <div class="max-h-[62vh] overflow-y-auto p-3.5 space-y-4">
              <div>
                <div class="mb-1.5 text-[10px] uppercase tracking-wider text-slate-400">Price Variant (sessionStorage)</div>
                <div class="grid grid-cols-2 gap-2">
                  ${ALLOWED_PRICES.map(
                    (variant) => `
                    <button
                      type="button"
                      data-debug-price="${variant.toFixed(2)}"
                      class="rounded-lg border px-2.5 py-1.5 font-semibold transition cursor-pointer ${
                        Math.abs(price - variant) < 0.01
                          ? 'border-[#F5B81C] bg-[#F5B81C] text-[#1e2226]'
                          : 'border-slate-700 bg-slate-800/70 text-slate-300 hover:border-slate-500'
                      }"
                    >
                      ${getPriceFormatted(variant)}
                    </button>`
                  ).join('')}
                </div>
              </div>

              <div>
                <div class="mb-1.5 text-[10px] uppercase tracking-wider text-slate-400">3D Game Bridge Test</div>
                <button
                  type="button"
                  data-debug-sim-postmessage
                  class="w-full rounded-lg border border-[#35A557]/60 bg-[#35A557]/20 px-3 py-2 text-left font-semibold text-[#6ee794] hover:bg-[#35A557]/30 transition cursor-pointer"
                >
                  ⚡ Simulate BIG_TRUCK_PREORDER_CLICK
                </button>
              </div>

              <div>
                <div class="mb-1.5 text-[10px] uppercase tracking-wider text-slate-400">Captured UTMs &amp; fbclid</div>
                <div class="rounded-lg border border-slate-800 bg-slate-900/70 p-2 space-y-1">
                  ${Object.entries(utms)
                    .map(
                      ([k, v]) => `
                    <div class="flex justify-between gap-2 text-[11px]">
                      <span class="text-slate-400">${k}</span>
                      <span class="${v ? 'text-emerald-300 font-semibold' : 'text-slate-600'} truncate max-w-[170px]">${v || '—'}</span>
                    </div>`
                    )
                    .join('')}
                </div>
              </div>

              <div>
                <div class="mb-1.5 flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400">
                  <span>Fired fbq Events (${events.length})</span>
                </div>
                <div class="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                  ${
                    events.length === 0
                      ? '<div class="text-slate-500">No events fired yet.</div>'
                      : events
                          .map(
                            (ev) => `
                      <div class="rounded-lg border border-slate-800 bg-slate-900/80 p-2">
                        <div class="flex items-center justify-between gap-2">
                          <span class="font-semibold text-[#F5B81C]">${ev.eventName}</span>
                          <span class="text-[10px] text-slate-500">${ev.timestamp}</span>
                        </div>
                        <pre class="mt-1 overflow-x-auto text-[10px] leading-snug text-slate-300">${JSON.stringify(ev.params)}</pre>
                      </div>`
                          )
                          .join('')
                  }
                </div>
              </div>
            </div>
          </div>
        `
            : ''
        }
        <button
          type="button"
          data-debug-toggle
          class="flex items-center gap-2 rounded-full border border-[#F5B81C]/70 bg-[#1e2226]/95 px-3.5 py-2 text-[11px] font-semibold text-white shadow-xl backdrop-blur hover:bg-[#2a2f35] transition cursor-pointer"
        >
          <span class="inline-block h-2 w-2 rounded-full bg-[#35A557] animate-pulse"></span>
          <span>DEBUG</span>
          <span class="text-[#F5B81C]">${getPriceFormatted(price)}</span>
          <span class="rounded bg-slate-700 px-1.5 py-0.5 text-[10px] text-slate-200">${events.length} fbq</span>
        </button>
      </div>
    `;
  }

  root.addEventListener('click', (e) => {
    const toggleBtn = e.target.closest('[data-debug-toggle]');
    if (toggleBtn) {
      isOpen = !isOpen;
      render();
      return;
    }

    const priceBtn = e.target.closest('[data-debug-price]');
    if (priceBtn) {
      setPrice(priceBtn.getAttribute('data-debug-price'));
      return;
    }

    const simBtn = e.target.closest('[data-debug-sim-postmessage]');
    if (simBtn) {
      window.postMessage({ type: 'BIG_TRUCK_PREORDER_CLICK', source: 'game_embed' }, '*');
    }
  });

  subscribePrice(render);
  subscribeTrackedEvents(render);
  render();
}
