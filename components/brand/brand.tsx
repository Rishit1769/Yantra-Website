import { glyphHeight, glyphPath, glyphWidth } from '../opening/glyph'
import { wordmarkHeight, wordmarkPath, wordmarkWidth } from './wordmark-path'

// The visual brand is यंत्र, with य alone as its symbol. YANTRA stays the
// technical identifier in commands, code and URLs.
type Props = { className?: string; decorative?: boolean }

const accessible = (decorative: boolean) => decorative
  ? { 'aria-hidden': true } as const
  : { role: 'img', 'aria-label': 'यंत्र (YANTRA)' } as const

/** The outlines take the text colour, so they suit light and dark grounds. */
export function Wordmark({ className, decorative = false }: Props) {
  return <svg className={className} viewBox={`0 0 ${wordmarkWidth} ${wordmarkHeight}`} fill="currentColor" {...accessible(decorative)}>
    <path d={wordmarkPath} />
  </svg>
}

export function BrandSymbol({ className, decorative = false }: Props) {
  return <svg className={className} viewBox={`0 0 ${glyphWidth} ${glyphHeight}`} fill="currentColor" {...accessible(decorative)}>
    <path d={glyphPath} />
  </svg>
}

/** The name inside running text and headings. */
export function BrandName() {
  return <span className="brand-name" lang="hi">यंत्र</span>
}
