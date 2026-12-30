(()=>{async function q(e={}){let t=await fetch("api/devices",e);if(!t.ok)throw new Error(`HTTP ${t.status}`);return t.json()}async function T(e,t,r){let s=await fetch("api/control",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({device_id:e,action:t,value:r})});if(!s.ok)throw new Error(`HTTP ${s.status}`);return s.json()}function $(e){let t=e.state==="ON",r=e.brightness??0,s=e.protocol==="z2m"?254:100,o=Math.round(r/s*100),a=t?"light-on":"",n=t?1:.3;return`
    <div class="light-card ${a}">
      <div class="light-bulb" data-action="power" data-id="${e.id}" data-state="${t?"ON":"OFF"}">
        <svg style="width:48px;height:48px;opacity:${n}" viewBox="0 0 24 24" fill="none" stroke="${t?"#fbbf24":"var(--text-muted)"}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 18h6M10 22h4"/>
          <path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z" fill="${t?"rgba(251,191,36,.15)":"none"}"/>
        </svg>
      </div>
      <div class="light-info">
        <span class="light-pct">${o}%</span>
      </div>
      <input type="range" class="light-slider" min="0" max="${s}" value="${r}" data-action="brightness" data-id="${e.id}" data-max="${s}">
    </div>`}function _(e){document.querySelectorAll(".light-bulb").forEach(t=>{t.addEventListener("click",()=>{let s=t.dataset.state==="ON"?"OFF":"ON";t.dataset.state=s;let o=t.closest(".device-card"),a=o?.querySelector(".light-card"),n=o?.querySelector(".light-pct");s==="ON"?a?.classList.add("light-on"):(a?.classList.remove("light-on"),n&&(n.textContent="Aus")),e(t.dataset.id,"power",s)})}),document.querySelectorAll(".light-slider").forEach(t=>{let r;t.addEventListener("input",()=>{let o=t.closest(".device-card")?.querySelector(".light-pct"),a=Number(t.dataset.max||100),n=Math.round(t.value/a*100);o&&(o.textContent=`${n}%`)}),t.addEventListener("change",()=>{clearTimeout(r),r=setTimeout(()=>{e(t.dataset.id,"brightness",Number(t.value))},300)})})}var H=[{value:"off",label:"Aus"},{value:"heat",label:"Heizen"},{value:"auto",label:"Auto"}],Z=[{value:"off",label:"Aus"},{value:"cool",label:"K\xFChlen"},{value:"auto",label:"Auto"}];function w(e){let t=e.temperature??20,r=e.current_temp,s=e.system_mode||"off",o=e.protocol==="midea",a=o?s!=="off"&&e.state==="ON":e.heating==="ON"||s==="heat",n=e.last_seen!=null||e.temperature!=null,i=o?a?s==="cool"?"K\xFChlt...":s==="heat"?"Heizt...":"Aktiv":"Standby":a?"Heizt...":"Standby",l=a?"heating":"idle",d=n?"":"offline",h=n?"Online":"Offline",v=r!=null?`Ist-Temperatur: ${r}\xB0C`:"",L=(o?Z:H).map(g=>`<button class="thermo-mode-btn ${g.value===s?"active":""}" data-mode="${g.value}" data-id="${e.id}">${g.label}</button>`).join("");return`
    <div class="thermo-card">
      <div class="thermo-header">
        <span class="thermo-state"><span class="dot ${l}"></span>${i}</span>
        <span class="thermo-badge ${d}">${h}</span>
      </div>
      <div class="thermo-setpoint">${t}\xB0C</div>
      <div class="thermo-current">${v}</div>
      <input type="range" class="thermo-slider" min="${o?16:5}" max="30" step="${o?1:.5}" value="${t}" data-action="temperature" data-id="${e.id}">
      <div class="thermo-modes">${L}</div>
    </div>`}function O(e){document.querySelectorAll(".thermo-slider").forEach(t=>{let r;t.addEventListener("input",()=>{let o=t.closest(".device-card")?.querySelector(".thermo-setpoint");o&&(o.textContent=`${t.value}\xB0C`)}),t.addEventListener("change",()=>{clearTimeout(r),r=setTimeout(()=>{e(t.dataset.id,"temperature",Number(t.value))},1500)})}),document.querySelectorAll(".thermo-mode-btn").forEach(t=>{t.addEventListener("click",()=>{t.closest(".thermo-modes").querySelectorAll(".thermo-mode-btn").forEach(s=>s.classList.remove("active")),t.classList.add("active"),e(t.dataset.id,"system_mode",t.dataset.mode)})})}function N(e){return e?Date.now()-new Date(e).getTime()>864e5:!1}var B=0,K=40;function S(e){let t=e.temperature??null,r=e.unit||"\xB0C",o=N(e.last_seen)?"status-dot stale":"status-dot live";if(t===null)return`<div class="sensor-gauge">
      <span class="${o}"></span>
      <div class="gauge-value">\u2013${r}</div>
    </div>`;if(r!=="\xB0C")return W(t,r,o);let a=Math.max(0,Math.min(100,(t-B)/(K-B)*100)),n=52,i=2*Math.PI*n,l=i-a/100*i,d="#06d6a0";return t>30?d="var(--red)":t<10&&(d="#48bfe3"),`
    <div class="sensor-gauge">
      <span class="${o}"></span>
      <svg class="gauge-ring" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="${n}" fill="none" stroke="var(--border)" stroke-width="8"/>
        <circle cx="60" cy="60" r="${n}" fill="none" stroke="${d}" stroke-width="8"
                stroke-dasharray="${i}" stroke-dashoffset="${l}"
                stroke-linecap="round" transform="rotate(-90 60 60)"/>
      </svg>
      <div class="gauge-value">${t}${r}</div>
    </div>`}function W(e,t,r){let s=Number(e).toFixed(2),[o,a]=s.split("."),i=o.padStart(5,"0").split("").map(l=>`<span class="counter-digit">${l}</span>`).join("")+'<span class="counter-sep">.</span>'+a.split("").map(l=>`<span class="counter-digit counter-decimal">${l}</span>`).join("");return`
    <div class="counter-display">
      <span class="${r}"></span>
      <div class="counter-digits">${i}</div>
      <div class="counter-unit">${t}</div>
    </div>`}function D(e){let t=e.position??100,r=18+Math.round((100-t)*1.02),s="width:22px;height:22px;stroke:currentColor;stroke-width:2.5;fill:none;stroke-linecap:round;stroke-linejoin:round;display:block",o=`
    <svg viewBox="0 0 160 140" style="width:100%;height:140px;display:block;touch-action:none">
      <rect x="20" y="14" width="120" height="120" rx="3" fill="none" stroke="var(--border)" stroke-width="2"/>
      <line x1="80" y1="14" x2="80" y2="134" stroke="var(--border)" stroke-width="1.5"/>
      <rect x="132" y="62" width="4" height="16" rx="1" fill="none" stroke="var(--text-muted)" stroke-width="1.5"/>
      <rect x="18" y="10" width="124" height="10" rx="5" fill="var(--text-muted)" opacity=".4"/>
      <rect class="roller-cloth" x="22" y="18" width="116" height="${r-18}" rx="1" fill="var(--text-muted)" opacity=".4"/>
      <rect class="roller-bar" x="22" y="${r-4}" width="116" height="5" rx="2" fill="var(--text-muted)" opacity=".6"/>
      <line x1="80" y1="${r+4}" x2="80" y2="134" stroke="var(--text-muted)" stroke-width="1" opacity=".4"/>
      <circle class="roller-handle" cx="80" cy="${r+4}" r="6" fill="var(--accent)" opacity=".8"/>
    </svg>`;return`
    <div class="roller-visual">
      <div class="roller-buttons-col">
        <span class="btn-roller" data-action="roller_cmd" data-id="${e.id}" data-value="open" title="Auf"><svg style="${s}" viewBox="0 0 24 24"><path d="M12 19V5M5 12l7-7 7 7"/></svg></span>
        <span class="btn-roller" data-action="roller_cmd" data-id="${e.id}" data-value="stop" title="Stop"><svg style="${s}" viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="1"/></svg></span>
        <span class="btn-roller" data-action="roller_cmd" data-id="${e.id}" data-value="close" title="Zu"><svg style="${s}" viewBox="0 0 24 24"><path d="M12 5v14M5 12l7 7 7-7"/></svg></span>
      </div>
      <div class="roller-window-wrap">
        ${o}
        <div class="roller-pos-badge">${t}%</div>
      </div>
    </div>
    `}var f=e=>`<svg style="width:16px;height:16px;vertical-align:-2px;stroke:currentColor;stroke-width:2;fill:none;display:inline" viewBox="0 0 24 24">${e}</svg>`,E={switch:f('<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>'),dimmer:f('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/>'),roller:f('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18"/>'),thermostat:f('<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/>'),sensor:f('<path d="M14 4v10.54a4 4 0 1 1-4 0V4a2 2 0 0 1 4 0Z"/><path d="M10 13V4"/>'),purifier:f('<path d="M8 2h8l2 4H6l2-4Z"/><rect x="6" y="6" width="12" height="14" rx="2"/><circle cx="12" cy="13" r="3"/><path d="M12 10v-1M9.5 11.5l-.7-.7M14.5 11.5l.7-.7"/>')};function F(e){document.querySelectorAll(".roller-window-wrap").forEach(t=>{let r=t.querySelector("svg"),s=t.closest(".device-card");if(!r||!s)return;let o=s.dataset.id,a=r.querySelector(".roller-cloth"),n=r.querySelector(".roller-bar"),i=r.querySelector(".roller-handle"),l=t.querySelector(".roller-pos-badge");if(!a||!i)return;let d=!1,h=18,v=120;function p(c){let u=Math.max(h,Math.min(v,c));return Math.round(100-(u-h)/(v-h)*100)}function L(c){return h+(100-c)/100*(v-h)}function g(c){let u=c-h;a.setAttribute("height",u),n&&n.setAttribute("y",c-4),i.setAttribute("cy",c+4);let m=p(c);l&&(l.textContent=`${m}%`)}function A(c){let u=r.createSVGPoint(),m=c.touches?c.touches[0]:c;return u.x=m.clientX,u.y=m.clientY,u.matrixTransform(r.getScreenCTM().inverse()).y}i.style.cursor="ns-resize",a.style.cursor="ns-resize";function x(c){c.preventDefault(),d=!0,t.classList.add("dragging")}function C(c){if(!d)return;c.preventDefault();let u=A(c);g(u)}function M(c){if(!d)return;d=!1,t.classList.remove("dragging");let u=A(c.changedTouches?c.changedTouches[0]:c),m=p(u);e(o,"position",m)}i.addEventListener("mousedown",x),a.addEventListener("mousedown",x),document.addEventListener("mousemove",C),document.addEventListener("mouseup",M),i.addEventListener("touchstart",x,{passive:!1}),a.addEventListener("touchstart",x,{passive:!1}),document.addEventListener("touchmove",C,{passive:!1}),document.addEventListener("touchend",M)})}function P(e){let t=e.state==="ON",r=t?"switch-on":"";if(e.protocol==="hc_bosch"){let s=e.start_status||{},o=["powering_on","waiting_for_bosch","waiting_for_ready","start_queued","start_requested"].includes(s.status),a=s.status&&s.status!=="idle"?s.message:"";return`
        <div class="switch-card bosch-control">
          <span class="switch-label">Sonoff Strom: ${t?"Ein":"Aus"}</span>
          <button class="bosch-start-btn" data-action="start" data-id="${e.id}" ${o?"disabled":""}>
            ${o?"Start l\xE4uft \u2026":"Auto 45\u201365\xB0 starten"}
          </button>
          <span class="bosch-start-status" aria-live="polite">${X(a)}</span>
        </div>`}return`
    <div class="switch-card ${r}">
      <div class="switch-btn" data-action="power" data-id="${e.id}" data-state="${e.state||"OFF"}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <path d="M12 2v6"/>
          <circle cx="12" cy="14" r="8"/>
        </svg>
      </div>
      <span class="switch-label">${t?"Ein":"Aus"}</span>
    </div>`}function j(e){document.querySelectorAll(".bosch-start-btn").forEach(t=>{t.addEventListener("click",async()=>{t.disabled=!0,t.textContent="Start wird angefordert \u2026";let s=t.closest(".device-card")?.querySelector(".bosch-start-status");try{let a=(await e(t.dataset.id,"start","Auto2"))?.start_status||{};a.status==="failed"?(t.disabled=!1,t.textContent="Auto 45\u201365\xB0 starten"):t.textContent="Start l\xE4uft \u2026",s&&(s.textContent=a.message||"Sonoff wird eingeschaltet")}catch{t.disabled=!1,t.textContent="Auto 45\u201365\xB0 starten",s&&(s.textContent="Start konnte nicht angefordert werden")}})}),document.querySelectorAll(".switch-btn").forEach(t=>{t.addEventListener("click",()=>{let s=t.dataset.state==="ON"?"OFF":"ON";t.dataset.state=s;let o=t.closest(".device-card"),a=o?.querySelector(".switch-card"),n=o?.querySelector(".switch-label");s==="ON"?(a?.classList.add("switch-on"),n&&(n.textContent="Ein")):(a?.classList.remove("switch-on"),n&&(n.textContent="Aus")),e(t.dataset.id,"power",s)})})}function X(e){return String(e||"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t])}var J=[{value:"Auto",label:"Auto"},{value:"Silent",label:"Leise"},{value:"Favorite",label:"Turbo"}];function I(e){let t=e.state==="ON",r=e.mode||"unknown",s=e.aqi,o=e.state!=null,a="\u2013",n="aqi-unknown";s!=null&&(s<=12?(a="Sehr gut",n="aqi-good"):s<=35?(a="Gut",n="aqi-moderate"):s<=55?(a="M\xE4\xDFig",n="aqi-unhealthy-sensitive"):s<=150?(a="Schlecht",n="aqi-unhealthy"):(a="Sehr schlecht",n="aqi-hazardous"));let i=o?"":"offline",l=o?"Online":"Offline",d=r.includes(".")?r.split(".").pop():r,h=J.map(p=>`<button class="purifier-mode-btn ${p.value===d?"active":""}" data-mode="${p.value}" data-id="${e.id}">${p.label}</button>`).join("");return`
    <div class="purifier-card ${t?"purifier-on":""}">
      <div class="purifier-header">
        <span class="purifier-state">
          <span class="dot ${t?"heating":"idle"}"></span>
          ${t?"Aktiv":"Aus"}
        </span>
        <span class="thermo-badge ${i}">${l}</span>
      </div>
      <div class="purifier-aqi ${n}">
        <span class="purifier-aqi-value">${s??"\u2013"}</span>
        <span class="purifier-aqi-unit">\xB5g/m\xB3</span>
        <span class="purifier-aqi-label">${a}</span>
      </div>
      <div class="purifier-power">
        <div class="switch-btn purifier-power-btn" data-action="power" data-id="${e.id}" data-state="${e.state||"OFF"}">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
            <path d="M12 2v6"/>
            <circle cx="12" cy="14" r="8"/>
          </svg>
        </div>
      </div>
      <div class="purifier-modes">${h}</div>
    </div>`}function z(e){document.querySelectorAll(".purifier-power-btn").forEach(t=>{t.addEventListener("click",()=>{let s=t.dataset.state==="ON"?"OFF":"ON";t.dataset.state=s;let o=t.closest(".purifier-card");s==="ON"?o?.classList.add("purifier-on"):o?.classList.remove("purifier-on"),e(t.dataset.id,"power",s)})}),document.querySelectorAll(".purifier-mode-btn").forEach(t=>{t.addEventListener("click",()=>{t.closest(".purifier-modes").querySelectorAll(".purifier-mode-btn").forEach(s=>s.classList.remove("active")),t.classList.add("active"),e(t.dataset.id,"purifier_mode",t.dataset.mode)})})}var b=null;function V(e,t){b=t;let r=document.getElementById("deviceGrid");if(!r)return;let s={},o={roller:"Rolll\xE4den",sensor:"Temperatursensoren",thermostat:"Heizungsthermostate",dimmer:"Lichter",light:"Lichter",switch:"Schalter",purifier:"Luftreiniger"};for(let n of e){let i=o[n.type]||n.type;s[i]||(s[i]=[]),s[i].push(n)}let a="";for(let[n,i]of Object.entries(s))a+=`<div class="device-group">
      <h2 class="group-title">${n}</h2>
      <div class="device-grid-inner">${i.map(l=>U(l)).join("")}</div>
    </div>`;r.innerHTML=a,tt(),F(t),O(t),_(t),j(t),z(t)}function U(e){let t=E[e.type]||E.switch,r=Q(e),s=e.protocol==="hc_bosch"?`<div class="device-status"><span class="online-dot ${e.bosch_online===!0?"online":e.bosch_online===!1?"offline":"unknown"}"></span>${e.bosch_online===!0?"Bosch WLAN verbunden":e.bosch_online===!1?"Bosch WLAN getrennt":"Bosch WLAN Status unbekannt"}<br>${e.status||""}</div>`:`<div class="device-status">${e.status||""}</div>`;return`
    <div class="device-card" data-id="${e.id}" data-type="${e.type}">
      <div class="device-card-header">
        <div>
          <div class="device-name">${t} ${e.name}</div>
          <div class="device-type">${e.id}</div>
        </div>
        
      </div>
      ${r}
      ${s}
    </div>`}function Q(e){switch(e.type){case"dimmer":case"light":return $(e);case"roller":return D(e);case"thermostat":return w(e);case"sensor":return S(e);case"switch":return P(e);case"purifier":return I(e);default:return""}}function tt(){document.querySelectorAll('[data-action="power"]').forEach(e=>{e.addEventListener("change",()=>{b(e.dataset.id,"power",e.checked?"ON":"OFF")})}),document.querySelectorAll('[data-action="roller_cmd"]').forEach(e=>{e.addEventListener("click",()=>{e.classList.add("active"),setTimeout(()=>e.classList.remove("active"),1500),b(e.dataset.id,"roller_cmd",e.dataset.value)})}),document.querySelectorAll('input[type="range"]').forEach(e=>{let t;e.addEventListener("input",()=>{let r=e.closest(".slider-control")?.querySelector(".slider-label span:last-child"),s=e.closest(".device-card")?.querySelector(".roller-pos-badge"),o=e.dataset.action==="temperature"?"\xB0C":"%";r&&(r.textContent=`${e.value}${o}`),s&&(s.textContent=`${e.value}%`)}),e.addEventListener("change",()=>{clearTimeout(t),t=setTimeout(()=>{b(e.dataset.id,e.dataset.action,Number(e.value))},300)})})}var R="alexa-theme";function Y(){let e=localStorage.getItem(R)||"dark";document.documentElement.setAttribute("data-theme",e);let t=document.getElementById("themeToggle");t&&t.addEventListener("click",()=>{let r=document.documentElement.getAttribute("data-theme")==="dark"?"light":"dark";document.documentElement.setAttribute("data-theme",r),localStorage.setItem(R,r)})}var et=1e4,y=[];async function k(e=!1){let t=new AbortController,r=e?setTimeout(()=>t.abort(),2e4):null;try{y=await q({signal:t.signal}),V(y,st),G(`${y.length} Ger\xE4te \xB7 ${new Date().toLocaleTimeString("de-DE")}`)}catch(s){G("Verbindung fehlgeschlagen"),console.error("Ladefehler:",s)}finally{if(r&&clearTimeout(r),e){let s=document.getElementById("appLoader");s?.classList.add("is-hidden"),setTimeout(()=>s?.remove(),300)}}}async function st(e,t,r){try{let s=await T(e,t,r),o=y.find(a=>a.id===e);return o&&(t==="power"&&(o.state=r),t==="brightness"&&(o.brightness=r),t==="position"&&(o.position=r),t==="temperature"&&(o.temperature=r),t==="system_mode"&&(o.system_mode=r),t==="start"&&(o.start_status=s.start_status)),setTimeout(()=>k(),700),s}catch(s){throw console.error("Steuerfehler:",s),s}}function G(e){let t=document.getElementById("headerStatus");t&&(t.textContent=e)}document.addEventListener("DOMContentLoaded",()=>{Y(),k(!0),setInterval(()=>k(),et)});})();
//# sourceMappingURL=app.bundle.js.map
