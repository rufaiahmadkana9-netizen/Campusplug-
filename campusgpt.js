// CampusGPT chat screen. Loaded only when a student opens it from the menu (see the small loader in index.html).
// Nothing here runs on the Home screen. It never touches the AI company directly: it talks to the
// "campusgpt-chat" Supabase Edge Function. AI answers are drawn with DOM nodes (never innerHTML), so they cannot run code.
const CSS = `
.cg{position:fixed;left:0;right:0;top:0;height:100vh;height:100dvh;z-index:80;display:flex;flex-direction:column;overflow:hidden;font:inherit;color:var(--ink,#111418);background:var(--cg-bg);--cgline:var(--cg-border);--cgub:#1E6F44;
--cg-bg:var(--bg,#F8F9FA);--cg-surface:#fff;--cg-border:rgba(0,0,0,.1);--cg-user:rgba(30,111,68,.1);--cg-acc:#1E6F44;--cg-acc-ink:#1A6B40;--cg-soft:var(--soft,#6B7280);--cg-pill:rgba(0,0,0,.06);--cg-code:rgba(0,0,0,.035);
--cg-k:#cf222e;--cg-s:#0a3069;--cg-c:#6e7781;--cg-n:#0550ae}
html[data-theme=dark] .cg{--cg-bg:#141716;--cg-surface:#1E2220;--cg-border:rgba(255,255,255,.1);--cg-user:rgba(255,255,255,.09);--cg-acc:#2E8B5A;--cg-acc-ink:#6FD6A8;--cg-pill:rgba(255,255,255,.09);--cg-code:rgba(255,255,255,.04);--cg-k:#ff7b72;--cg-s:#a5d6ff;--cg-c:#8b949e;--cg-n:#79c0ff}
@media (prefers-color-scheme:dark){html:not([data-theme=light]) .cg{--cg-bg:#141716;--cg-surface:#1E2220;--cg-border:rgba(255,255,255,.1);--cg-user:rgba(255,255,255,.09);--cg-acc:#2E8B5A;--cg-acc-ink:#6FD6A8;--cg-pill:rgba(255,255,255,.09);--cg-code:rgba(255,255,255,.04);--cg-k:#ff7b72;--cg-s:#a5d6ff;--cg-c:#8b949e;--cg-n:#79c0ff}}
.cg *{box-sizing:border-box}
.cg :where(button,input,textarea){width:auto;min-height:0;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:inherit;font:inherit;gap:0;display:inline-block;transition:none;transform:none}
.cg button:active{transform:none}
.cg button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
.cg button:focus-visible,.cg .cg-table-wrap:focus-visible,.cg pre:focus-visible{outline:2px solid var(--cg-acc-ink);outline-offset:2px}
.cg-comp:focus-within{border-color:var(--cg-acc-ink)}
.cg-top{display:flex;align-items:center;gap:2px;min-height:calc(56px + env(safe-area-inset-top,0px));padding:env(safe-area-inset-top,0px) 6px 0 4px;border-bottom:1px solid var(--cgline);background:var(--cg-bg);flex:none}
.cg-ib{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;background:transparent;flex:none}
.cg-ib:active{background:var(--cg-pill)}
.cg-ib svg{width:21px;height:21px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.cg-ttl{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;flex:1;min-width:0;min-height:44px;padding:0 6px;border-radius:12px;text-align:left}
.cg-ttl:active{background:var(--cg-pill)}
.cg-t1{display:flex;align-items:center;gap:7px;font-weight:800;font-size:17px;letter-spacing:-.015em;line-height:1.15}
.cg-pill{font-size:10px;font-weight:800;padding:2px 6px;border-radius:99px;background:var(--cg-user);color:var(--cg-acc-ink);letter-spacing:.05em}
.cg-mode{display:inline-flex;align-items:center;gap:2px;margin-top:2px;font-size:12.5px;font-weight:600;line-height:1.2;color:var(--cg-acc-ink)}
.cg-mode svg{width:13px;height:13px;stroke:currentColor;fill:none;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round}
.cg-main{position:relative;flex:1;min-height:0;display:flex;flex-direction:column}
.cg-scroll{flex:1;min-height:0;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:18px 16px 14px}
.cg-msgs{display:flex;flex-direction:column;gap:26px;max-width:760px;margin:0 auto;min-width:0}
.cg-ur{display:flex;justify-content:flex-end;min-width:0}
.cg-u{max-width:85%;padding:12px 16px;border-radius:20px 20px 4px 20px;background:var(--cg-user);color:inherit;white-space:pre-wrap;overflow-wrap:anywhere;font-size:15.5px;line-height:1.5}
.cg-ar{display:block;min-width:0;max-width:100%}
.cg-who{display:flex;align-items:center;gap:6px;margin:0 0 6px;font-size:12.5px;font-weight:700;color:var(--cg-acc-ink)}
.cg-who svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.cg-md{font-size:16px;line-height:1.62;overflow-wrap:break-word;word-break:normal;min-width:0;min-height:1.6em}
.cg-md>*:first-child{margin-top:0}.cg-md>*:last-child{margin-bottom:0}
.cg-md p{margin:0 0 12px}.cg-md ul,.cg-md ol{margin:0 0 12px;padding-left:22px}.cg-md li{margin:0 0 6px;padding-left:2px}.cg-md li>ul,.cg-md li>ol{margin:6px 0 0}
.cg-md strong{font-weight:700}
.cg-md h2,.cg-md h3,.cg-md h4,.cg-md h5{margin:22px 0 8px;line-height:1.3;font-weight:700;letter-spacing:-.01em}
.cg-md h2{font-size:20px}.cg-md h3{font-size:18px}.cg-md h4{font-size:16.5px}.cg-md h5{font-size:15.5px}
.cg-md blockquote{margin:0 0 12px;padding:2px 14px;border-left:3px solid var(--cg-acc);color:var(--cg-soft)}
.cg-md hr{border:0;border-top:1px solid var(--cgline);margin:18px 0}
.cg-md a{color:var(--link,#0B6B45);text-decoration:underline;text-underline-offset:2px;overflow-wrap:anywhere}
.cg-ic{font:.88em ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--cg-pill);padding:2px 6px;border-radius:6px;overflow-wrap:anywhere}
.cg-code{margin:14px 0 16px;border:1px solid var(--cgline);border-radius:12px;overflow:hidden;background:var(--cg-code)}
.cg-ch{display:flex;align-items:center;justify-content:space-between;padding:2px 6px 2px 14px;font-size:12px;color:var(--cg-soft);border-bottom:1px solid var(--cgline);min-height:38px}
.cg-code pre{margin:0;padding:12px 14px;overflow-x:auto;-webkit-overflow-scrolling:touch}
.cg-code code{font:13.5px/1.55 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre;display:block}
.cg-hk{color:var(--cg-k)}.cg-hs{color:var(--cg-s)}.cg-hc{color:var(--cg-c);font-style:italic}.cg-hn{color:var(--cg-n)}
.cg-tblx{margin:14px 0 16px;max-width:100%;min-width:0}
.cg-tshell{position:relative}
.cg-table-wrap{width:100%;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--cgline);border-radius:12px;background:var(--cg-code)}
.cg-table{width:100%;border-collapse:collapse;font-size:14px;line-height:1.45;text-align:left;overflow-wrap:normal;word-break:normal}
.cg-table th,.cg-table td{padding:10px 14px;vertical-align:top;border-bottom:1px solid var(--cgline);min-width:84px;overflow-wrap:normal;word-break:normal}
.cg-table th{font-weight:700;white-space:nowrap;background:var(--cg-pill)}
.cg-table .w2{min-width:128px}.cg-table .w3{min-width:200px}.cg-table .w4{min-width:260px}
.cg-table tr:last-child td{border-bottom:0}
.cg-hint{display:none;margin:6px 2px 0;font-size:12px;color:var(--cg-soft)}
.cg-tblx[data-r] .cg-hint{display:block}
.cg-tblx[data-r] .cg-tshell::after,.cg-tblx[data-l] .cg-tshell::before{content:"";position:absolute;top:1px;bottom:1px;width:26px;pointer-events:none;z-index:1}
.cg-tblx[data-r] .cg-tshell::after{right:1px;border-radius:0 11px 11px 0;background:linear-gradient(90deg,transparent,var(--cg-bg))}
.cg-tblx[data-l] .cg-tshell::before{left:1px;border-radius:11px 0 0 11px;background:linear-gradient(270deg,transparent,var(--cg-bg))}
.cg-cur{display:inline-block;width:8px;height:1.05em;margin-left:2px;vertical-align:-.15em;border-radius:2px;background:var(--cg-acc-ink);animation:cgblink 1s steps(2) infinite}
@keyframes cgblink{50%{opacity:0}}
.cg-dots{display:inline-flex;gap:5px;padding:9px 0}
.cg-dots i{width:7px;height:7px;border-radius:50%;background:var(--cg-soft);animation:cgdot 1.2s ease-in-out infinite}
.cg-dots b{align-self:center;margin-left:8px;font-weight:500;font-size:13.5px;color:var(--cg-soft)}
.cg-dots i:nth-child(2){animation-delay:.15s}.cg-dots i:nth-child(3){animation-delay:.3s}
@keyframes cgdot{0%,60%,100%{opacity:.25;transform:translateY(0)}30%{opacity:1;transform:translateY(-3px)}}
.cg-act{display:flex;gap:2px;margin:4px 0 0 -10px;min-height:0}
.cg-sm{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:0 10px;border-radius:10px;background:transparent;color:var(--cg-soft);font-size:13px;font-weight:600}
.cg-sm svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.cg-sm:active{background:var(--cg-pill)}
.cg-err{display:flex;flex-direction:column;gap:8px;align-items:flex-start;padding:12px 14px;border-radius:14px;border:1px solid rgba(220,60,60,.4);background:rgba(220,60,60,.08);font-size:15px;line-height:1.4}
.cg-err .cg-sm{color:var(--ink,#111418);background:var(--cg-pill)}
.cg-empty{max-width:560px;margin:7vh auto 0;text-align:center}
.cg-empty .cg-logo{width:52px;height:52px;margin:0 auto 14px;border-radius:50%;display:grid;place-items:center;background:var(--cg-user);color:var(--cg-acc-ink)}
.cg-logo svg{width:26px;height:26px;stroke:currentColor;fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.cg-empty h2{margin:0 0 6px;font-size:22px;letter-spacing:-.015em}.cg-empty p{margin:0 0 20px;color:var(--cg-soft);line-height:1.5;font-size:15px}
.cg-sugs{display:grid;gap:8px;text-align:left}
.cg-sug{display:block;width:100%;min-height:50px;padding:12px 16px;border-radius:16px;border:1px solid var(--cgline);background:transparent;text-align:left;font-size:15px;line-height:1.4}
.cg-sug:active{background:var(--cg-pill)}
.cg-block{max-width:520px;margin:10vh auto 0;text-align:center;padding:20px;border:1px solid var(--cgline);border-radius:18px;background:var(--cg-surface)}
.cg-block h2{margin:0 0 6px;font-size:19px}.cg-block p{margin:0;color:var(--cg-soft);line-height:1.45}
.cg-btn.cg-more{display:flex;margin:0 auto 12px}
.cg-jump{position:absolute;left:50%;bottom:10px;transform:translateX(-50%);z-index:5;display:inline-flex;align-items:center;gap:6px;min-height:38px;padding:0 14px;border-radius:99px;border:1px solid var(--cgline);background:var(--cg-surface);box-shadow:0 4px 16px rgba(0,0,0,.18);font-size:13px;font-weight:600}
.cg-jump[hidden]{display:none}
.cg-jump svg{width:16px;height:16px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.cg-foot{flex:none;padding:8px 12px calc(env(safe-area-inset-bottom,0px) + 6px);background:var(--cg-bg)}
.cg-comp{max-width:760px;margin:0 auto;display:flex;align-items:flex-end;gap:8px;padding:8px 8px 8px 16px;border-radius:26px;border:1px solid var(--cgline);background:var(--cg-surface);box-shadow:0 2px 12px rgba(0,0,0,.05)}
.cg-in{display:block;flex:1;min-width:0;border:0;outline:0;resize:none;background:transparent;color:inherit;font:inherit;font-size:16px;line-height:1.4;padding:7px 0;max-height:120px;min-height:26px}
.cg-in::placeholder{color:var(--cg-soft)}
.cg-send{flex:none;width:40px;height:40px;border-radius:50%;display:grid;place-items:center;background:var(--cgub);color:#fff}
.cg-send:disabled{background:var(--cg-pill);color:var(--cg-soft);cursor:default}
.cg-send svg{width:20px;height:20px;stroke:currentColor;fill:none;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.cg-send.stop svg{fill:currentColor}
.cg-note{max-width:760px;margin:7px auto 0;text-align:center;font-size:11.5px;color:var(--cg-soft);line-height:1.3}
.cg-scrim{position:absolute;inset:0;z-index:95;background:rgba(0,0,0,.5)}
.cg-sheet{position:absolute;z-index:96;left:0;right:0;bottom:0;max-height:88%;display:flex;flex-direction:column;border-radius:22px 22px 0 0;background:var(--cg-bg);box-shadow:0 -8px 30px rgba(0,0,0,.25);border-top:1px solid var(--cgline);padding-bottom:env(safe-area-inset-bottom,0px)}
.cg-sh{display:flex;align-items:center;justify-content:space-between;padding:6px 6px 0 18px}.cg-sh h2{margin:0;font-size:18px}
.cg-sc{overflow-y:auto;padding:8px 18px 18px;overscroll-behavior:contain}
.cg-mo{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:62px;padding:8px 2px;text-align:left;border-bottom:1px solid var(--cgline)}
.cg-mt{display:flex;flex-direction:column;gap:2px;min-width:0}.cg-mt b{font-size:16px}.cg-mdesc{font-size:13px;color:var(--cg-soft);line-height:1.35}
.cg-mo svg{width:20px;height:20px;flex:none;stroke:var(--cg-acc-ink);fill:none;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round;visibility:hidden}
.cg-mo[aria-checked=true] svg{visibility:visible}
.cg-mo[aria-checked=true] b{color:var(--cg-acc-ink)}
.cg-li{display:flex;align-items:center;gap:6px;border-bottom:1px solid var(--cgline)}
.cg-lb{display:flex;align-items:flex-start;flex:1;min-width:0;min-height:56px;padding:8px 4px;border:0;background:transparent;text-align:left;display:flex;flex-direction:column;justify-content:center;gap:2px}
.cg-lb b{font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cg-lb span{font-size:13px;color:var(--cg-soft)}
.cg-empty-s{color:var(--cg-soft);padding:16px 0;text-align:center}
.cg-sec{margin:18px 0 8px;font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--cg-soft)}
.cg-p{margin:6px 0;color:var(--cg-soft);font-size:14px;line-height:1.45}
.cg-sw{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:52px;width:100%;padding:6px 0;border:0;background:transparent;text-align:left}
.cg-knob{flex:none;width:50px;height:30px;border-radius:99px;background:var(--toggle-off,rgba(128,128,128,.35));position:relative;transition:background .2s}
.cg-knob::after{content:"";position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .2s}
.cg-sw[aria-checked=true] .cg-knob{background:var(--cgub)}.cg-sw[aria-checked=true] .cg-knob::after{transform:translateX(20px)}
.cg-f{display:flex;gap:8px;margin:8px 0}
.cg-fi{flex:1;min-width:0;min-height:44px;padding:0 12px;border-radius:12px;border:1px solid var(--cgline);background:var(--cg-surface);color:inherit;font:inherit;font-size:16px}
.cg-btn{display:inline-flex;align-items:center;justify-content:center;min-height:44px;padding:0 16px;border-radius:12px;border:0;background:var(--cgub);color:#fff;font-weight:700}
.cg-btn.alt{background:var(--cg-pill);color:var(--ink,#111418)}.cg-btn.bad{background:rgba(220,60,60,.14);color:#d33}
.cg-btn:disabled{opacity:.5}
.cg-msg{min-height:20px;margin:4px 0;font-size:14px;color:var(--cg-soft)}.cg-msg.bad{color:#d33}
.cg-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0}
.cg-stat{padding:10px 12px;border-radius:12px;background:var(--cg-pill)}.cg-stat b{display:block;font-size:20px}.cg-stat span{font-size:12px;color:var(--cg-soft)}
.cg-lab .cg-fi{display:block;width:100%;margin-top:4px}
.cg-lab{display:block;margin:10px 0 4px;font-size:13px;font-weight:700}
.cg-sk{height:14px;border-radius:8px;margin:12px 0;background:linear-gradient(90deg,var(--cg-pill) 25%,rgba(128,128,128,.22) 37%,var(--cg-pill) 63%);background-size:400% 100%;animation:cgsh 1.4s ease infinite}
@keyframes cgsh{0%{background-position:100% 50%}100%{background-position:0 50%}}
.cg-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (prefers-reduced-motion:reduce){.cg *,.cg *::after{animation:none!important;transition:none!important}}
`;

const IC = {
  sparkles: '<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/>',
  back: '<path d="m15 18-6-6 6-6"/>', plus: '<path d="M5 12h14"/><path d="M12 5v14"/>', clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  sliders: '<line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/>',
  send: '<path d="m5 12 7-7 7 7"/><path d="M12 19V5"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  copy: '<rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/>',
  check: '<path d="M20 6 9 17l-5-5"/>', down: '<path d="M12 5v14"/><path d="m19 12-7 7-7-7"/>', chev: '<path d="m6 9 6 6 6-6"/>', more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>', share: '<path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="m16 6-4-4-4 4"/><path d="M12 2v13"/>', edit: '<path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>', x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
  pencil: '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/>',
  retry: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
};
const MODES = [['general', 'General'], ['study', 'Study'], ['research', 'Research'], ['coding', 'Coding'], ['writing', 'Writing']];
const SUGGEST = [
  ['study', 'Explain the difference between mitosis and meiosis in simple words'],
  ['study', 'Make me a 7-day revision timetable for exams while I still attend lectures'],
  ['writing', 'Help me outline a 1,500-word essay on renewable energy in Nigeria'],
  ['coding', 'Explain what a JavaScript function is with a simple example'],
];
const NOTE = 'CampusGPT can make mistakes';
const NOTE_LONG = 'CampusGPT can make mistakes. Verify important academic information.';
const MODE_DESC = { general: 'Everyday questions, ideas and advice', study: 'Step-by-step explanations, notes and practice questions', research: 'Topics, outlines and methods. Never invents sources', coding: 'Explain and debug code with small examples', writing: 'Improve grammar and flow in your own voice' };
const MISSING = /schema cache|could not find the function|does not exist|relation .* not exist|permission denied/i;

const h = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const icon = (name) => { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('aria-hidden', 'true'); s.innerHTML = IC[name]; return s; };
const ibtn = (name, label, cls) => { const b = h('button', cls || 'cg-ib'); b.type = 'button'; b.setAttribute('aria-label', label); b.append(icon(name)); return b; };

// ---------- safe Markdown: builds DOM nodes with textContent only ----------
function safeLink(parent, label, url) {
  if (!/^https?:\/\/[^\s]+$/i.test(url)) { parent.append(document.createTextNode(label)); return; }
  const a = h('a', '', label); a.href = url; a.target = '_blank'; a.rel = 'noopener noreferrer nofollow ugc'; parent.append(a);
}
function inline(parent, s, depth) {
  const re = /(`+)([^`]+?)\1|\*\*([^*]+?)\*\*|\*([^*\s][^*]*?)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|(https?:\/\/[^\s<>()]+[^\s<>().,;:!?'"])/g;
  let last = 0, m;
  while ((m = re.exec(s))) {
    if (m.index > last) parent.append(document.createTextNode(s.slice(last, m.index)));
    if (m[2] !== undefined) parent.append(h('code', 'cg-ic', m[2]));
    else if (m[3] !== undefined) { const b = h('strong'); if (depth < 3) inline(b, m[3], depth + 1); else b.textContent = m[3]; parent.append(b); }
    else if (m[4] !== undefined) { const e = h('em'); if (depth < 3) inline(e, m[4], depth + 1); else e.textContent = m[4]; parent.append(e); }
    else if (m[5] !== undefined) safeLink(parent, m[5], m[6]);
    else safeLink(parent, m[7], m[7]);
    last = re.lastIndex;
  }
  if (last < s.length) parent.append(document.createTextNode(s.slice(last)));
}
const RE_FENCE = /^\s*```\s*([A-Za-z0-9_+#.-]*)\s*$/, RE_CLOSE = /^\s*```\s*$/, RE_HEAD = /^(#{1,6})\s+(.*)$/, RE_HR = /^\s*([-*_])(\s*\1){2,}\s*$/, RE_LI = /^(\s*)([-*•]|\d+[.)])\s+(.*)$/, RE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const cells = (l) => { let a = l.trim().split('|').map((c) => c.trim()); if (a[0] === '') a.shift(); if (a.length && a[a.length - 1] === '') a.pop(); return a; };
const startsBlock = (l, n) => RE_FENCE.test(l) || RE_HEAD.test(l) || RE_HR.test(l) || /^\s*>/.test(l) || RE_LI.test(l) || (l.includes('|') && n !== undefined && RE_SEP.test(n) && n.includes('-'));
const KW = {
  js: 'break case catch class const continue debugger default delete do else export extends finally for from function if import in instanceof let new of return static super switch this throw try typeof var void while with yield async await null undefined true false',
  py: 'and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield self print',
  sql: 'select from where and or not insert into values update set delete create table alter drop join left right inner outer on group by order having limit as null is in like distinct union primary key foreign references index',
  c: 'auto bool break case char class const continue default do double else enum extern false float for goto if include int long namespace new null nullptr private public protected return short signed sizeof static struct switch template this throw true try typedef union unsigned using virtual void volatile while String string System',
  sh: 'if then else elif fi for while do done case esac function echo cd ls cat grep sudo export git npm pip return in',
  json: 'true false null',
};
const FAM = { js: 'js', javascript: 'js', jsx: 'js', ts: 'js', typescript: 'js', tsx: 'js', node: 'js', py: 'py', python: 'py', sql: 'sql', postgres: 'sql', mysql: 'sql', java: 'c', c: 'c', 'c++': 'c', cpp: 'c', 'c#': 'c', cs: 'c', go: 'c', rust: 'c', php: 'c', kotlin: 'c', swift: 'c', sh: 'sh', bash: 'sh', shell: 'sh', zsh: 'sh', json: 'json' };
const SLASH = '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$)';
const COMMENT = { js: SLASH, c: SLASH, py: '#[^\\n]*', sh: '#[^\\n]*', sql: '--[^\\n]*|\\/\\*[\\s\\S]*?(?:\\*\\/|$)', json: '(?!)' };
const HL = {};
function highlight(code, lang, into) {
  const fam = FAM[(lang || '').toLowerCase()];
  if (!fam || code.length > 15000) { into.textContent = code; return; }
  if (!HL[fam]) {
    const str = '"(?:\\\\.|[^"\\\\\\n])*"?|\'(?:\\\\.|[^\'\\\\\\n])*\'?' + (fam === 'js' ? '|`(?:\\\\.|[^`\\\\])*`?' : '');
    HL[fam] = { re: new RegExp('(' + COMMENT[fam] + ')|(' + str + ')|(\\b\\d+(?:\\.\\d+)?\\b)|([A-Za-z_$][\\w$]*)', 'g'), kw: new Set(KW[fam].split(' ')), ci: fam === 'sql' };
  }
  const { re, kw, ci } = HL[fam]; re.lastIndex = 0;
  let last = 0, m; const put = (t, c) => { if (!t) return; if (!c) into.append(document.createTextNode(t)); else into.append(h('span', c, t)); };
  while ((m = re.exec(code))) {
    if (m[0] === '') { re.lastIndex++; continue; }
    put(code.slice(last, m.index));
    if (m[1] !== undefined) put(m[0], 'cg-hc'); else if (m[2] !== undefined) put(m[0], 'cg-hs'); else if (m[3] !== undefined) put(m[0], 'cg-hn');
    else put(m[0], kw.has(ci ? m[0].toLowerCase() : m[0]) ? 'cg-hk' : '');
    last = m.index + m[0].length;
  }
  put(code.slice(last));
}
function codeBlock(lang, code, copy) {
  const w = h('div', 'cg-code'), top = h('div', 'cg-ch'), pre = h('pre'), c = h('code'); highlight(code, lang, c);
  top.append(h('span', '', lang || 'code'));
  const b = h('button', 'cg-sm'); b.type = 'button'; b.append(icon('copy'), h('span', '', 'Copy')); b.setAttribute('aria-label', 'Copy code');
  b.onclick = () => copy(code, b); top.append(b); pre.append(c); pre.tabIndex = 0; w.append(top, pre); return w;
}
function listBlock(lines, start, copyFn) {
  const first = RE_LI.exec(lines[start]), base = first[1].length, ordered = /\d/.test(first[2]);
  const list = h(ordered ? 'ol' : 'ul'); if (ordered) { const n = parseInt(first[2], 10); if (n > 1 && n < 10000) list.start = n; }
  let i = start, last = null, sub = null;
  while (i < lines.length) {
    const m = RE_LI.exec(lines[i]);
    if (m) {
      const ind = m[1].length;
      if (ind > base + 1 && last) {
        if (!sub) { sub = h(/\d/.test(m[2]) ? 'ol' : 'ul'); last.append(sub); }
        const li = h('li'); inline(li, m[3], 0); sub.append(li);
      } else if (ind <= base + 1) { last = h('li'); inline(last, m[3], 0); list.append(last); sub = null; }
      else break;
      i++; continue;
    }
    if (!lines[i].trim()) { let j = i + 1; while (j < lines.length && !lines[j].trim()) j++; if (j < lines.length && RE_LI.test(lines[j])) { i = j; continue; } break; }
    if (/^\s{2,}\S/.test(lines[i]) && last && !startsBlock(lines[i])) { last.append(document.createTextNode(' ' + lines[i].trim())); i++; continue; }
    break;
  }
  return [list, i];
}
const BR = /<br\s*\/?>/i;
function cellInto(td, text) { text.split(BR).forEach((part, k) => { if (k) td.append(h('br')); inline(td, part.trim(), 0); }); }
function tableOverflow(tx) {
  const w = tx.querySelector('.cg-table-wrap'); if (!w) return;
  const max = w.scrollWidth - w.clientWidth, l = max > 4 && w.scrollLeft > 4, r = max > 4 && w.scrollLeft < max - 4;
  if (l) tx.setAttribute('data-l', ''); else tx.removeAttribute('data-l');
  if (r) tx.setAttribute('data-r', ''); else tx.removeAttribute('data-r');
}
function tableBlock(head, rows) {
  const n = head.length, big = head.map((c) => c.length);
  rows.forEach((r) => r.forEach((c, j) => { if (j < n) big[j] = Math.max(big[j], c.replace(BR, ' ').length); }));
  const wc = big.map((x) => (x >= 80 ? 'w4' : x >= 30 ? 'w3' : x >= 14 ? 'w2' : 'w1'));
  const tx = h('div', 'cg-tblx'), shell = h('div', 'cg-tshell'), wrap = h('div', 'cg-table-wrap'), t = h('table', 'cg-table'), th = h('thead'), tb = h('tbody'), hr = h('tr');
  wrap.tabIndex = 0; wrap.setAttribute('role', 'region'); wrap.setAttribute('aria-label', 'Scrollable table');
  head.forEach((c, j) => { const x = h('th', wc[j]); x.scope = 'col'; cellInto(x, c); hr.append(x); }); th.append(hr);
  rows.forEach((cs) => { const r = h('tr'); for (let j = 0; j < Math.max(n, cs.length); j++) { const x = h('td', wc[j] || 'w2'); cellInto(x, cs[j] || ''); r.append(x); } tb.append(r); });
  t.append(th, tb); wrap.append(t); shell.append(wrap); tx.append(shell, h('div', 'cg-hint', 'Swipe to see more \u2192'));
  wrap.addEventListener('scroll', () => tableOverflow(tx), { passive: true });
  return tx;
}
function renderInto(root, src, copy) {
  const lines = src.replace(/\r\n?/g, '\n').split('\n'); let i = 0;
  while (i < lines.length) {
    const ln = lines[i]; let m;
    if ((m = RE_FENCE.exec(ln))) {
      const buf = []; i++;
      while (i < lines.length && !RE_CLOSE.test(lines[i])) { buf.push(lines[i]); i++; }
      i++; root.append(codeBlock(m[1], buf.join('\n'), copy)); continue;
    }
    if (!ln.trim()) { i++; continue; }
    if ((m = RE_HEAD.exec(ln))) { const lv = m[1].length, e = h(lv === 1 ? 'h2' : lv === 2 ? 'h3' : lv === 3 ? 'h4' : 'h5'); inline(e, m[2].replace(/\s+#+\s*$/, ''), 0); root.append(e); i++; continue; }
    if (RE_HR.test(ln)) { root.append(h('hr')); i++; continue; }
    if (/^\s*>/.test(ln)) {
      const q = []; while (i < lines.length && /^\s*>/.test(lines[i])) { q.push(lines[i].replace(/^\s*>\s?/, '')); i++; }
      const b = h('blockquote'); renderInto(b, q.join('\n'), copy); root.append(b); continue;
    }
    if (ln.includes('|') && i + 1 < lines.length && RE_SEP.test(lines[i + 1]) && lines[i + 1].includes('-')) {
      const head = cells(ln), rows = []; i += 2;
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) { rows.push(cells(lines[i])); i++; }
      root.append(tableBlock(head, rows)); continue;
    }
    if (RE_LI.test(ln)) { const [el, ni] = listBlock(lines, i, copy); root.append(el); i = ni; continue; }
    const p = h('p'); let first = true;
    while (i < lines.length && lines[i].trim() && (first || !startsBlock(lines[i], lines[i + 1]))) {
      if (!first) p.append(h('br')); inline(p, lines[i].trim(), 0); first = false; i++;
    }
    root.append(p);
  }
}
export function renderMarkdown(root, src, copy) { root.replaceChildren(); renderInto(root, String(src || ''), copy || (() => {})); }

// ---------- the screen ----------
export function mount(ctx, root) {
  if (!document.getElementById('cgpt-css')) { const st = h('style'); st.id = 'cgpt-css'; st.textContent = CSS; document.head.append(st); }
  const db = ctx.db, ENDPOINT = ctx.url + '/functions/v1/campusgpt-chat';
  const S = { mode: 'general', conv: null, busy: false, ctl: null, st: null, pending: null, canStream: typeof ReadableStream === 'function' && typeof TextDecoder === 'function' };
  let dead = false, uid = null, vvOff = null, openSheet = null;
  root.className = 'cg'; root.replaceChildren(); root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-label', 'CampusGPT');

  const top = h('div', 'cg-top'), back = ibtn('back', 'Back'), title = h('button', 'cg-ttl'), plus = ibtn('edit', 'New chat'), hist = ibtn('clock', 'Chat history'), set = ibtn('more', 'Settings and memory');
  const t1 = h('span', 'cg-t1'), modeLbl = h('span'), modeLine = h('span', 'cg-mode');
  t1.append(h('span', '', 'CampusGPT'), h('span', 'cg-pill', 'AI')); modeLine.append(modeLbl, icon('chev'));
  title.type = 'button'; title.setAttribute('aria-haspopup', 'dialog'); title.append(t1, modeLine);
  top.append(back, title, plus, hist, set);
  const main = h('div', 'cg-main'), scroll = h('div', 'cg-scroll'), msgs = h('div', 'cg-msgs'); scroll.append(msgs);
  const jump = h('button', 'cg-jump'); jump.type = 'button'; jump.hidden = true; jump.setAttribute('aria-label', 'Scroll to latest message'); jump.append(icon('down'), h('span', '', 'Latest')); main.append(scroll, jump);
  const live = h('div', 'cg-vh'); live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  const foot = h('div', 'cg-foot'), note = h('div', 'cg-note'), comp = h('div', 'cg-comp'), input = h('textarea', 'cg-in'), send = ibtn('send', 'Send', 'cg-send');
  input.rows = 1; input.placeholder = 'Ask CampusGPT\u2026'; input.setAttribute('aria-label', 'Message'); input.maxLength = 4000; input.autocomplete = 'off'; input.enterKeyHint = 'send';
  comp.append(input, send); foot.append(comp, note); root.append(top, main, live, foot);

  const setMode = (k) => { S.mode = k; const l = (MODES.find((m) => m[0] === k) || MODES[0])[1]; modeLbl.textContent = l; title.setAttribute('aria-label', 'CampusGPT. Mode: ' + l + '. Change mode'); };
  setMode('general');
  const stick = () => { scroll.scrollTop = scroll.scrollHeight; syncJump(); };
  const near = () => scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 140;
  const syncJump = () => { jump.hidden = scroll.scrollHeight - scroll.scrollTop - scroll.clientHeight < 220 || !msgs.querySelector('.cg-ar'); };
  scroll.addEventListener('scroll', syncJump, { passive: true });
  jump.onclick = () => { const calm = matchMedia('(prefers-reduced-motion:reduce)').matches; scroll.scrollTo({ top: scroll.scrollHeight, behavior: calm ? 'auto' : 'smooth' }); };
  const tables = () => { msgs.querySelectorAll('.cg-tblx').forEach(tableOverflow); };
  let ro = null; try { if (typeof ResizeObserver === 'function') { let q = 0; ro = new ResizeObserver(() => { if (!q) q = requestAnimationFrame(() => { q = 0; tables(); }); }); ro.observe(scroll); } } catch (e) { ro = null; }
  const say = (t) => { live.textContent = t; };
  const errText = (e) => (e && MISSING.test(e.message || '') ? "CampusGPT isn't switched on yet." + (ctx.isAdmin ? ' (Admin: run campusgpt.sql in Supabase.)' : '') : (e && e.message) || 'Something went wrong. Try again.');
  const fmtTime = (iso) => { try { return new Date(iso).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); } catch (e) { return ''; } };
  const fmtDay = (iso) => { const d = new Date(iso), n = new Date(); try { return d.toDateString() === n.toDateString() ? d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString([], { day: 'numeric', month: 'short' }); } catch (e) { return ''; } };
  const getUid = async () => { if (uid) return uid; const { data } = await db.auth.getSession(); uid = data && data.session && data.session.user.id; return uid; };

  function copyText(text, btn) {
    const done = () => { if (!btn) return; const old = btn.lastChild; if (old) old.textContent = 'Copied'; setTimeout(() => { if (old) old.textContent = 'Copy'; }, 1500); };
    const fallback = () => { const t = h('textarea'); t.value = text; t.style.cssText = 'position:fixed;opacity:0;top:0;left:0'; root.append(t); t.focus(); t.select(); try { document.execCommand('copy'); done(); } catch (e) { /* nothing more to try */ } t.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, fallback); else fallback();
  }

  // ----- quota + availability -----
  const quota = () => {
    const s = S.st; if (!s || s.state !== 'ok') { note.textContent = NOTE; return; }
    const left = Math.max(0, s.limit - s.used);
    note.textContent = NOTE + ' \u00b7 ' + left + ' of ' + s.limit + ' chats left today';
  };
  const lock = (on, placeholder) => { input.disabled = on; send.disabled = on || !input.value.trim(); input.placeholder = placeholder || 'Ask CampusGPT…'; };
  const BLOCK = {
    disabled: ['CampusGPT is resting', 'CampusGPT is temporarily unavailable. Everything else in CampusPlug works as normal.'],
    not_eligible: ['Not available yet', 'CampusGPT is only for active CampusPlug students.'],
    restricted: ['Not available', 'CampusGPT is not available on this account.'],
    needs_tick: ['Blue tick needed', 'CampusGPT is for blue tick students right now. Apply for your blue tick from the You tab.'],
  };
  function blockPanel(head, text) { const b = h('div', 'cg-block'); b.append(h('h2', '', head), h('p', '', text)); return b; }
  async function loadStatus() {
    const { data, error } = await db.rpc('cgpt_my_status');
    if (dead) return;
    if (error || !data) { S.st = { state: 'error' }; msgs.replaceChildren(blockPanel('CampusGPT is not ready', errText(error))); lock(true, 'CampusGPT is not available'); quota(); return; }
    S.st = data; setBlocked();
  }
  function setBlocked() {
    const s = S.st;
    if (s.state !== 'ok') { const b = BLOCK[s.state] || BLOCK.not_eligible; msgs.replaceChildren(blockPanel(b[0], b[1])); lock(true, 'CampusGPT is not available'); quota(); return false; }
    if (s.used >= s.limit) { lock(true, 'Chats used up for today'); quota(); return true; }
    lock(false); quota(); return true;
  }

  // ----- messages -----
  const copyFn = (t, b) => copyText(t, b);
  function userRow(text) { const r = h('div', 'cg-ur'), b = h('div', 'cg-u', text); r.append(b); return r; }
  function aiRow() {
    const r = h('div', 'cg-row cg-ar'), who = h('div', 'cg-who'), body = h('div', 'cg-md'), act = h('div', 'cg-act');
    who.append(icon('sparkles'), h('span', '', 'CampusGPT')); r.append(who, body, act); return { r, body, act };
  }
  function addCopy(act, getText) {
    const b = h('button', 'cg-sm'); b.type = 'button'; b.setAttribute('aria-label', 'Copy response'); b.append(icon('copy'), h('span', '', 'Copy')); b.onclick = () => copyText(getText(), b); act.append(b);
    if (typeof navigator.share === 'function') {
      const s = h('button', 'cg-sm'); s.type = 'button'; s.setAttribute('aria-label', 'Share response'); s.append(icon('share'), h('span', '', 'Share'));
      s.onclick = async () => { try { await navigator.share({ text: getText() }); } catch (e) { /* closed or not allowed: nothing to do */ } }; act.append(s);
    }
  }
  function paintMd(body, text, streaming) {
    // Draw off-screen, then swap in only the blocks that changed, so finished paragraphs and tables are not rebuilt (no flicker, table scroll kept).
    text = String(text).replace(/\u3010[^\u3011]*(\u3011|$)/g, '');   // stray citation marks some AI models invent, such as 【1†L1-L3】
    const tmp = h('div'); renderInto(tmp, text, copyFn);
    if (streaming) { const c = h('span', 'cg-cur'); c.setAttribute('aria-hidden', 'true'); const l = tmp.lastElementChild; (l && /^(P|LI|H2|H3|H4|H5)$/.test(l.tagName) ? l : tmp).append(c); }
    const nw = [...tmp.children], old = [...body.children];
    nw.forEach((n, i) => { if (i < old.length) { if (!old[i].isEqualNode(n)) body.replaceChild(n, old[i]); } else body.append(n); });
    for (let j = old.length - 1; j >= nw.length; j--) old[j].remove();
    body.querySelectorAll('.cg-tblx').forEach(tableOverflow);
  }
  function emptyState() {
    msgs.replaceChildren(); const e = h('div', 'cg-empty'), av = h('div', 'cg-logo'); av.append(icon('sparkles'));
    e.append(av, h('h2', '', 'How can I help you study?'), h('p', '', 'Ask about your courses, assignments, writing or code. I explain step by step. ' + NOTE_LONG));
    const g = h('div', 'cg-sugs'); SUGGEST.forEach(([m, t]) => { const b = h('button', 'cg-sug', t); b.type = 'button'; b.onclick = () => { if (!S.busy && !input.disabled) { setMode(m); go(t); } }; g.append(b); });
    e.append(g); msgs.append(e); syncJump();
  }
  function newChat() {
    if (S.busy) stopNow();
    S.conv = null; S.pending = null; emptyState(); input.value = ''; grow(); if (S.st) setBlocked(); input.focus({ preventScroll: true });
  }

  // ----- sending (streaming) -----
  function grow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight, 120) + 'px'; send.disabled = S.busy ? false : (input.disabled || !input.value.trim()); }
  function busy(on) {
    S.busy = on; const s = send; s.replaceChildren(icon(on ? 'stop' : 'send')); s.classList.toggle('stop', on);
    s.setAttribute('aria-label', on ? 'Stop generating' : 'Send'); s.disabled = on ? false : (input.disabled || !input.value.trim());
  }
  function stopNow() { if (S.ctl) { try { S.ctl.abort(); } catch (e) { /* already stopped */ } } }
  const reasonMsg = (j, status) => {
    const c = j && j.code;
    if (c === 'limit') return (j.error || 'You have used all your CampusGPT chats for today.') + (j.reset_at ? ' It resets at ' + fmtTime(j.reset_at) + '.' : '');
    if (c === 'global_limit') return (j.error || '') + (j.reset_at ? ' (Resets at ' + fmtTime(j.reset_at) + '.)' : '');
    if (c === 'unauthorized' || status === 401) return 'Please sign in again.';
    if (status === 404) return "CampusGPT isn't switched on yet." + (ctx.isAdmin ? ' (Admin: deploy the campusgpt-chat function in Supabase.)' : '');
    return (j && j.error) || 'CampusGPT could not answer right now. Please try again.';
  };

  const techOf = (e) => ((e && (e.name || 'Error')) + ': ' + ((e && e.message) || '')).slice(0, 140);
  async function viaInvoke(text, retry) {   // backup route: the same method CampusPlug Live uses (no word-by-word streaming)
    try {
      const r = await db.functions.invoke('campusgpt-chat', { body: { message: text, mode: S.mode, conversation_id: S.conv, retry: !!retry, stream: false } });
      if (!r.error && r.data && typeof r.data.reply === 'string' && r.data.reply) return { ok: true, d: r.data };
      if (r.error) {
        let j = null, st = 0; try { st = r.error.context.status; j = await r.error.context.json(); } catch (e) { /* no body */ }
        if (j && j.conversation_id) S.conv = j.conversation_id;
        if (j || st) return { failed: { text: reasonMsg(j, st), code: j && j.code, tech: j && j.detail } };
        return { net: techOf(r.error) };
      }
    } catch (e) { return { net: techOf(e) }; }
    return { net: 'no reply in response' };
  }

  async function go(text, retry) {
    text = (text || '').trim(); if (!text || S.busy || dead) return;
    if (S.st && S.st.state === 'ok' && S.st.used >= S.st.limit) { quota(); return; }
    const first = !!msgs.querySelector('.cg-empty, .cg-block');
    if (first) msgs.replaceChildren();
    if (!retry) msgs.append(userRow(text));
    S.pending = { text, mode: S.mode };
    if (!retry) { input.value = ''; grow(); }
    const ai = aiRow(); msgs.append(ai.r); const sk = h('span', 'cg-dots'); sk.setAttribute('aria-hidden', 'true'); sk.append(h('i'), h('i'), h('i')); ai.body.append(sk); stick();
    busy(true); say('CampusGPT is replying');
    const ctl = new AbortController(); S.ctl = ctl;
    let acc = '', raf = 0, srvErr = '', gotDone = false, failed = null, httpDone = false;
    const paint = () => { raf = 0; const n = near(); paintMd(ai.body, acc, true); if (n) stick(); };
    try {
      const { data: ss } = await db.auth.getSession(); const tok = ss && ss.session && ss.session.access_token;
      if (!tok) throw Object.assign(new Error('auth'), { code: 'auth' });
      const res = await fetch(ENDPOINT, { method: 'POST', signal: ctl.signal, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok, apikey: ctx.key },
        body: JSON.stringify({ message: text, mode: S.mode, conversation_id: S.conv, retry: !!retry, stream: S.canStream }) });
      httpDone = true;
      if (!res.ok) { let j = null; try { j = await res.json(); } catch (e) { /* not JSON */ } if (j && j.conversation_id) S.conv = j.conversation_id; failed = { text: reasonMsg(j, res.status), code: j && j.code, j, tech: j && j.detail }; }
      else if (!S.canStream) {
        const j = await res.json(); S.conv = j.conversation_id || S.conv; acc = j.reply || ''; gotDone = true; if (S.st) { S.st.used = j.used || S.st.used + 1; }
      } else {
        const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '';
        for (;;) {
          const { value, done } = await rd.read(); if (done) break;
          buf += dec.decode(value, { stream: true }); let i;
          while ((i = buf.indexOf('\n\n')) >= 0) {
            const chunk = buf.slice(0, i); buf = buf.slice(i + 2);
            const line = chunk.split('\n').find((l) => l.startsWith('data:')); if (!line) continue;
            let ev; try { ev = JSON.parse(line.slice(5)); } catch (e) { continue; }
            if (ev.type === 'meta') { S.conv = ev.conversation_id || S.conv; if (S.st) { S.st.used = ev.used; S.st.limit = ev.limit; } }
            else if (ev.type === 'delta') { acc += ev.text; if (!raf) raf = requestAnimationFrame(paint); }
            else if (ev.type === 'status') { if (!acc && !sk.querySelector('b') && typeof ev.text === 'string') { sk.append(h('b', '', ev.text.slice(0, 40))); say(ev.text.slice(0, 40)); } }
            else if (ev.type === 'done') gotDone = true;
            else if (ev.type === 'error') srvErr = ev.message || 'CampusGPT could not answer right now. Please try again.';
          }
        }
      }
    } catch (e) {
      if (e && e.name === 'AbortError') { /* the student pressed Stop, or left */ }
      else if (e && e.code === 'auth') failed = { text: 'Please sign in again.' };
      else if (!acc) {
        const tech1 = techOf(e);
        const fb = httpDone ? null : await viaInvoke(text, retry);
        if (fb && fb.ok) { S.conv = fb.d.conversation_id || S.conv; acc = fb.d.reply; gotDone = true; if (S.st) S.st.used = fb.d.used || S.st.used + 1; }
        else if (fb && fb.failed) failed = fb.failed;
        else failed = { text: httpDone ? 'The connection dropped. Please try again.' : (navigator.onLine === false ? 'No connection. Check your internet and try again.' : 'Could not reach CampusGPT. Please try again in a moment.'), retry: true, tech: tech1 + (fb && fb.net ? ' | backup: ' + fb.net : '') };
      }
      else srvErr = 'The reply was cut short. What you see was saved.';
    }
    if (raf) cancelAnimationFrame(raf);
    S.ctl = null; if (dead) return; busy(false);
    if (failed || (!acc && !gotDone)) {
      ai.r.remove();
      if (!acc && !failed && ctl.signal.aborted) { if (S.st && !S.conv) { /* stopped before anything arrived */ } quota(); say('Stopped'); input.focus({ preventScroll: true }); return; }
      const f = failed || { text: srvErr || 'CampusGPT could not answer right now. Please try again.' };
      const er = h('div', 'cg-err'); er.setAttribute('role', 'alert'); er.append(h('div', '', f.text)); if (f.tech) { const t = h('div', 'cg-msg', 'Details: ' + f.tech); t.style.wordBreak = 'break-word'; er.append(t); }
      if (f.code !== 'limit' && f.code !== 'global_limit' && f.code !== 'disabled' && f.code !== 'not_eligible' && f.code !== 'restricted' && f.code !== 'needs_tick') {
        const rb = h('button', 'cg-sm'); rb.type = 'button'; rb.append(icon('retry'), h('span', '', 'Try again')); rb.onclick = () => { er.remove(); go(S.pending.text, true); }; er.append(rb);
      } else if (f.code === 'limit' && S.st) { S.st.used = S.st.limit; setBlocked(); }
      else if (f.code && f.code !== 'global_limit') { loadStatus(); }
      msgs.append(er); stick(); say(f.text); return;
    }
    paintMd(ai.body, acc, false);
    if (srvErr) { const n = h('div', 'cg-msg', srvErr); ai.body.after(n); }
    if (acc.trim()) addCopy(ai.act, () => acc);
    if (ctl.signal.aborted && !gotDone) { const n = h('div', 'cg-msg', 'Stopped.'); ai.body.after(n); }
    quota(); if (S.st && S.st.used >= S.st.limit) setBlocked();
    say('CampusGPT replied'); input.focus({ preventScroll: true });
  }

  send.onclick = () => { if (S.busy) stopNow(); else go(input.value); };
  input.addEventListener('input', grow);
  input.addEventListener('keydown', (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
    if (matchMedia('(pointer:coarse)').matches) return;   // on phones Enter makes a new line; the arrow sends
    e.preventDefault(); if (!S.busy) go(input.value);
  });
  plus.onclick = newChat; back.onclick = () => ctx.close();

  // ----- sheets -----
  function sheet(title, opener) {
    const scrim = h('div', 'cg-scrim'), sh = h('div', 'cg-sheet'), hd = h('div', 'cg-sh'), x = ibtn('x', 'Close'), c = h('div', 'cg-sc');
    sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', title);
    hd.append(h('h2', '', title), x); sh.append(hd, c); root.append(scrim, sh);
    const close = () => { scrim.remove(); sh.remove(); openSheet = null; if (opener && opener.isConnected) opener.focus({ preventScroll: true }); };
    scrim.onclick = close; x.onclick = close; openSheet = { close, sh };
    sh.addEventListener('keydown', (e) => { if (e.key === 'Tab') { const f = [...sh.querySelectorAll('button,input,textarea,[tabindex="0"]')].filter((n) => !n.disabled); if (!f.length) return; const a = f[0], z = f[f.length - 1]; if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); } } });
    x.focus({ preventScroll: true });
    return { c, close, gone: () => !sh.isConnected };
  }
  const switchRow = (label, hint, on, onChange) => {
    const b = h('button', 'cg-sw'); b.type = 'button'; b.setAttribute('role', 'switch'); b.setAttribute('aria-checked', String(!!on));
    const t = h('span'); t.append(h('b', '', label)); if (hint) { t.append(document.createElement('br'), h('span', 'cg-p', hint)); }
    b.append(t, h('span', 'cg-knob')); b.onclick = async () => { const next = b.getAttribute('aria-checked') !== 'true'; b.disabled = true; const ok = await onChange(next); b.disabled = false; if (ok !== false) b.setAttribute('aria-checked', String(next)); };
    return b;
  };

  function openModes() {
    const S2 = sheet('Mode', title), g = h('div'); g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', 'Mode');
    MODES.forEach(([k, l]) => {
      const b = h('button', 'cg-mo'), t = h('span', 'cg-mt'); b.type = 'button'; b.dataset.mode = k; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', String(S.mode === k));
      t.append(h('b', '', l), h('span', 'cg-mdesc', MODE_DESC[k])); b.append(t, icon('check')); b.onclick = () => { setMode(k); S2.close(); }; g.append(b);
    });
    S2.c.append(g, h('p', 'cg-p', 'The mode applies to your next message.'));
  }
  title.onclick = openModes;

  // history
  const PAGE = 20;
  async function openHistory() {
    const S2 = sheet('Chat history', hist), list = h('div'); S2.c.append(list); let from = 0;
    const load = async () => {
      const sk = h('div', 'cg-sk'); list.append(sk);
      const { data, error } = await db.from('campusgpt_conversations').select('id,title,mode,updated_at').order('updated_at', { ascending: false }).range(from, from + PAGE - 1);
      sk.remove(); if (S2.gone()) return;
      list.querySelectorAll('.cg-more').forEach((n) => n.remove());
      if (error) { list.append(h('p', 'cg-empty-s', errText(error))); return; }
      if (!data.length && from === 0) { list.append(h('p', 'cg-empty-s', 'No chats yet. Your chats are saved here.')); return; }
      data.forEach((c) => {
        const row = h('div', 'cg-li'), b = h('button', 'cg-lb'), del = ibtn('trash', 'Delete this chat'); b.type = 'button';
        b.append(h('b', '', c.title), h('span', '', (MODES.find((m) => m[0] === c.mode) || ['', 'General'])[1] + ' · ' + fmtDay(c.updated_at)));
        b.onclick = () => { S2.close(); openConv(c); };
        del.onclick = async () => {
          if (!confirm('Delete this chat? This cannot be undone.')) return;
          const r = await db.from('campusgpt_conversations').delete().eq('id', c.id);
          if (r.error) { alert(errText(r.error)); return; }
          row.remove(); if (S.conv === c.id) newChat(); if (!list.querySelector('.cg-li')) list.append(h('p', 'cg-empty-s', 'No chats yet. Your chats are saved here.'));
        };
        row.append(b, del); list.append(row);
      });
      from += data.length;
      if (data.length === PAGE) { const m = h('button', 'cg-btn alt cg-more', 'Load more'); m.type = 'button'; m.onclick = load; list.append(m); }
    };
    load();
  }
  async function openConv(c) {
    if (S.busy) stopNow();
    S.conv = c.id; S.pending = null; setMode(MODES.some((m) => m[0] === c.mode) ? c.mode : 'general'); msgs.replaceChildren(); const sk = h('div', 'cg-sk'); msgs.append(sk, h('div', 'cg-sk'), h('div', 'cg-sk'));
    const load = async (before) => {
      let q = db.from('campusgpt_messages').select('id,role,content,created_at').eq('conversation_id', c.id).order('created_at', { ascending: false }).limit(30);
      if (before) q = q.lt('created_at', before);
      return q;
    };
    const { data, error } = await load();
    if (dead || S.conv !== c.id) return;
    msgs.replaceChildren();
    if (error) { msgs.append(blockPanel('Could not open this chat', errText(error))); return; }
    const draw = (rows, atTop) => {
      const frag = document.createDocumentFragment();
      rows.forEach((m) => { if (m.role === 'user') frag.append(userRow(m.content)); else { const a = aiRow(); paintMd(a.body, m.content, false); addCopy(a.act, () => m.content); frag.append(a.r); } });
      const mb = msgs.querySelector('.cg-more'); if (atTop) { if (mb) mb.after(frag); else msgs.prepend(frag); } else msgs.append(frag);
    };
    let rows = data.slice().reverse(), oldest = rows.length ? rows[0].created_at : null;
    // draw oldest-first, so older pages go above
    draw(rows, false);
    if (data.length === 30) {
      const m = h('button', 'cg-btn alt cg-more', 'Load earlier messages'); m.type = 'button'; msgs.prepend(m);
      m.onclick = async () => {
        m.disabled = true; const r = await load(oldest); if (dead) return; if (r.error) { m.disabled = false; m.textContent = 'Try again'; return; }
        const older = r.data.slice().reverse(); const keep = scroll.scrollHeight;
        if (older.length) { oldest = older[0].created_at; draw(older, true); }
        if (r.data.length < 30) m.remove(); else { m.disabled = false; }
        scroll.scrollTop += scroll.scrollHeight - keep;
      };
    }
    stick(); tables(); if (S.st) setBlocked();
  }

  // settings + memory (+ admin)
  async function openSettings() {
    const S2 = sheet('Settings and memory', set), c = S2.c;
    const st = h('p', 'cg-p'); const usedText = () => { const s = S.st; return s && s.state === 'ok' ? 'Today: ' + s.used + ' of ' + s.limit + ' chats used. Resets at ' + fmtTime(s.reset_at) + '.' : ''; }; st.textContent = usedText(); c.append(st);
    c.append(h('div', 'cg-sec', 'Memory'));
    const memMsg = h('p', 'cg-msg'); memMsg.setAttribute('role', 'status');
    const sw = switchRow('Remember notes about me', 'Off by default. When on, the notes below are sent with your questions so answers fit you. CampusGPT never saves notes by itself.', !!(S.st && S.st.memory_enabled), async (on) => {
      const u = await getUid(); if (!u) return false; memMsg.className = 'cg-msg'; memMsg.textContent = '';
      const r = await db.from('campusgpt_prefs').upsert({ user_id: u, memory_enabled: on }, { onConflict: 'user_id' });
      if (r.error) { memMsg.className = 'cg-msg bad'; memMsg.textContent = errText(r.error); return false; }
      if (S.st) S.st.memory_enabled = on; return true;
    });
    const list = h('div'), add = h('div', 'cg-f'), inp = h('input', 'cg-fi'), addBtn = h('button', 'cg-btn', 'Add');
    inp.maxLength = 200; inp.placeholder = 'e.g. I study Biochemistry, 200L'; inp.setAttribute('aria-label', 'New note'); addBtn.type = 'button'; add.append(inp, addBtn);
    c.append(sw, memMsg, h('p', 'cg-p', 'Do not save passwords, ID numbers, phone numbers or bank details.'), add, list);
    const clear = h('button', 'cg-btn bad', 'Delete all notes'); clear.type = 'button'; clear.hidden = true;
    const draw = async () => {
      const { data, error } = await db.from('campusgpt_memory').select('id,fact').order('created_at', { ascending: true });
      if (S2.gone()) return; list.replaceChildren();
      if (error) { memMsg.className = 'cg-msg bad'; memMsg.textContent = errText(error); return; }
      clear.hidden = !data.length;
      if (!data.length) list.append(h('p', 'cg-empty-s', 'No notes saved.'));
      data.forEach((m) => {
        const row = h('div', 'cg-li'), t = h('div', 'cg-lb'), ed = ibtn('pencil', 'Edit note'), del = ibtn('trash', 'Delete note'); t.append(h('b', '', m.fact)); t.firstChild.style.whiteSpace = 'normal';
        ed.onclick = async () => { const v = prompt('Edit note', m.fact); if (v === null) return; const r = await db.from('campusgpt_memory').update({ fact: v }).eq('id', m.id); memMsg.className = r.error ? 'cg-msg bad' : 'cg-msg'; memMsg.textContent = r.error ? errText(r.error) : ''; draw(); };
        del.onclick = async () => { const r = await db.from('campusgpt_memory').delete().eq('id', m.id); if (r.error) { memMsg.className = 'cg-msg bad'; memMsg.textContent = errText(r.error); return; } draw(); };
        row.append(t, ed, del); list.append(row);
      });
    };
    addBtn.onclick = async () => {
      const v = inp.value.trim(); if (!v) return; const u = await getUid(); if (!u) return; addBtn.disabled = true;
      const r = await db.from('campusgpt_memory').insert({ user_id: u, fact: v }); addBtn.disabled = false;
      if (r.error) { memMsg.className = 'cg-msg bad'; memMsg.textContent = errText(r.error); return; }
      inp.value = ''; memMsg.className = 'cg-msg'; memMsg.textContent = ''; draw();
    };
    clear.onclick = async () => { if (!confirm('Delete all your saved notes?')) return; const u = await getUid(); const r = await db.from('campusgpt_memory').delete().eq('user_id', u); if (r.error) { memMsg.className = 'cg-msg bad'; memMsg.textContent = errText(r.error); return; } draw(); };
    c.append(clear);
    c.append(h('div', 'cg-sec', 'Chats'));
    const dall = h('button', 'cg-btn bad', 'Delete all chats'); dall.type = 'button'; const dm = h('p', 'cg-msg'); dm.setAttribute('role', 'status');
    dall.onclick = async () => { if (!confirm('Delete ALL your CampusGPT chats? This cannot be undone.')) return; const u = await getUid(); const r = await db.from('campusgpt_conversations').delete().eq('user_id', u); if (r.error) { dm.className = 'cg-msg bad'; dm.textContent = errText(r.error); return; } dm.className = 'cg-msg'; dm.textContent = 'All chats deleted.'; newChat(); };
    c.append(dall, dm);
    draw();
    if (ctx.isAdmin) adminPanel(c, S2);
  }
  async function adminPanel(c, S2) {
    const box = h('div'); c.append(h('div', 'cg-sec', 'Admin'), box); box.append(h('div', 'cg-sk'));
    const { data, error } = await db.rpc('cgpt_admin_get'); if (S2.gone()) return; box.replaceChildren();
    if (error || !data) { box.append(h('p', 'cg-p', errText(error))); return; }
    const g = h('div', 'cg-grid');
    [['Chats today', data.today_requests], ['Students today', data.today_students], ['Chats, 7 days', data.week_requests], ['Tokens, 7 days', data.week_tokens], ['Provider errors, 24h', data.errors_24h], ['Restricted', data.restricted]].forEach(([l, v]) => { const s = h('div', 'cg-stat'); s.append(h('b', '', String(v)), h('span', '', l)); g.append(s); });
    box.append(g);
    const cfg = { enabled: data.enabled, tick: data.require_blue_tick }, msg = h('p', 'cg-msg'); msg.setAttribute('role', 'status');
    const num = (label, v, min, max) => { const i = h('input', 'cg-fi'); i.type = 'number'; i.inputMode = 'numeric'; i.min = min; i.max = max; i.value = v; const l = h('label', 'cg-lab', label); l.append(i); return [l, i]; };
    const [l1, dl] = num('Chats per student per day', data.daily_limit, 1, 500), [l2, gl] = num('Chats per day for everyone (match your AI provider free limit)', data.global_daily_limit, 1, 1000000), [l3, mt] = num('Longest reply (tokens)', data.max_output_tokens, 64, 4096);
    const s1 = switchRow('CampusGPT on', 'Turn off to disable the AI instantly. The rest of CampusPlug is not affected.', cfg.enabled, async (on) => { cfg.enabled = on; return true; });
    const s2 = switchRow('Blue tick students only', 'Off = every active student can use it.', cfg.tick, async (on) => { cfg.tick = on; return true; });
    const save = h('button', 'cg-btn', 'Save settings'); save.type = 'button';
    save.onclick = async () => {
      save.disabled = true; msg.className = 'cg-msg'; msg.textContent = 'Saving…';
      const r = await db.rpc('cgpt_admin_set_config', { p_enabled: cfg.enabled, p_require_blue_tick: cfg.tick, p_daily_limit: Number(dl.value), p_global_daily_limit: Number(gl.value), p_max_output_tokens: Number(mt.value) });
      save.disabled = false; if (r.error) { msg.className = 'cg-msg bad'; msg.textContent = r.error.message; return; } msg.textContent = 'Saved.'; loadStatus();
    };
    const rf = h('div', 'cg-f'), ru = h('input', 'cg-fi'), rb = h('button', 'cg-btn bad', 'Restrict'), ra = h('button', 'cg-btn alt', 'Allow'); ru.placeholder = '@username'; ru.setAttribute('aria-label', 'Username'); ru.autocapitalize = 'none'; rb.type = ra.type = 'button'; rf.append(ru, rb, ra);
    const rm = h('p', 'cg-msg'); rm.setAttribute('role', 'status');
    const doR = async (on) => { const r = await db.rpc('cgpt_admin_restrict', { p_username: ru.value.trim(), p_on: on, p_reason: null }); rm.className = r.error ? 'cg-msg bad' : 'cg-msg'; rm.textContent = r.error ? r.error.message : (on ? 'Restricted.' : 'Allowed again.'); };
    rb.onclick = () => doR(true); ra.onclick = () => doR(false);
    box.append(s1, s2, l1, l2, l3, save, msg, h('div', 'cg-sec', 'Restrict a student'), rf, rm);
  }
  hist.onclick = openHistory; set.onclick = openSettings;

  // keyboard on iPhone: keep the screen exactly as tall as what is visible
  const vv = window.visualViewport;
  const fit = () => { if (!vv || dead) return; root.style.height = vv.height + 'px'; root.style.top = vv.offsetTop + 'px'; if (document.activeElement === input) stick(); };
  if (vv) { vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit); vvOff = () => { vv.removeEventListener('resize', fit); vv.removeEventListener('scroll', fit); }; }
  const esc = (e) => { if (e.key === 'Escape' && !dead) { e.preventDefault(); if (openSheet) openSheet.close(); else ctx.close(); } };
  document.addEventListener('keydown', esc);

  emptyState(); grow(); quota(); lock(true, 'Loading…');
  loadStatus().then(() => { if (!dead) input.focus({ preventScroll: true }); });

  return { destroy() { dead = true; document.removeEventListener('keydown', esc); if (S.ctl) { try { S.ctl.abort(); } catch (e) { /* ignore */ } } if (vvOff) vvOff(); if (ro) ro.disconnect(); } };
}
