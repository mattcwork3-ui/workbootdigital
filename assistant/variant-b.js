import { estimateSelection } from "./catalog.js";

const host = document.querySelector("workboot-estimate");
const root = host.attachShadow({mode:"open"});
root.innerHTML = `
<style>
*{box-sizing:border-box}
:host{display:block;scroll-margin-top:88px;padding:1px 0;background:#faf6ed;color:#18232a;font:16px/1.45 system-ui,sans-serif}
a{color:inherit;text-decoration:none}
.layout{width:min(1100px,90%);margin:auto}
.line,.choice,.cta{display:flex;align-items:center;justify-content:space-between}
.layout{display:grid;grid-template-columns:1.23fr 1fr;gap:7%;align-items:start;margin:clamp(35px,7vh,85px) auto}
h2,h3,p{margin:0}
.headline{font-size:clamp(36px,4vw,58px);line-height:1.05;letter-spacing:-.062em;margin:12px 0}
.tag{font:700 12px monospace;letter-spacing:.12em;text-transform:uppercase;color:#9d3c0c}
.intro{color:#536068}
fieldset{border:0;margin:26px 0 0;padding:0;min-width:0}
legend,.label{font-weight:750;padding:0}
.choice{position:relative;justify-content:start;gap:15px;border:1px solid #cbc6bc;padding:17px;border-radius:13px;margin-top:11px;cursor:pointer;background:#fffcf7}
.choice:has(:checked){box-shadow:inset 0 0 0 1px #df510b;border-color:#df510b;background:#ffede0}
input[type=checkbox]{appearance:none;flex:none;width:23px;height:23px;border-radius:6px;border:1px solid #909795;background:white;margin:0;display:grid;place-items:center}
input:checked{background:#19262e;border-color:#19262e}
input:checked:before{content:"";height:11px;width:5px;border:solid white;border-width:0 2px 2px 0;transform:rotate(40deg) translate(-1px,-1px)}
strong{display:block;font-size:18px}
small{display:block;font-size:14px;color:#505a60}
.fields{display:grid;grid-template-columns:1fr 1fr;gap:15px;margin-top:18px}
.trade{display:block;margin-top:15px}.fields label,.trade{font-size:14px;font-weight:700}
select,input[type=text]{display:block;font:400 16px system-ui;background:#fffcf7;border:1px solid #cbc6bc;border-radius:9px;width:100%;min-width:0;color:inherit;padding:12px;margin-top:6px}
aside{position:relative;overflow:hidden;padding:32px;border-radius:20px;background:#17242d;color:#fff9ed}
aside .tag{color:#ff954d}
svg{display:block;width:100%;color:#ff873f;margin:5px auto 14px}
.result{font-size:30px;letter-spacing:-.05em;line-height:1.15}
#price{padding:19px 0;font-size:18px;font-weight:700}
.line{border-top:1px dashed #67747c;padding:12px 0;color:#e0e5e6;font-size:14px}
.line b{color:#fff9ed;font-size:16px}
.cta{font-weight:800;padding:15px 19px;background:#ff762b;color:#14212a;border-radius:10px;margin:20px 0 12px}
.cta:hover{background:#ffa76d}
aside small{color:#cdd4d7}
:focus-visible{outline:3px solid #12888e;outline-offset:3px}
@media(max-width:800px){
.layout{grid-template-columns:1fr;gap:22px;margin:26px auto}
fieldset{margin-top:18px}
.choice{padding:12px;gap:11px}
.fields{gap:9px;margin-top:14px}
.fields label{min-width:0}
select,input[type=text]{padding:10px 6px}
strong{font-size:16px}
aside{padding:22px}
svg{width:35%;position:absolute;top:7px;right:20px}
.result{font-size:25px;margin-top:18px}
#price{padding:12px 0}
}

</style>
<div class="layout">
<section>
<p class="tag">Online presence · Calgary</p>
<h2 class="headline" tabindex="-1">Build your estimate.</h2>
<p class="intro">Choose what you need. Your starting price updates as you go.</p>
<fieldset>
<legend>What can we help with?</legend>
<label class="choice"><input id="setup" type="checkbox" checked><span><strong>Get my business online</strong><small>Website, Google profile and booking setup</small></span></label>
<label class="choice"><input id="care" type="checkbox" checked><span><strong>Keep it running</strong><small>Monthly updates, follow-ups and review requests</small></span></label>
</fieldset>
<div class="fields">
<label>When to start<select id="timing"><option>This month</option><option>In 1–3 months</option><option>Just exploring</option></select></label>
<label>Budget<select id="budget"><option value="paid">Open to paid</option><option value="explore">Free review only</option></select></label>
</div>
<label class="trade">Trade and service area<input type="text" maxlength="120" placeholder="e.g. Roofing in Calgary"></label>
</section>
<aside>
<p class="tag">Your estimate</p>
<svg aria-hidden="true" viewBox="0 0 400 107" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round">
<circle cx="296" cy="59" r="41" fill="#ff833d"/>
<path d="M0 93L73 34 99 57 148 13 204 64 227 47 264 80 289 63 307 77 355 41 400 85V103H0Z" fill="#17242d"/>
<path d="M45 57L69 48 74 54 79 46M115 43L140 33 149 39 161 32 180 42M338 54L352 51 357 57 363 48"/>
<path d="M10 103V88H48V77H61V61H87V103H100V80H130V64H161V103H171V49H200V103H211L216 39H209L206 27H234L231 39H224L229 103H242V81H268V103H281V67H305V103H315V78H337V60H361V103H371V88H391V103Z" fill="#17242d"/>
<path d="M220 27V2M210 33H231M69 69V98M77 69V98M179 57V96M191 57V96M288 74V95M298 74V95M344 69H355M344 78H355M344 87H355"/>
</svg>
<div aria-live="polite" aria-atomic="true">
<h3 class="result" id="title"></h3>
<p id="price"></p>
<div class="line">Audit &amp; private preview<b>Free</b></div>
<div class="line">Next step<b id="next"></b></div>
</div>
<a class="cta" href="/#preview">Review my request <span aria-hidden="true">→</span></a>
<small>Review your details before sending. We’ll confirm your price in writing before work begins.</small>
</aside>
</div>`;

const setup = /** @type {HTMLInputElement} */ (root.getElementById("setup"));
const care = /** @type {HTMLInputElement} */ (root.getElementById("care"));
const timing = /** @type {HTMLSelectElement} */ (root.getElementById("timing"));
const budget = /** @type {HTMLSelectElement} */ (root.getElementById("budget"));
const trade = /** @type {HTMLInputElement} */ (root.querySelector(".trade input"));

function render() {
  const { estimate, next, interest } = estimateSelection(setup.checked, care.checked, timing.value, budget.value);
  const [name, price] = estimate.split(" · ");
  root.getElementById("title").textContent = name;
  root.getElementById("price").textContent = price;
  root.getElementById("next").textContent = next;
  return [trade.value.trim(), interest,
    timing.value, budget.selectedOptions[0].textContent, next, estimate].filter(Boolean).join(" | ");
}

root.addEventListener("change", render);
render();

const review = /** @type {HTMLAnchorElement} */ (root.querySelector(".cta"));
review.onclick = event => {
  const summary = document.getElementById("estimate-summary");
  if (!(summary instanceof HTMLTextAreaElement)) return;
  event.preventDefault();
  summary.value = render();
  summary.disabled = false;
  summary.parentElement.hidden = false;
  document.getElementById("preview").scrollIntoView({behavior:"instant"});
  document.getElementById("n").focus({preventScroll:true});
};

host.addEventListener("start-estimate", () => {
  host.scrollIntoView({behavior:"instant"});
  root.querySelector("h2").focus({preventScroll:true});
});
