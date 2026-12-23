import { Action, InnerHero, Section, Site, Title } from '../../components/site'
import { pageMetadata } from '../../components/metadata'
import { BrandName } from '../../components/brand/brand'
import { Execution } from '../../components/experiences'
import { Gateway } from '../../components/gateway'

export const metadata = pageMetadata('Runtime Architecture', 'The request, model, policy and tool steps of a bounded agent run, and the limits you can set on it.', '/product/')

export default function ProductPage() {
  return <Site current="/product">
    <InnerHero label="Product architecture" title="Runtime architecture." actions={<Action href="#layers" primary>Inspect a run</Action>}>Configure inference, register tools, and set limits for the agent run.</InnerHero>
    <Section id="layers" tone="runtime-section"><div className="run-exhibit"><Title label="Execution lifecycle" title="From request to result.">Inspect a bounded run with a registered calculator tool.</Title><Execution /></div></Section>
    <Section id="model-independence" tone="gateway-section"><div className="gateway-frame"><div className="gateway-intro"><Title label="Model gateway" title="Choose the inference endpoint.">The application registers adapter instances and selects models against the capabilities of its deployment.</Title></div><Gateway /></div></Section>
    <Section id="security" tone="paper control-section">
      <div className="split">
        <div>
          <Title label="Execution controls" title="Set tool permissions."><BrandName /> validates a proposed call and checks its scope and approval policy before dispatch.</Title>
          <div className="actions"><Action href="/documentation#security">Security documentation</Action></div>
        </div>
        <dl className="control-list">
          <div><dt>Credentials</dt><dd>Supply provider credentials through environment configuration or a supported OS keyring.</dd></div>
          <div><dt>Worker</dt><dd>The optional restricted subprocess runs without an OS sandbox or resource quotas.</dd></div>
          <div><dt>Budget</dt><dd>Usage budgets guide when a run stops. Spending can exceed the configured amount.</dd></div>
        </dl>
      </div>
    </Section>
    <Section id="workflows" tone="workflow-section">
      <div className="split">
        <Title label="Workflows" title="One bounded run.">The runtime executes registered tools sequentially and feeds their results back to the model.</Title>
        <div className="editorial-copy"><p>Set turn and tool-call limits for the loop. Multi-agent workflows are proposed.</p><Action href="https://github.com/Rishit1769/Yantra/blob/main/docs/project/feature-matrix.md">Feature matrix</Action></div>
      </div>
    </Section>
  </Site>
}
