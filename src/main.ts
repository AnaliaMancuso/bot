import './style.css'

const VALID_PIN = '2241'
const NOTIFICATION_EMAIL = 'aa548py2@gmail.com'
const CC_EMAIL = 'analiamancuso+bot@icloud.com'
const FORM_SUBMIT_URL = `https://formsubmit.co/ajax/${NOTIFICATION_EMAIL}`

type Mode = 'Apagar' | 'Temperatura' | 'Ventilación'

const app = document.querySelector<HTMLDivElement>('#app')!

const state: {
  mode?: Mode
  temperature: number
} = { temperature: 22 }

app.innerHTML = `
  <main class="shell">
    <header class="topbar">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">❋</span>
        <div><strong>Clima Bot</strong><small>Configuración de aire</small></div>
      </div>
      <span class="status"><i></i> En línea</span>
    </header>

    <section class="chat" aria-live="polite">
      <div class="day">Hoy</div>
      <div id="messages" class="messages"></div>
    </section>

    <div id="composer" class="composer"></div>
  </main>
`

const messages = document.querySelector<HTMLDivElement>('#messages')!
const composer = document.querySelector<HTMLDivElement>('#composer')!

function escapeHtml(value: string) {
  return value.replace(/[&<>'"]/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#039;', '"': '&quot;',
  }[character]!))
}

function botMessage(html: string) {
  messages.insertAdjacentHTML('beforeend', `<article class="message bot"><div class="avatar">❋</div><div class="bubble">${html}</div></article>`)
  messages.scrollIntoView({ behavior: 'smooth', block: 'end' })
}

function userMessage(text: string) {
  messages.insertAdjacentHTML('beforeend', `<article class="message user"><div class="bubble">${escapeHtml(text)}</div></article>`)
}

function optionButtons(items: { label: string; icon: string; value: string }[], onSelect: (value: string) => void) {
  composer.innerHTML = `<div class="options">${items.map((item) => `
    <button class="option" type="button" data-value="${item.value}"><span>${item.icon}</span>${item.label}</button>
  `).join('')}</div>`
  composer.querySelectorAll<HTMLButtonElement>('button').forEach((button) => {
    button.addEventListener('click', () => onSelect(button.dataset.value!))
  })
}

function loginStep() {
  composer.innerHTML = `
    <form id="login-form" class="login-form pin-only">
      <label>PIN de acceso
        <input id="pin" name="pin" inputmode="numeric" autocomplete="off" maxlength="4" pattern="[0-9]{4}" placeholder="••••" required>
      </label>
      <p id="login-error" class="error" role="alert"></p>
      <button class="primary" type="submit">Ingresar <span>→</span></button>
    </form>
  `

  document.querySelector<HTMLInputElement>('#pin')!.focus()
}

botMessage('¡Hola! 👋 Soy tu asistente de clima. Primero, ¿cómo querés configurar el aire?')

loginStep()

const loginForm = document.querySelector<HTMLFormElement>('#login-form')!
loginForm.addEventListener('submit', (event) => {
  event.preventDefault()
  const pin = document.querySelector<HTMLInputElement>('#pin')!.value.trim()
  const error = document.querySelector<HTMLParagraphElement>('#login-error')!

  if (pin !== VALID_PIN) {
    error.textContent = 'El PIN no es válido. Revisalo e intentá nuevamente.'
    return
  }

  userMessage('PIN validado')
  botMessage('Perfecto. Elegí el modo que necesitás.')
  modeStep()
})

function modeStep() {
  optionButtons([
    { label: 'Apagar', icon: '⏻', value: 'Apagar' },
    { label: 'Temperatura', icon: '◡', value: 'Temperatura' },
    { label: 'Ventilación', icon: '≋', value: 'Ventilación' },
  ], (value) => {
    state.mode = value as Mode
    userMessage(value)
    if (state.mode === 'Apagar' || state.mode === 'Ventilación') {
      botMessage('Revisemos tu configuración antes de confirmar.')
      confirmationStep()
      return
    }
    botMessage('¿Qué temperatura preferís?')
    temperatureStep()
  })
}

function temperatureStep() {
  composer.innerHTML = `
    <div class="temperature">
      <button id="minus" class="stepper" type="button" aria-label="Disminuir temperatura">−</button>
      <div><strong id="temperature">22</strong><span>°C</span></div>
      <button id="plus" class="stepper" type="button" aria-label="Aumentar temperatura">+</button>
    </div>
    <button id="confirm-temp" class="primary full" type="button">Continuar <span>→</span></button>
  `

  const temperature = document.querySelector<HTMLElement>('#temperature')!
  const minus = document.querySelector<HTMLButtonElement>('#minus')!
  const plus = document.querySelector<HTMLButtonElement>('#plus')!

  const update = () => { temperature.textContent = String(state.temperature); minus.disabled = state.temperature <= 22; plus.disabled = state.temperature >= 28 }
  minus.addEventListener('click', () => { state.temperature = Math.max(22, state.temperature - 1); update() })
  plus.addEventListener('click', () => { state.temperature = Math.min(28, state.temperature + 1); update() })
  document.querySelector<HTMLButtonElement>('#confirm-temp')!.addEventListener('click', () => {
    userMessage(`${state.temperature} °C`)
    botMessage('Revisemos tu configuración antes de confirmar.')
    confirmationStep()
  })
}

function confirmationStep() {
  composer.innerHTML = `
    <div class="summary" style="grid-template-columns: repeat(${state.mode === 'Temperatura' ? 2 : 1}, 1fr)">
      <div><span>Acción</span><strong>${state.mode}</strong></div>
      ${state.mode === 'Temperatura' ? `<div><span>Temperatura</span><strong>${state.temperature} °C</strong></div>` : ''}
    </div>
    <button id="confirm-config" class="whatsapp" type="button"><span aria-hidden="true">✓</span> Confirmar</button>
  `

  const confirmButton = document.querySelector<HTMLButtonElement>('#confirm-config')!
  confirmButton.addEventListener('click', async () => {
    confirmButton.disabled = true
    confirmButton.setAttribute('aria-busy', 'true')
    confirmButton.textContent = 'Confirmando…'

    const payload = {
      Modo: state.mode,
      ...(state.mode === 'Temperatura' ? { 'Temperatura': `${state.temperature} °C` } : {}),
      _subject: 'Nueva configuración de aire',
      _cc: CC_EMAIL,
      _captcha: 'false',
      _template: 'table',
      _honey: '',
    }

    try {
      const response = await fetch(FORM_SUBMIT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
      })

      if (!response.ok) throw new Error('El servicio no pudo enviar la configuración.')

      userMessage('Configuración confirmada')
      botMessage('¡Listo! Tu configuración fue enviada correctamente.')
      composer.innerHTML = '<button class="whatsapp" type="button" disabled>Configuración enviada ✓</button>'
    } catch (_error) {
      confirmButton.disabled = false
      confirmButton.removeAttribute('aria-busy')
      confirmButton.innerHTML = '<span aria-hidden="true">✓</span> Confirmar'
      botMessage('No pude enviar la configuración. Revisá tu conexión e intentá nuevamente.')
    }
  })
}
