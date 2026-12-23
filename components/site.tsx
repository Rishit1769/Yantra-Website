import type { ReactNode } from 'react'
import { MobileNavigation } from './mobile-navigation'
import { EditorialMotion } from './editorial-motion'
import { DisplayPreferences } from './display-preferences'
import { BrandSymbol, Wordmark } from './brand/brand'
import { repository } from './product-content'
import { OpeningOverlay } from './opening/opening'
import { OpeningScript } from './opening/script'

const links = [
  ['Product', '/product'],
  ['Developers', '/developers'],
  ['Documentation', '/documentation'],
]

function Navigation({ current }: { current?: string }) {
  return links.map(([label, href]) => (
    <a key={href} href={href} aria-current={current === href ? 'page' : undefined}>{label}</a>
  ))
}

export function Site({ current, children }: { current: string; children: ReactNode }) {
  return <>
    {current === '/' && <><OpeningScript /><OpeningOverlay /></>}
    <a className="skip-link" href="#main">Skip to content</a>
    <header className="site-header">
      <div className="wrap header-inner">
        <a href="/" className="wordmark" aria-label="यंत्र, YANTRA home"><Wordmark decorative /></a>
        <nav className="desktop-nav" aria-label="Primary"><Navigation current={current} /></nav>
        <a className="header-action" href="/documentation#install">Install <LineIcon name="diagonal" /></a>
        <MobileNavigation><Navigation current={current} /><a href="/documentation#install">Install from source <LineIcon name="diagonal" /></a></MobileNavigation>
      </div>
    </header>
    <main id="main">{children}</main>
    <EditorialMotion />
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-index">
          <div className="footer-identity"><BrandSymbol className="footer-symbol" decorative /><p>Model-agnostic agent harness</p></div>
          <nav aria-label="Footer"><Navigation current={current} /><a href={repository}>GitHub ↗</a><a href={`${repository}/releases`}>Releases</a><a href={`${repository}/blob/main/LICENSE`}>Product license</a></nav>
        </div>
        <a className="footer-mark" href="/" aria-label="यंत्र, YANTRA home"><Wordmark decorative /></a>
        <div className="footer-utilities"><DisplayPreferences /><a href="#main">Back to top <LineIcon name="up" /></a></div>
      </div>
    </footer>
  </>
}

export function Section({ id, children, tone = '' }: { id?: string; children: ReactNode; tone?: string }) {
  return <section id={id} className={`scene ${tone}`}><div className="wrap">{children}</div></section>
}

export function Title({ label, title, children }: { label: string; title: ReactNode; children?: ReactNode }) {
  return <div className="section-title"><p className="eyebrow">{label}</p><h2>{title}</h2>{children && <p>{children}</p>}</div>
}

const iconPaths = {
  down: 'M8 2.5v10m-4-4 4 4 4-4',
  up: 'M8 13.5v-10m-4 4 4-4 4 4',
  right: 'M2.5 8h10m-4-4 4 4-4 4',
  diagonal: 'M4 12 12 4M5 4h7v7',
  local: 'M2.5 3.5h11v8h-11zm3 11h5M8 11.5v3',
  hosted: 'M3 3.5h10v3H3zm0 6h10v3H3zm2-4.5h.5m-.5 6h.5',
} as const

export function LineIcon({ name }: { name: keyof typeof iconPaths }) {
  return <svg className="line-icon" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path d={iconPaths[name]} stroke="currentColor" strokeWidth="1.25" strokeLinecap="square" />
  </svg>
}

export function Action({ href, children, primary = false }: { href: string; children: ReactNode; primary?: boolean }) {
  const direction = href.startsWith('#') ? 'down' : href.startsWith('https://') ? 'diagonal' : 'right'
  return <a className={primary ? 'action primary' : 'action'} href={href}>
    <span>{children}</span><LineIcon name={direction} />
  </a>
}

export function InnerHero({ label, title, children, actions, tone = '' }: { label: string; title: string; children: ReactNode; actions?: ReactNode; tone?: string }) {
  return <Section tone={`inner-hero ${tone}`}>
    <p className="eyebrow section-mark">{label}</p>
    <div className="inner-heading">
      <h1 data-type-reveal><span>{title}</span></h1>
      <div><p className="hero-description">{children}</p>{actions && <div className="actions">{actions}</div>}</div>
    </div>
  </Section>
}
