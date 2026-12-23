'use client'

// Runs while the document is parsed, before the first paint. It decides whether
// this visit gets the opening, holds the page still beneath it, and releases it
// if the application never arrives.
const script = `(function () {
  var root = document.documentElement
  try {
    var entry = performance.getEntriesByType('navigation')[0]
    if (location.hash || (entry && entry.type === 'back_forward') || sessionStorage.getItem('yantra-opening')) return
    sessionStorage.setItem('yantra-opening', 'seen')
  } catch (error) { return }
  function hold(on) {
    document.querySelectorAll('.skip-link, .site-header, main, .site-footer').forEach(function (node) { node.inert = on })
  }
  function lock() { if (root.hasAttribute('data-opening')) hold(true) }
  root.setAttribute('data-opening', '')
  document.addEventListener('DOMContentLoaded', lock)
  window.yantraOpeningRelease = function () {
    clearTimeout(window.yantraOpeningWatchdog)
    document.removeEventListener('DOMContentLoaded', lock)
    root.removeAttribute('data-opening')
    hold(false)
  }
  window.yantraOpeningWatchdog = setTimeout(window.yantraOpeningRelease, 9000)
})()`

declare global {
  interface Window {
    yantraOpeningRelease?: () => void
    yantraOpeningWatchdog?: number
  }
}

// The type differs on the client so React does not warn about or rerun it.
export function OpeningScript() {
  return <script
    type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
    suppressHydrationWarning
    dangerouslySetInnerHTML={{ __html: script }}
  />
}
