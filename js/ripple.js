/**
 * Material ripple: a wave from the point where a control was pressed.
 *
 * It listens once on the document, so elements added later work with no setup.
 * Add `data-ripple="false"` to an element, or to any parent, to turn it off there.
 */

const SELECTOR = [
  'button[class*="btn-"]',
  'a[class*="btn-"]',
  '.btn-check',
  '.nav-link',
  '.page-link',
  '.menu-item',
  '.list-group-item-action',
  'button.chip',
  'a.chip',
  '[data-ripple="true"]'
].join(',')

const EXCLUDED = '[data-ripple="false"], .btn-close, .btn-link, .stretched-link, :disabled, .disabled'

const Ripple = {
  _controller: null,

  /** Start listening. Runs once automatically when the package is imported. */
  start() {
    if (this._controller || typeof document === 'undefined') {
      return
    }

    this._controller = new AbortController()
    document.addEventListener('pointerdown', event => {
      const element = event.button === 0 && event.target instanceof Element && event.target.closest(SELECTOR)
      if (element && !element.closest(EXCLUDED)) {
        this.show(element, event.clientX, event.clientY)
      }
    }, { passive: true, signal: this._controller.signal })
  },

  /** Stop listening. */
  stop() {
    this._controller?.abort()
    this._controller = null
  },

  /** Play one wave on `element`. Without coordinates it starts in the center. */
  show(element, clientX, clientY) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const rect = element.getBoundingClientRect()
    const x = clientX === undefined ? rect.width / 2 : clientX - rect.left
    const y = clientY === undefined ? rect.height / 2 : clientY - rect.top
    const isRtl = getComputedStyle(element).direction === 'rtl'
    const radius = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y))

    const wave = document.createElement('span')
    wave.className = 'ripple'
    wave.setAttribute('aria-hidden', 'true')
    wave.style.setProperty('--bs-ripple-x', `${isRtl ? rect.width - x : x}px`)
    wave.style.setProperty('--bs-ripple-y', `${y}px`)
    wave.style.setProperty('--bs-ripple-size', `${radius * 2}px`)

    // The wave is placed inside the element, so the element has to be its containing block
    const inlinePosition = element.style.position
    const needsPosition = getComputedStyle(element).position === 'static'
    if (needsPosition) {
      element.style.position = 'relative'
    }

    const remove = () => {
      wave.remove()
      if (needsPosition && !element.querySelector(':scope > .ripple')) {
        element.style.position = inlinePosition
      }
    }

    wave.addEventListener('animationend', remove, { once: true })
    wave.addEventListener('animationcancel', remove, { once: true })
    element.append(wave)
  }
}

export default Ripple
