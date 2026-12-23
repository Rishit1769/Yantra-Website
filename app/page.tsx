import { Action, LineIcon, Section, Site, Title } from '../components/site'
import { Execution } from '../components/experiences'
import { Gateway } from '../components/gateway'
import { integrations, quickstart, repository } from '../components/product-content'
import { BrandName } from '../components/brand/brand'
import { CodeBlock } from '../components/code-block'
import { SceneVisual } from '../components/scene-visual'
import { siteUrl } from '../components/metadata'

export const metadata = { alternates: siteUrl ? { canonical: '/' } : undefined }

export default function HomePage() {
  return <Site current="/">
    <section className="home-hero" data-scene-track>
      <SceneVisual name="liquid" />
      <div className="wrap hero-content">
        <h1 data-type-reveal><span>Intelligence in</span>{' '}<span>Motion.</span></h1>
        <div className="hero-copy">
          <p className="hero-description">A model-agnostic agent harness. Run your choice of model with tools and policies you define.</p>
          <Action href="#architecture" primary>Explore the runtime</Action>
        </div>
      </div>
    </section>

    <Section id="introduction" tone="paper introduction">
      <div className="intro-layout">
        <p className="eyebrow section-mark">The harness</p>
        <div>
          <h2>From model output<br /> to action.</h2>
          <p className="intro-lede"><BrandName /> assembles context, calls the configured model, and checks proposed tool calls before running them.</p>
          <ol className="process-line">
            <li><h3>Request</h3><p>Assemble messages and registered tools.</p></li>
            <li><h3>Authorize</h3><p>Validate the model’s proposed action.</p></li>
            <li><h3>Continue</h3><p>Record the result and return it to the model.</p></li>
          </ol>
        </div>
      </div>
    </Section>

    <Section id="models" tone="gateway-section">
      <div className="gateway-frame">
        <div className="gateway-heading">
          <Title label="Model gateway" title={<>Change the model.<br />Keep the runtime.</>} />
        </div>
        <Gateway />
        <div className="gateway-foot">
          <p>Each adapter maps its provider’s responses, streaming events, and tool proposals to the runtime’s shared format.</p>
          <Action href="/documentation#providers">Provider verification</Action>
        </div>
      </div>
    </Section>

    <Section id="architecture" tone="runtime-section">
      <div className="runtime-track">
        <div className="runtime-frame">
          <div className="runtime-layout"><Title label="Agent runtime" title="Follow an agent run.">From the first model request to the final tool result.</Title></div>
          <figure className="engine-track" data-scene-track>
            <div className="engine-stage">
              <SceneVisual name="engine" />
              <figcaption className="engine-caption">
                <p>Runtime assembly</p>
                <p>Five stages of the agent loop.</p>
                <ol>
                  <li>Context and run state</li>
                  <li>Model response</li>
                  <li>Tool policy</li>
                  <li>Tool execution</li>
                  <li>Result and continuation</li>
                </ol>
              </figcaption>
            </div>
          </figure>
        </div>
      </div>
      <div className="run-exhibit">
        <Title label="Tool execution" title="Inspect the calculator run.">Step through an example of the bounded model and tool loop.</Title>
        <Execution />
      </div>
      <div className="section-tail"><Action href="/product">Runtime and controls</Action></div>
    </Section>

    <Section id="integrations" tone="paper integrations-section">
      <div className="integration-layout">
        <Title label="Integrations" title="Connect the services you use.">Connectors expose specific actions. Optional relays accept messages from configured chat services.</Title>
        <dl className="integration-list">{integrations.map(({ name, detail }) => <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>)}</dl>
      </div>
    </Section>

    <Section id="inference" tone="inference-section">
      <Title label="Inference environments" title="Local or hosted inference." />
      <div className="split inference-pair">
        <article><LineIcon name="local" /><p className="eyebrow">Self-hosted</p><h3>Local server</h3><p>Send model requests to an Ollama server you run locally. Registered tools and connected services can still use the network.</p></article>
        <article><LineIcon name="hosted" /><p className="eyebrow">Hosted API</p><h3>Cloud provider</h3><p>Requests and their included context go to the configured provider under its data handling terms.</p></article>
      </div>
    </Section>

    <Section id="developer-experience" tone="paper developer-section">
      <div className="developer-quickstart">
        <div className="developer-lead">
          <Title label="Developer experience" title="Run the calculator example.">The quickstart pairs a mock provider with a local tool. It runs without a model account.</Title>
          <div className="actions"><Action href="/developers">Developer guide</Action></div>
        </div>
        <CodeBlock label="Source quickstart" code={quickstart} />
      </div>
    </Section>

    <Section id="control" tone="control-section">
      <div className="split">
        <div><Title label="Security and control" title="Policy before execution.">The runtime checks arguments, scope, and approval requirements before dispatching a tool call.</Title><div className="actions"><Action href="/product#security">Execution boundaries</Action></div></div>
        <dl className="control-list">
          <div><dt>Tool scope</dt><dd>Validate arguments and check the scope of the exact tool call. The application can require human approval.</dd></div>
          <div><dt>Credentials</dt><dd>Use environment configuration or supported keyring references for provider credentials.</dd></div>
          <div><dt>Run limits</dt><dd>Set turn and tool-call limits. The optional restricted worker is a subprocess without an OS sandbox.</dd></div>
        </dl>
      </div>
    </Section>

    <Section id="distribution" tone="paper conclusion">
      <div className="distribution-grid">
        <Title label="Distribution" title={<>Set up <BrandName />.</>}>Run the developer preview from a Python source checkout. No packaged release is published yet.</Title>
        <div>
          <div className="actions"><Action href="/documentation#install" primary>Source setup</Action><Action href={`${repository}/releases`}>Release information</Action></div>
        </div>
      </div>
    </Section>
  </Site>
}
