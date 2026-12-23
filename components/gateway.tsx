import type { CSSProperties } from 'react'
import { PrismVisual } from './prism-visual'
import { prismLane } from './scenes/prism-layout'
import { adapterNames } from './product-content'

export function Gateway({ caption = 'Illustration of model independence. Your application chooses the provider for each request.' }: { caption?: string }) {
  return <figure className="gateway">
    <div className="prism-frame">
      <div className="prism-stage">
        <div className="prism-poster" aria-hidden="true" />
        <PrismVisual laneCount={adapterNames.length} />
        <ul className="prism-labels" role="list" aria-label="Model adapters">
          {adapterNames.map((name, index) => <li key={name} style={{
            '--prism-compact-lane': `${prismLane(index, adapterNames.length, true) * 100}%`,
            '--prism-lane': `${prismLane(index, adapterNames.length) * 100}%`,
          } as CSSProperties}>{name}</li>)}
        </ul>
      </div>
    </div>
    <figcaption className="prism-caption">{caption}</figcaption>
  </figure>
}
