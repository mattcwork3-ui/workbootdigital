import { answers, localTopic } from "./catalog.js";

const host = document.createElement("div");
document.body.append(host);
const root = host.attachShadow({mode:"open"});
// Enable a same-origin API only after the Worker is provisioned and verified.
const chatEnabled = document.querySelector('meta[name="workboot-chat"][content="enabled"]') !== null;
root.innerHTML = `
<style>
*{box-sizing:border-box}
dialog{padding:0;border:none;border-radius:20px;background:#faf3e8;color:#161d24;width:min(470px,94vw);max-height:90dvh;box-shadow:0 20px 80px #0004;font:16px/1.45 Inter,system-ui,sans-serif}
dialog::backdrop{background:#111a22b8}
header,nav,.row{display:flex;align-items:center;gap:8px}
header{background:#161d24;color:#faf3e8;padding:14px 20px;justify-content:space-between}
header strong{font-size:19px}
header strong:before{content:"";display:inline-block;background:#ff6a1f;width:9px;height:17px;transform:skew(-14deg);margin-right:10px}
button,input{font:inherit;border-radius:10px;padding:10px 12px;min-height:44px;border:1px solid #b3b8b7;color:inherit;background:white}
button{cursor:pointer;font-weight:700;background:transparent;border-color:#939b9f}
button:disabled{opacity:.6;cursor:wait}
button[type=submit]{background:#ff6a1f;border-color:#ff6a1f}
nav{margin:18px 18px 0}
nav button{flex:1}
section{padding:16px 18px 20px}
input{display:block;width:100%;min-width:0;font-weight:400;margin-top:4px}
.row input{margin:0}
p{margin:0 0 12px}
small,footer{font-size:13px;color:#44515d;display:block;margin-top:10px}
footer{margin:0 18px;padding:14px 0;border-top:1px solid #d2cbbf}
a{color:#12646c;font-weight:bold}
#log{max-height:32dvh;overflow:auto;overflow-wrap:anywhere}
#log p{background:white;padding:12px 14px;border-radius:3px 14px 14px;max-width:93%}
#log .mine{margin-left:auto;background:#17646d;color:white;border-radius:14px 3px 14px 14px}
#choices:not([hidden]){display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}
#choices button{font-size:14px;border-radius:24px;min-height:40px}
:focus-visible{outline:3px solid #268994;outline-offset:2px}
</style>
<dialog aria-labelledby="heading">
<header><strong id="heading">Ask Workboot</strong><button id="close" aria-label="Close assistant">✕</button></header>
<nav><button id="estimate">Build my estimate →</button></nav>
<section id="chat">
<div id="log" role="log" aria-label="Conversation"><p>What would you like to know about getting found and booked online?</p></div>
<div id="choices"><button>What’s included in setup?</button><button>How much?</button><button>Free audit</button></div>
<form class="row"><input aria-label="Your question" placeholder="Ask a question…" maxlength="300" required autocomplete="off"><button type="submit">Ask</button></form>
<small>${chatEnabled ? "AI may match your last three questions to Workboot answers using OpenAI." : "Using saved Workboot answers on this device."} Leave out contact and private details.</small>
<small id="status" role="status"></small>
</section>
<footer>Prefer a person? <a href="tel:+14039091262">Call 403-909-1262</a></footer>
</dialog>`;

const $ = selector => root.querySelector(selector);
const dialog = $("dialog");
function startEstimate() {
  dialog.close();
  document.querySelector("workboot-estimate").dispatchEvent(new Event("start-estimate"));
}
for (const button of document.querySelectorAll("[data-workboot]")) {
  if (!(button instanceof HTMLButtonElement)) continue;
  button.hidden = false;
  button.onclick = () => {
    if (button.dataset.workboot === "estimate") return startEstimate();
    dialog.showModal();
  };
}
$("#close").onclick = () => dialog.close();
$("#estimate").onclick = startEstimate;

const history = [];
function say(text, mine = false) {
  const line = document.createElement("p");
  line.textContent = text;
  if (mine) line.className = "mine";
  const log = $("#log");
  log.append(line);
  if (log.children.length > 20) log.firstElementChild.remove();
  log.scrollTop = log.scrollHeight;
}
const input = $("#chat input");
const send = $("#chat button[type=submit]");
for (const button of root.querySelectorAll("#choices button")) {
  if (!(button instanceof HTMLButtonElement)) continue;
  button.onclick = () => {
    input.value = button.textContent;
    $("#chat form").requestSubmit();
  };
}
$("#chat form").onsubmit = async event => {
  event.preventDefault();
  const question = input.value.trim();
  if (!question || send.disabled) return;
  if (/@|(?:\d[ .()+-]*){7}/.test(question)) {
    $("#status").textContent = "Please remove contact details. Use the request form to share them.";
    return;
  }
  say(question, true);
  $("#choices").hidden = true;
  input.value = "";
  if (!chatEnabled) {
    say(answers[localTopic(question)]);
    $("#status").textContent = "Using saved answers.";
    return;
  }
  send.disabled = true;
  $("#status").textContent = "Checking your question…";
  history.push(question);
  if (history.length > 3) history.shift();
  try {
    const response = await fetch("/api/workboot-chat", {
      method:"POST", headers:{"Content-Type":"application/json"},
      body:JSON.stringify({questions:history}), signal:AbortSignal.timeout(12000)
    });
    if (!response.ok) throw Error();
    const {topic} = await response.json();
    if (!Object.hasOwn(answers, topic)) throw Error();
    say(answers[topic]);
    $("#status").textContent = "AI matched this answer.";
  } catch {
    say(answers[localTopic(question)]);
    $("#status").textContent = "Using saved answers. AI is unavailable.";
  } finally {
    send.disabled = false;
  }
};
