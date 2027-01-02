// Puts the animated hero in place of the current one once the page is running.
{const still=matchMedia('(prefers-reduced-motion:reduce)').matches,phone=matchMedia('(max-width:760px)');
let early;
// build the hero and start its video; used at once, before the page's own code has loaded
const make=old=>{const btn=old.querySelector('.heroActions .btn').outerHTML;
const a=document.createElement('div');a.className='vhero';a.innerHTML='<video muted loop playsinline aria-label="Animated 3D model of downtown Calgary, with a route linking a local search, a missed call answered by an automatic text, a new booking, a completed job with a review request, an example five-star review and a repeat booking"></video><h1><span>Be found.</span> <span>Be hired.</span> <span>Be reviewed.</span> <span class="on">Be hired again.</span></h1><p class="vsub">Helping Calgary and area trades win more work with better websites and custom automation.</p><div class="cta">'+btn+'</div><button type="button" id="hp"></button>';
const v=a.querySelector('video'),b=a.querySelector('#hp');v.muted=true;
const s=()=>{b.textContent=v.paused?'▶':'❚❚';b.setAttribute('aria-label',v.paused?'Play animation':'Pause animation')};v.onplay=v.onpause=s;s();
b.onclick=()=>v.paused?v.play().catch(()=>{}):v.pause();
const pick=()=>{const k=phone.matches?'-phone':'';v.poster='/assets/hero/poster'+k+(still?'-all.jpg':'-auto.webp');v.src='/assets/hero/hero'+k+'-auto.mp4';if(!still)v.play().catch(()=>{})};
// every headline line always shows: light grey until the route reaches it, orange while it is there, then navy
const L=[...a.querySelectorAll('h1 span')],beat=[0,2.6,5.1,7.4],t0=performance.now();const lit=()=>{const t=v.currentTime%12;let n=0;for(let i=0;i<4;i++)if(t>=beat[i])n=i;if(!v.currentTime&&performance.now()-t0>2500)n=3;L.forEach((e,i)=>{const c=i>n?'off':i==n?'on':'';if(e.className!==c)e.className=c});requestAnimationFrame(lit)};if(!still)lit();
pick();phone.addEventListener('change',pick);a.resume=()=>{if(!still)v.play().catch(()=>{})};return a};
const put=()=>{const home=document.getElementById('home'),old=home&&home.querySelector('.scene');if(!old||home.querySelector('.vhero'))return;
const a=early||make(old);early=0;a.style.cssText='';const call=old.querySelector('.heroCall').outerHTML;
const c=document.createElement('div');c.className='wrap vcopy';c.innerHTML='<div><p class="offer">We build it first. You decide after.</p></div><div class="acts">'+call+'</div>';
old.before(a,c);a.resume()};
// wait for React to take over the page, so it does not undo the change
const go=()=>{let n=0;const h=document.getElementById('home'),o=h&&h.querySelector('.scene');
// until then, show it on top of the space kept for it
if(o){early=make(o);const q=h.getBoundingClientRect();early.style.cssText='position:absolute;left:0;right:0;z-index:1;top:'+(q.top+scrollY)+'px';document.body.append(early)}const t=setInterval(()=>{const e=document.querySelector('.scene');if((e&&Object.keys(e).some(k=>k.startsWith('__reactFiber')))||++n>60){clearInterval(t);put();new MutationObserver(put).observe(document.getElementById('home'),{childList:true})}},50)};go()}
