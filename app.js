// Thought Experiment Lab
// A small single-page app: the URL hash decides which view is shown.
//   #              home and list of cases
//   #case/<id>     one thought experiment
//   #results       how your answers compare with the survey

const STORAGE_KEY = 'thought-lab-v1'
const app = document.getElementById('app')
const wikiCache = {}
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

let state = loadState()

/* ---------- saving progress ---------- */

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved && saved.answers) return { answers: saved.answers, notes: saved.notes || {} }
  } catch (err) {
    // Storage can be blocked (for example in some private windows). Start fresh.
  }
  return { answers: {}, notes: {} }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  } catch (err) {
    // Not being able to save shouldn't break the page.
  }
}

/* ---------- helpers ---------- */

function escapeHtml(text) {
  const map = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
  return String(text).replace(/[&<>"']/g, ch => map[ch])
}

function lowerFirst(text) {
  return text.charAt(0).toLowerCase() + text.slice(1)
}

function findCase(id) {
  return CASES.find(c => c.id === id)
}

function optionFor(c, optionId) {
  return c.options.find(o => o.id === optionId)
}

function answeredCases() {
  return CASES.filter(c => state.answers[c.id] && optionFor(c, state.answers[c.id]))
}

function firstUnanswered() {
  return CASES.find(c => !state.answers[c.id])
}

function listKeys(count) {
  const keys = Array.from({ length: count }, (_, i) => String(i + 1))
  if (count === 2) return keys.join(' or ')
  return keys.slice(0, -1).join(', ') + ', or ' + keys[keys.length - 1]
}

/* ---------- routing ---------- */

function getRoute() {
  const hash = location.hash.replace(/^#\/?/, '')
  if (hash.startsWith('case/') && findCase(hash.slice(5))) {
    return { view: 'case', id: hash.slice(5) }
  }
  if (hash === 'results') return { view: 'results' }
  return { view: 'home' }
}

function render(moveFocus = false) {
  const route = getRoute()
  if (route.view === 'case') renderCase(route.id)
  else if (route.view === 'results') renderResults()
  else renderHome()

  document.querySelectorAll('[data-nav]').forEach(link => {
    const current = link.dataset.nav === route.view || (link.dataset.nav === 'home' && route.view === 'case')
    if (current) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  })

  window.scrollTo(0, 0)
  if (moveFocus) {
    const heading = app.querySelector('h1')
    if (heading) heading.focus({ preventScroll: true })
  }
}

window.addEventListener('hashchange', () => render(true))

/* ---------- home ---------- */

function renderHome() {
  const count = answeredCases().length
  const next = firstUnanswered()

  let start
  if (count === 0) start = { href: '#case/trolley', label: 'Start with the trolley' }
  else if (next) start = { href: `#case/${next.id}`, label: `Continue with ${lowerFirst(next.title)}` }
  else start = { href: '#results', label: 'See your results' }

  const resultsLink = count > 0 && next
    ? '<a class="btn" href="#results">See your results so far</a>'
    : ''

  const list = CASES.map((c, i) => {
    const answer = optionFor(c, state.answers[c.id])
    const status = answer
      ? `<span class="status done">You: ${answer.label}</span>`
      : '<span class="status">Not answered yet</span>'
    return `
      <li>
        <a href="#case/${c.id}">
          <span class="num">${i + 1}</span>
          <span class="case-name">
            <span class="t">${c.title}</span>
            <span class="src">${c.source}</span>
          </span>
          ${status}
        </a>
      </li>`
  }).join('')

  app.innerHTML = `
    <section class="hero">
      <div class="hero-text">
        <h1 tabindex="-1">Thought Experiment Lab</h1>
        <p class="lede">Eight famous puzzles from philosophy. Make your call on each one, then see how your answers compare with 1,785 professional philosophers.</p>
        <div class="actions">
          <a class="btn primary" href="${start.href}">${start.label}</a>
          ${resultsLink}
        </div>
      </div>
      <figure class="plate hero-plate">
        <div class="diagram">${DIAGRAMS.trolley}</div>
        <figcaption>Plate 1. The trolley, after Philippa Foot</figcaption>
      </figure>
    </section>

    <section class="cases" aria-labelledby="cases-heading">
      <h2 id="cases-heading">The cases</h2>
      <ol class="case-list">${list}</ol>
    </section>

    <section class="how" aria-labelledby="how-heading">
      <h2 id="how-heading">How it works</h2>
      <p>Each case comes from a well-known paper or book. Once you answer, you’ll see how philosophers answered the same question in the 2020 PhilPapers Survey, which polled 1,785 philosophers, mostly faculty at leading departments. You can change your mind at any time, write down your reasoning, and pull up background on each case from Wikipedia.</p>
    </section>`

  const diagram = app.querySelector('.hero-plate .diagram')
  setDiagramState(diagram, '')
  if (!reduceMotion) drawOn(diagram)
}

// Animate the hero drawing as if it were being sketched.
function drawOn(diagram) {
  diagram.querySelectorAll('path, rect, circle, ellipse').forEach(shape => {
    if (!shape.classList.contains('hl')) shape.setAttribute('pathLength', '1')
  })
  diagram.classList.add('drawing')
}

/* ---------- a single case ---------- */

function railHtml(currentId) {
  const dots = CASES.map((c, i) => {
    const done = state.answers[c.id] ? 'done' : ''
    const current = c.id === currentId ? 'aria-current="step"' : ''
    return `<a href="#case/${c.id}" class="${done}" ${current} title="${c.title}"><span aria-hidden="true">${i + 1}</span><span class="visually-hidden">Case ${i + 1}: ${c.title}${done ? ' (answered)' : ''}</span></a>`
  }).join('')
  return `<nav class="rail" aria-label="Cases">${dots}<a href="#results" class="rail-results">Results</a></nav>`
}

function renderCase(id) {
  const c = findCase(id)
  const index = CASES.indexOf(c)
  const answer = state.answers[id]

  const choices = c.options.map((o, i) => `
    <button type="button" class="choice" data-choice="${o.id}" aria-pressed="${answer === o.id}">
      <span class="key" aria-hidden="true">${i + 1}</span>
      <span>${o.label}</span>
    </button>`).join('')

  app.innerHTML = `
    ${railHtml(id)}
    <article class="case">
      <figure class="plate case-plate">
        <div class="diagram">${DIAGRAMS[id]}</div>
        <figcaption>Plate ${index + 1}. ${c.title}, after ${c.source.split(',')[0]}</figcaption>
      </figure>
      <div class="case-body">
        <header class="case-head">
          <h1 tabindex="-1">${c.title}</h1>
          <p class="source">${c.source}</p>
        </header>
        <div class="story">${c.story.map(p => `<p>${p}</p>`).join('')}</div>
        <fieldset class="choices">
          <legend>${c.question}</legend>
          ${choices}
        </fieldset>
        <p class="hint">Tip: press ${listKeys(c.options.length)} to choose, and the arrow keys to move between cases.</p>
        <div class="reveal"></div>
      </div>
    </article>`

  setDiagramState(app.querySelector('.diagram'), answer)
  if (answer) fillReveal(c, false)
}

function surveyHtml(c, answer) {
  const s = c.survey
  const mineRow = s.rows.find(r => r.match && r.match === answer)

  const rows = s.rows.map(r => {
    const mine = r === mineRow
    return `
      <li class="${mine ? 'mine' : ''}">
        <span class="bar-label">${r.label}${mine ? ' <span class="you">your answer</span>' : ''}</span>
        <span class="bar"><span class="fill" style="--w: ${r.pct}%"></span></span>
        <span class="pct">${Math.round(r.pct)}%</span>
      </li>`
  }).join('')

  const agree = mineRow
    ? `<p class="agree">${Math.round(mineRow.pct)}% of philosophers are on your side here.</p>`
    : ''

  return `
    <section class="survey" aria-labelledby="survey-heading">
      <h2 id="survey-heading">What philosophers said</h2>
      ${agree}
      <p class="survey-q">${s.question}</p>
      ${s.related ? `<p class="related">${s.related}</p>` : ''}
      <ul class="bars">${rows}</ul>
      <p class="fine">Share of ${s.n.toLocaleString()} respondents who accept or lean toward each answer. The rest chose another answer or none.</p>
    </section>`
}

function fillReveal(c, animate) {
  const reveal = app.querySelector('.reveal')
  const index = CASES.indexOf(c)
  const prev = CASES[index - 1]
  const next = CASES[index + 1]
  const note = state.notes[c.id] || ''

  reveal.innerHTML = `
    ${surveyHtml(c, state.answers[c.id])}
    <p class="afterword">${c.afterword}</p>
    <label class="reason">
      <span>Why did you answer that way?</span>
      <textarea data-note="${c.id}" rows="3" placeholder="Optional. Your note is saved in this browser and appears on your results.">${escapeHtml(note)}</textarea>
    </label>
    <details class="background" data-wiki="${c.wiki}">
      <summary>Background from Wikipedia</summary>
      <div class="wiki-body"></div>
    </details>
    <nav class="case-nav" aria-label="Next and previous case">
      ${prev ? `<a class="btn" href="#case/${prev.id}">Previous case</a>` : '<span></span>'}
      ${next
        ? `<a class="btn primary" href="#case/${next.id}">Next: ${lowerFirst(next.title)}</a>`
        : '<a class="btn primary" href="#results">See your results</a>'}
    </nav>`

  reveal.querySelector('details').addEventListener('toggle', event => {
    if (event.target.open) loadWiki(event.target)
  })

  revealBars(reveal, animate)
  if (animate) reveal.classList.add('just-revealed')
}

function revealBars(container, animate) {
  const bars = container.querySelector('.bars')
  if (!animate || reduceMotion) {
    bars.classList.add('revealed')
    return
  }
  // Wait two frames so the browser paints the empty bars first, then they grow.
  requestAnimationFrame(() => requestAnimationFrame(() => bars.classList.add('revealed')))
}

function choose(caseId, optionId) {
  const c = findCase(caseId)
  const reveal = app.querySelector('.reveal')
  const alreadyRevealed = reveal.children.length > 0

  state.answers[caseId] = optionId
  saveState()

  app.querySelectorAll('.choice').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.choice === optionId))
  })
  setDiagramState(app.querySelector('.diagram'), optionId)
  app.querySelector('.rail').outerHTML = railHtml(caseId)

  if (alreadyRevealed) {
    reveal.querySelector('.survey').outerHTML = surveyHtml(c, optionId)
    revealBars(reveal, true)
  } else {
    fillReveal(c, true)
  }
}

/* ---------- Wikipedia API ---------- */

async function loadWiki(details) {
  const body = details.querySelector('.wiki-body')
  const title = details.dataset.wiki
  if (body.dataset.loaded) return

  if (wikiCache[title]) {
    body.innerHTML = wikiHtml(wikiCache[title], title)
    body.dataset.loaded = 'yes'
    return
  }

  body.innerHTML = '<p class="loading">Loading the summary from Wikipedia…</p>'
  try {
    const response = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(title))
    if (!response.ok) throw new Error('Wikipedia responded with ' + response.status)
    const data = await response.json()
    wikiCache[title] = data
    body.innerHTML = wikiHtml(data, title)
    body.dataset.loaded = 'yes'
  } catch (err) {
    body.innerHTML = '<p class="error">Couldn’t load the summary from Wikipedia. Check your connection, then close and reopen this section to try again.</p>'
  }
}

function wikiHtml(data, title) {
  const link = (data.content_urls && data.content_urls.desktop && data.content_urls.desktop.page) ||
    'https://en.wikipedia.org/wiki/' + title
  const image = data.thumbnail
    ? `<img src="${data.thumbnail.source}" alt="" loading="lazy">`
    : ''
  return `
    ${image}
    <p>${escapeHtml(data.extract || '')}</p>
    <p class="wiki-link"><a href="${link}" target="_blank" rel="noopener">Read the full article on Wikipedia</a></p>`
}

/* ---------- results ---------- */

function renderResults() {
  const answered = answeredCases()

  if (answered.length === 0) {
    app.innerHTML = `
      <section class="results empty">
        <h1 tabindex="-1">No answers yet</h1>
        <p class="lede">Work through a few cases and your results will show up here.</p>
        <div class="actions"><a class="btn primary" href="#case/trolley">Start with the trolley</a></div>
      </section>`
    return
  }

  const comparable = answered.map(c => {
    const row = c.survey.rows.find(r => r.match === state.answers[c.id])
    if (!row) return null
    const top = Math.max(...c.survey.rows.map(r => r.pct))
    return { c, row, top }
  }).filter(Boolean)

  const agreed = comparable.filter(x => x.row.pct === x.top).length
  const rarest = comparable.slice().sort((a, b) => a.row.pct - b.row.pct)[0]

  let headline = 'Your results so far'
  if (comparable.length > 0) {
    headline = `You went with the philosophers’ most common answer on ${agreed} of ${comparable.length} questions.`
  }

  let rarestLine = ''
  if (rarest && rarest.row.pct < 50) {
    const label = optionFor(rarest.c, state.answers[rarest.c.id]).label
    rarestLine = `Your least common answer was “${label}” in ${lowerFirst(rarest.c.title)}. Only ${Math.round(rarest.row.pct)}% of philosophers agree.`
  } else if (rarest) {
    rarestLine = `Even your least common answer had ${Math.round(rarest.row.pct)}% of philosophers on your side.`
  }

  const next = firstUnanswered()
  const progressLine = next
    ? `You’ve answered ${answered.length} of ${CASES.length} cases. <a href="#case/${next.id}">Continue with ${lowerFirst(next.title)}</a>.`
    : ''

  const items = CASES.map(c => {
    const answerId = state.answers[c.id]
    const answer = optionFor(c, answerId)
    const rows = c.survey.rows
    const other = Math.max(0, 100 - rows.reduce((sum, r) => sum + r.pct, 0))

    const segments = rows.map((r, i) => {
      const mine = answer && r.match === answerId
      return `<span class="seg seg-${i + 1} ${mine ? 'mine' : ''}" style="width: ${r.pct}%"></span>`
    }).join('') + `<span class="seg other" style="width: ${other}%"></span>`

    const legend = rows.map(r => {
      const mine = answer && r.match === answerId
      return `<span class="${mine ? 'mine' : ''}">${r.label} ${Math.round(r.pct)}%</span>`
    }).join('') + `<span>Other or no answer ${Math.round(other)}%</span>`

    const note = state.notes[c.id]

    return `
      <li class="${answer ? '' : 'unanswered'}">
        <div class="rl-head">
          <h2><a href="#case/${c.id}">${c.title}</a></h2>
          <p class="rl-answer">${answer ? `You: ${answer.label}` : 'Not answered yet'}</p>
        </div>
        <div class="stack" aria-hidden="true">${segments}</div>
        <p class="legend">${legend}</p>
        ${c.survey.related && !rows.some(r => r.match) ? '<p class="fine">Compared with the closest survey question, so your answer isn’t matched to one of these.</p>' : ''}
        ${note ? `<blockquote class="your-note">${escapeHtml(note)}</blockquote>` : ''}
      </li>`
  }).join('')

  app.innerHTML = `
    <section class="results">
      <h1 tabindex="-1">${headline}</h1>
      ${rarestLine ? `<p class="lede">${rarestLine}</p>` : ''}
      ${progressLine ? `<p class="progress">${progressLine}</p>` : ''}
      <ol class="result-list">${items}</ol>
      <p class="fine">Mary’s room and the veil of ignorance aren’t counted in the score, because the survey didn’t ask about them directly. The brain in a vat is compared with a broader question about the external world.</p>
      <div class="actions">
        <a class="btn" href="#case/trolley">Review the cases</a>
        <button type="button" class="btn" data-reset>Clear my answers</button>
      </div>
    </section>`
}

function handleReset(button) {
  if (button.dataset.armed) {
    state = { answers: {}, notes: {} }
    saveState()
    if (location.hash === '' || location.hash === '#') render(true)
    else location.hash = '#'
    return
  }
  button.dataset.armed = 'yes'
  button.textContent = 'Click again to clear all answers'
  setTimeout(() => {
    if (button.isConnected) {
      delete button.dataset.armed
      button.textContent = 'Clear my answers'
    }
  }, 4000)
}

/* ---------- events ---------- */

app.addEventListener('click', event => {
  const choice = event.target.closest('[data-choice]')
  if (choice) {
    choose(getRoute().id, choice.dataset.choice)
    return
  }
  const reset = event.target.closest('[data-reset]')
  if (reset) handleReset(reset)
})

app.addEventListener('input', event => {
  const field = event.target.closest('[data-note]')
  if (!field) return
  const text = field.value.trim()
  if (text) state.notes[field.dataset.note] = field.value
  else delete state.notes[field.dataset.note]
  saveState()
})

document.addEventListener('keydown', event => {
  const route = getRoute()
  if (route.view !== 'case') return
  if (event.metaKey || event.ctrlKey || event.altKey) return
  if (event.target.closest('textarea, input, select, summary')) return

  const c = findCase(route.id)
  const index = CASES.indexOf(c)
  const number = Number(event.key)

  if (number >= 1 && number <= c.options.length) {
    const option = c.options[number - 1]
    choose(c.id, option.id)
    app.querySelector(`[data-choice="${option.id}"]`).focus()
  } else if (event.key === 'ArrowRight') {
    location.hash = CASES[index + 1] ? `#case/${CASES[index + 1].id}` : '#results'
  } else if (event.key === 'ArrowLeft' && index > 0) {
    location.hash = `#case/${CASES[index - 1].id}`
  }
})

render()
