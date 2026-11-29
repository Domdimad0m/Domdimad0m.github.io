(() => {
  const host = document.querySelector('#avatar');
  const fallback = document.querySelector('#fallback');
  if (!host || !fallback) return;

  fallback.innerHTML = `
    <svg viewBox="0 0 320 420" aria-hidden="true">
      <defs>
        <linearGradient id="toy-skin" x2=".8" y2="1">
          <stop stop-color="#f8d7b6"/><stop offset="1" stop-color="#cf987a"/>
        </linearGradient>
        <linearGradient id="toy-hair" x2=".8" y2="1">
          <stop stop-color="#f19a55"/><stop offset=".48" stop-color="#c86635"/><stop offset="1" stop-color="#873b27"/>
        </linearGradient>
        <linearGradient id="toy-suit" x2="1" y2="1">
          <stop stop-color="#39485e"/><stop offset="1" stop-color="#1d2533"/>
        </linearGradient>
      </defs>
      <g id="figure-flat">
        <g id="body-flat">
          <path fill="#20232b" d="m125 315 31 2 3 62q-12 8-29 1l-9-46Zm40 2 31-2 4 19-9 47q-17 7-29-1Z"/>
          <path fill="#17191e" d="M127 370q16 4 32 0l1 13q-19 9-45 3-4-7 12-16Zm39 0q16 4 32 0l15 16q-2 7-12 7l-34-7Z"/>
          <path fill="#b9a996" d="M115 386q22 5 45 0v5q-23 6-45 1Zm51 0q23 5 45 0v5q-24 6-45 1Z"/>
          <path fill="url(#toy-skin)" d="M102 261q-12 21-4 38 8 8 21-3l11-40Zm116 0 12 35q13 11 21 3 8-17-4-38l-28-5Z"/>
          <path fill="url(#toy-suit)" stroke="#59677a" stroke-width="2" d="m124 211 36 8 36-8q18 5 22 29l13 51q-31 16-71 15-41 1-71-15l13-51q4-24 22-29Z"/>
          <path fill="#f3eee5" d="m143 211 17 20 17-20 12 8-13 25-16-12-16 12-13-25Z"/>
          <path fill="#30394a" stroke="#718096" stroke-width="1.5" d="m124 214 19-3 17 20-12 28-18-26Zm72 0-19-3-17 20 12 28 18-26Z"/>
          <path fill="none" stroke="#c68a63" stroke-width="2" d="m160 232-2 40m3-30 4 2"/>
          <circle cx="160" cy="279" r="3" fill="#d6a177"/><circle cx="160" cy="291" r="3" fill="#d6a177"/>
          <path fill="none" stroke="#728096" stroke-width="2" d="M91 286q13 7 28-1m82 0q15 8 28 1"/>
          <path fill="#dce1e8" d="M103 241q-8 22-9 40 10 5 20 0l11-38m92-2q8 22 9 40-10 5-20 0l-11-38Z"/>
        </g>
        <g id="head-flat">
          <path fill="url(#toy-hair)" stroke="#813e2a" stroke-width="2" d="M82 130Q67 70 101 40 126 16 163 24q54-2 73 43 17 34 1 77l13 109q-13 16-29 2l-8-92-104 1-9 93q-16 14-29-2Z"/>
          <path fill="url(#toy-skin)" stroke="#b37c66" stroke-width="1.5" d="M91 88q0-24 26-28h86q27 3 27 29v78q-3 39-35 47-31 10-69 0-32-9-35-47Z"/>
          <path fill="#d29a7e" d="M91 130q-15-8-17 8-1 16 16 18m140-26q15-8 17 8 1 16-16 18Z"/>
          <path fill="url(#toy-hair)" d="M81 119Q70 63 107 38 133 20 163 28q51-5 69 39 13 27 6 59l-15-10-12-35q-22 13-43-20-18 29-62 40l-2 45-14 40q-12 9-22-3l9-65Z"/>
          <path fill="none" stroke="#ffd091" stroke-width="4" stroke-linecap="round" opacity=".8" d="M110 48q26-25 55-17m-60 34q21-13 36-34m52 4q26 12 33 37M84 154q9 42-1 77m148-76q-2 43 12 81"/>
          <path fill="none" stroke="#a8492b" stroke-width="5" stroke-linecap="round" d="M111 111q14-9 29-2m39-1q14-8 28 2"/>
          <g fill="#fff3e5" stroke="#765448" stroke-width="2">
            <ellipse cx="126" cy="143" rx="22" ry="25"/><ellipse cx="194" cy="143" rx="22" ry="25"/>
          </g>
          <g id="pupils-flat">
            <ellipse cx="126" cy="145" rx="12" ry="15" fill="#241b19"/>
            <ellipse cx="194" cy="145" rx="12" ry="15" fill="#241b19"/>
            <circle cx="122" cy="139" r="4" fill="white"/><circle cx="190" cy="139" r="4" fill="white"/>
          </g>
          <path fill="none" stroke="#b87b65" stroke-width="2.5" stroke-linecap="round" d="M160 148q-7 14 1 16m-9 15q8 5 16 0"/>
          <ellipse cx="107" cy="171" rx="12" ry="5" fill="#d88776" opacity=".35"/>
          <ellipse cx="213" cy="171" rx="12" ry="5" fill="#d88776" opacity=".35"/>
        </g>
      </g>
    </svg>`;

  const figure = fallback.querySelector('#figure-flat');
  const pupils = fallback.querySelector('#pupils-flat');
  if (!figure || !pupils || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let x = 0, y = 0, gazeX = 0, gazeY = 0;
  addEventListener('pointermove', event => {
    const bounds = host.getBoundingClientRect();
    x = Math.max(-1, Math.min(1, (event.clientX - bounds.left - bounds.width / 2) / (innerWidth * 0.44)));
    y = Math.max(-1, Math.min(1, (event.clientY - bounds.top - bounds.height * 0.36) / (innerHeight * 0.46)));
  }, { passive: true });

  function animate(time) {
    gazeX += (x - gazeX) * 0.08;
    gazeY += (y - gazeY) * 0.08;
    figure.setAttribute('transform', `translate(0 ${Math.sin(time * 0.0014) * 2}) rotate(${Math.sin(time * 0.0008) * 1.1} 160 220)`);
    pupils.setAttribute('transform', `translate(${gazeX * 5} ${gazeY * 4})`);
    requestAnimationFrame(animate);
  }
  requestAnimationFrame(animate);
})();
