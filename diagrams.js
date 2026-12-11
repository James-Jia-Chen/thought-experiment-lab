// Schematic drawings for each case, in the style of a blueprint.
// Groups with class "st" only show in certain states:
//   st-none     before the visitor answers
//   st-<option> after the visitor picks that option

const NS = 'vector-effect="non-scaling-stroke"'

function person(x, y, scale = 1, extra = '') {
  return `<g class="person ${extra}" transform="translate(${x} ${y}) scale(${scale})">
    <circle cx="0" cy="-31" r="6" ${NS}/>
    <path d="M0 -25 V-9 M0 -9 L-6 4 M0 -9 L6 4 M-8 -19 H8" ${NS}/>
  </g>`
}

function lyingPerson(x, y, scale = 1) {
  return `<g class="person" transform="translate(${x} ${y}) rotate(-90) scale(${scale})">
    <circle cx="0" cy="-31" r="6" ${NS}/>
    <path d="M0 -25 V-9 M0 -9 L-6 4 M0 -9 L6 4 M-8 -19 H8" ${NS}/>
  </g>`
}

function label(x, y, text, anchor = 'middle', extra = '') {
  return `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${extra}">${text}</text>`
}

function ties(x1, x2, y, step = 18) {
  let d = ''
  for (let x = x1; x <= x2; x += step) d += `M${x} ${y - 9} V${y + 9} `
  return `<path class="faint" d="${d}"/>`
}

function svg(body, title) {
  return `<svg viewBox="0 0 480 300" role="img" aria-label="${title}">${body}</svg>`
}

const DIAGRAMS = {
  trolley: svg(`
    ${ties(30, 200, 200)}
    <path d="M20 195 H470 M20 205 H470"/>
    <path d="M200 195 C 260 195 300 112 470 106 M212 205 C 272 205 310 124 470 116"/>
    <path class="st st-none st-stay hl" d="M205 200 H470"/>
    <path class="st st-switch hl" d="M206 200 C 266 200 305 118 470 111"/>
    <rect x="40" y="168" width="64" height="26" rx="4"/>
    <circle cx="54" cy="198" r="4"/><circle cx="90" cy="198" r="4"/>
    <path d="M18 176 H32 M10 186 H30" class="faint"/>
    ${person(372, 196, 0.8)}${person(394, 196, 0.8)}${person(416, 196, 0.8)}${person(438, 196, 0.8)}${person(460, 196, 0.8)}
    ${person(440, 109, 0.8)}
    <circle cx="200" cy="248" r="5"/>
    <path class="st st-none st-stay" d="M200 248 L184 226"/>
    <path class="st st-switch" d="M200 248 L216 226"/>
    ${person(160, 262, 0.9)}
    ${label(415, 236, 'five people')}
    ${label(440, 66, 'one person')}
    ${label(160, 288, 'you')}
    ${label(232, 274, 'lever', 'start')}
  `, 'A trolley heading toward five people, with a lever that sends it to a side track with one person'),

  footbridge: svg(`
    ${ties(20, 470, 236)}
    <path d="M10 231 H470 M10 241 H470"/>
    <path d="M110 132 H370 M110 112 H370 M120 112 V132 M150 112 V132 M180 112 V132 M210 112 V132 M240 112 V132 M270 112 V132 M300 112 V132 M330 112 V132 M360 112 V132"/>
    <path d="M118 132 V262 M362 132 V262" class="faint"/>
    <rect x="30" y="204" width="64" height="26" rx="4"/>
    <circle cx="44" cy="234" r="4"/><circle cx="80" cy="234" r="4"/>
    ${person(395, 232, 0.8)}${person(415, 232, 0.8)}${person(435, 232, 0.8)}${person(455, 232, 0.8)}${person(475, 232, 0.8)}
    ${person(200, 128, 0.9)}
    ${label(200, 70, 'you')}
    <g class="st st-none st-dont">${person(250, 127, 1.35)}${label(256, 70, 'stranger')}</g>
    <g class="st st-push">
      <path class="hl" d="M250 120 Q 300 150 262 200"/>
      ${person(260, 233, 1.35)}
    </g>
    ${label(435, 280, 'five people')}
  `, 'A footbridge over a trolley track, with you and a large stranger on the bridge'),

  machine: svg(`
    <rect x="50" y="120" width="250" height="90" rx="45"/>
    <path d="M85 210 V245 M265 210 V245 M60 245 H290"/>
    <g class="st st-in">
      <rect class="tint" x="58" y="128" width="234" height="74" rx="37"/>
      ${lyingPerson(118, 165, 1.4)}
    </g>
    <g class="st st-none st-out">${person(380, 262, 1.2)}${label(380, 288, 'you')}</g>
    <rect x="330" y="50" width="120" height="84" rx="6"/>
    <rect x="342" y="62" width="96" height="52" rx="3" class="faint"/>
    <path class="st st-none st-out" d="M350 88 H430"/>
    <path class="st st-in hl" d="M350 88 q10 -22 20 0 t20 0 t20 0 t20 0"/>
    <circle cx="350" cy="124" r="3"/><circle cx="362" cy="124" r="3"/>
    <path d="M298 150 C 318 150 318 110 330 110 M298 170 C 326 170 326 124 330 124"/>
    ${label(390, 32, 'the machine')}
    ${label(175, 100, 'the tank')}
  `, 'A tank connected to a machine that can supply any experience'),

  mary: svg(`
    ${(() => {
      let squares = ''
      for (let row = 0; row < 3; row++) {
        for (let col = 0; col < 13; col++) {
          if ((row + col) % 2 === 0) squares += `<rect class="tint" x="${40 + col * 20}" y="${200 + row * 20}" width="20" height="20"/>`
        }
      }
      return squares
    })()}
    <path d="M300 150 V50 H40 V260 H300"/>
    <path class="st st-none" d="M300 150 V260"/>
    <rect x="70" y="90" width="76" height="52" rx="3"/>
    <path d="M108 142 V160 M90 160 H126"/>
    <path class="faint" d="M80 104 H134 M80 114 H124 M80 124 H130"/>
    <g class="st st-none">${person(196, 196, 1.1)}</g>
    <g class="st st-yes st-no">${person(366, 256, 1.1)}</g>
    <circle class="st st-yes st-no apple-fill" cx="420" cy="180" r="22"/>
    <circle cx="420" cy="180" r="22"/>
    <path d="M420 158 q2 -10 9 -14 M422 152 q12 -6 18 2 q-10 6 -18 -2"/>
    ${label(196, 34, 'Mary’s room')}
    ${label(420, 226, 'a red apple')}
  `, 'Mary in a black-and-white room, with a red apple outside the door'),

  teleporter: svg(`
    <ellipse cx="120" cy="240" rx="62" ry="14"/>
    <ellipse cx="360" cy="240" rx="62" ry="14"/>
    <ellipse cx="120" cy="110" rx="48" ry="9" class="faint"/>
    <ellipse cx="360" cy="110" rx="48" ry="9" class="faint"/>
    <path class="faint" d="M72 110 L60 240 M168 110 L180 240 M312 110 L300 240 M408 110 L420 240"/>
    <path class="dash" d="M150 94 Q 240 20 330 94"/>
    ${label(240, 44, 'your information')}
    <g class="st st-none">${person(120, 236, 1.25)}</g>
    <g class="st st-survive st-die ghost">${person(120, 236, 1.25)}</g>
    <g class="st st-survive st-die">${person(360, 236, 1.25)}</g>
    <g class="st st-survive">${label(360, 150, 'you')}</g>
    <g class="st st-die">${label(360, 150, 'a copy')}</g>
    ${label(120, 280, 'Earth')}
    ${label(360, 280, 'Mars')}
  `, 'Two teleporter pads, one on Earth and one on Mars'),

  veil: svg(`
    <path d="M30 40 H170"/>
    <path d="M45 40 C 55 100 35 160 48 262 M75 40 C 85 100 65 160 78 262 M105 40 C 115 100 95 160 108 262 M135 40 C 145 100 125 160 138 262 M160 40 C 168 100 152 160 162 262" class="faint"/>
    <g class="ghost">${person(96, 248, 1.1)}</g>
    ${label(100, 288, 'you, not knowing who you’ll be')}
    <path d="M210 262 H460"/>
    ${(() => {
      const sets = {
        'st-none': [60, 60, 60, 60, 60],
        'st-worst': [110, 120, 130, 140, 160],
        'st-average': [30, 80, 150, 200, 230],
        'st-earn': [12, 45, 115, 195, 250]
      }
      return Object.entries(sets).map(([cls, heights]) => {
        const bars = heights.map((h, i) =>
          `<rect class="${cls === 'st-none' ? 'dash' : ''}" x="${222 + i * 46}" y="${262 - h}" width="30" height="${h}"/>`
        ).join('')
        return `<g class="st ${cls}">${bars}</g>`
      }).join('')
    })()}
    ${label(335, 288, 'the lives you could end up with')}
  `, 'A person behind a curtain, choosing among possible lives of different quality'),

  room: svg(`
    <path d="M130 60 H360 V160 M360 186 V240 H130 V176 M130 150 V60"/>
    <rect x="28" y="148" width="82" height="28" rx="3"/>
    ${label(69, 168, '你好吗？', 'middle', 'glyph')}
    <g class="st st-yes st-no">
      <rect x="382" y="160" width="82" height="28" rx="3"/>
      ${label(423, 180, '我很好。', 'middle', 'glyph')}
    </g>
    ${person(210, 232, 1.15)}
    <rect x="252" y="188" width="56" height="40" rx="2"/>
    <path d="M280 188 V228 M258 198 H274 M258 206 H274 M286 198 H302 M286 206 H302" class="faint"/>
    <rect class="st st-yes hl" x="118" y="48" width="254" height="200" rx="14"/>
    <rect class="st st-no hl" x="246" y="182" width="68" height="52" rx="4"/>
    ${label(210, 274, 'Searle')}
    ${label(280, 274, 'rulebook')}
    ${label(69, 136, 'question in')}
    <g class="st st-yes st-no">${label(423, 148, 'answer out')}</g>
    <g class="st st-yes">${label(245, 34, 'the whole system')}</g>
  `, 'A closed room with Searle and a rulebook, passing Chinese messages in and out'),

  vat: svg(`
    <rect x="80" y="96" width="160" height="14" rx="3"/>
    <path d="M90 110 V250 Q90 266 106 266 H214 Q230 266 230 250 V110"/>
    <path class="faint" d="M92 140 H228"/>
    <circle class="faint" cx="110" cy="170" r="3"/><circle class="faint" cx="210" cy="160" r="4"/><circle class="faint" cx="204" cy="236" r="3"/>
    <path d="M120 200 C 115 170 150 160 160 172 C 170 160 205 168 200 195 C 212 210 190 232 170 225 C 160 238 128 235 130 218 C 115 215 115 205 120 200 Z"/>
    <path class="faint" d="M140 190 q10 -8 20 0 M165 205 q10 8 20 0 M145 215 q8 -6 16 0"/>
    <path d="M160 96 V172 M160 96 C 160 50 300 50 318 92"/>
    <path class="st st-no hl" d="M160 96 C 160 50 300 50 318 92"/>
    <rect x="300" y="92" width="150" height="104" rx="6"/>
    <path d="M360 196 V222 M330 222 H420"/>
    <path d="M352 168 V134 M362 168 V124 M372 168 V122 M382 168 V128 M390 172 L404 152 M350 166 Q350 184 372 184 Q394 184 392 166" class="faint"/>
    ${label(375, 248, 'the computer')}
    ${label(160, 288, 'your brain')}
    <g class="st st-yes">${label(352, 274, '“Here is one hand.” (G. E. Moore)')}</g>
    <g class="st st-no">${label(352, 274, 'it could all be coming from here')}</g>
  `, 'A brain in a vat wired to a computer')
}

function setDiagramState(el, stateId) {
  el.dataset.state = stateId || ''
  el.querySelectorAll('.st').forEach(group => {
    const show = stateId ? group.classList.contains('st-' + stateId) : group.classList.contains('st-none')
    group.classList.toggle('on', show)
  })
}
