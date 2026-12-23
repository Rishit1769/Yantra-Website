import { Action, Site } from '../../components/site'
import { pageMetadata } from '../../components/metadata'
import { CodeBlock, InlineCommand } from '../../components/code-block'
import { integrations, quickstart, repository } from '../../components/product-content'

export const metadata = pageMetadata('Documentation', 'Install from source, configure model providers, connect integrations and review tool permissions.', '/documentation/')

const contents = [
  ['Installation', 'install'],
  ['Configuration', 'configuration'],
  ['Model providers', 'providers'],
  ['Integrations', 'integrations'],
  ['Security', 'security'],
  ['Troubleshooting', 'troubleshooting'],
]

export default function DocumentationPage() {
  return <Site current="/documentation">
    <div className="paper docs-page">
      <div className="wrap">
        <header className="docs-masthead">
          <p className="eyebrow section-mark">Documentation</p>
          <h1 data-type-reveal><span>Getting started.</span></h1>
          <p>Install from source, register a model adapter, and review tool permissions before connecting services.</p>
        </header>
        <div className="docs-layout">
      <nav className="docs-sidebar" aria-label="Documentation sections">
        <p className="eyebrow">On this page</p>
        {contents.map(([label, id]) => <a key={id} href={`#${id}`}>{label}</a>)}
      </nav>
      <article className="docs-article">
        <section id="install"><h2>Installation</h2><p>Use Python 3.12 or newer, Git and uv. The commands below install the locked source environment and run the offline calculator example.</p><CodeBlock label="Source quickstart" code={quickstart} /></section>
        <section id="configuration"><h2>Configuration</h2><p>Register your adapter and tools in the application. Configure credentials separately and use model-specific capability declarations.</p><div className="actions"><Action href="/developers#adapters">Adapter registration</Action><Action href={`${repository}/blob/main/docs/getting-started/configuration.md`}>Configuration reference</Action></div></section>
        <section id="providers"><h2>Model providers</h2><p>The verification matrix tracks implemented paths, fixture coverage and limited live evidence. Check the exact model and protocol before relying on a capability.</p><Action href={`${repository}/blob/main/docs/features/provider-verification.md`}>Provider verification matrix</Action></section>
        <section id="integrations"><h2>Integrations</h2><dl className="integration-list">{integrations.map(({ name, status, detail }) => <div key={name}><dt>{name}<span>{status}</span></dt><dd>{detail}</dd></div>)}</dl></section>
        <section id="security"><h2>Security</h2><p>Review tool scopes, approval boundaries and the restrictions of the optional worker process before connecting a tool to real data.</p><Action href={`${repository}/blob/main/docs/security/secure-tool-runtime.md`}>Secure tool runtime</Action></section>
        <section id="troubleshooting"><h2>Troubleshooting</h2><p>Start with <InlineCommand command="uv run yantra doctor" /> from the checkout. Run <InlineCommand command="uv run yantra quickstart" /> to verify the local loop before adding credentials or an inference endpoint. For provider errors, confirm the configured base URL, model and account access.</p><div className="actions"><Action href={`${repository}/blob/main/docs/features/cli.md`}>CLI reference</Action><Action href={`${repository}/blob/main/docs/getting-started/troubleshooting.md`}>Troubleshooting guide</Action></div></section>
      </article>
        </div>
      </div>
    </div>
  </Site>
}
