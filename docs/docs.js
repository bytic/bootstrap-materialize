import { Popover, Toast, Tooltip } from '../dist/js/materialize.js'

const root = document.documentElement

document.querySelectorAll('[data-bs-toggle="tooltip"]').forEach(element => new Tooltip(element))
document.querySelectorAll('[data-bs-toggle="popover"]').forEach(element => new Popover(element))
document.querySelector('#toast-button')?.addEventListener('click', () => Toast.getOrCreateInstance('#demo-toast').show())

// One custom property recolors every primary component
document.querySelector('#brand')?.addEventListener('input', event => {
  root.style.setProperty('--bs-primary-base', event.target.value)
})

document.querySelector('#mode')?.addEventListener('click', () => {
  const isDark = root.dataset.bsTheme ? root.dataset.bsTheme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  root.dataset.bsTheme = isDark ? 'light' : 'dark'
})
