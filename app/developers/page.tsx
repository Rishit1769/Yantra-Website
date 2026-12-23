import { Action, InnerHero, Section, Site, Title } from '../../components/site'
import { pageMetadata } from '../../components/metadata'
import { CodeBlock } from '../../components/code-block'
import { Gateway } from '../../components/gateway'
import { quickstart, repository } from '../../components/product-content'

const registrationExample = `from yantra.tools import ToolRegistry

# tool is a ToolDefinition from your application.
registry = ToolRegistry()
registry.register(tool)
schema = registry.export_provider_schemas()[0]`

export const metadata = pageMetadata('Developers', 'Run the source quickstart, register model adapters and define typed tools with the Python SDK.', '/developers/')

export default function DevelopersPage() {
  return <Site current="/developers">
    <InnerHero tone="developer-masthead" label="Developers / CLI and Python" title="Build around the runtime." actions={<Action href="#interfaces" primary>Try the source quickstart</Action>}>Run the CLI example, then register the inference adapter and typed tools your application needs.</InnerHero>
    <Section id="interfaces" tone="developer-section"><div className="developer-quickstart"><div className="developer-lead"><Title label="Command line" title="Run the calculator example.">The quickstart uses a deterministic mock provider and a local calculator. Run it with Python 3.12 or newer and uv.</Title><div className="actions"><Action href={`${repository}/blob/main/docs/guides/agent-quickstart.md`}>Quickstart guide</Action></div></div><CodeBlock label="Source checkout" code={quickstart} /></div></Section>
    <Section id="adapters" tone="gateway-section">
      <div className="gateway-frame developer-gateway">
        <div className="gateway-intro"><Title label="Provider configuration" title="Configure model adapters.">Register the model adapters your application needs. Define capabilities for each model and endpoint.</Title></div>
        <Gateway caption="Illustrative cycle. Your application chooses the provider for each request." />
      </div>
    </Section>
    <Section id="sdk" tone="sdk-section">
      <div className="developer-quickstart">
        <div>
          <Title label="Python SDK" title="Register typed tools.">Define input types and permission scopes when registering a tool. The runtime checks both when the model proposes a call.</Title>
          <div className="actions"><Action href={`${repository}/blob/main/docs/specifications/core-runtime-api.md`}>Python API reference</Action></div>
        </div>
        <CodeBlock label="Tool registry excerpt" language="python" code={registrationExample} />
      </div>
    </Section>
  </Site>
}
