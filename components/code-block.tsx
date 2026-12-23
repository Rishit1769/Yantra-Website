import { useId, type ReactNode } from 'react'
import { CopyButton } from './copy-button'

// Every command or snippet on the site goes through CodeBlock or InlineCommand,
// which is what gives it a copy control. Sample output is not a command.

const languages = { shell: 'Shell', python: 'Python', toml: 'TOML', json: 'JSON', yaml: 'YAML' } as const
export type Language = keyof typeof languages

// Comments and quoted strings only. The text content stays identical to `code`.
function highlight(code: string, language: Language): ReactNode[] {
  const comments = language === 'json' ? '' : '|(?<![^\\s])#[^\\n]*'
  const pattern = new RegExp(`("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'${comments})`, 'g')
  return code.split(pattern).map((part, index) => index % 2
    ? <span key={index} className={part.startsWith('#') ? 'token-comment' : 'token-string'}>{part}</span>
    : part)
}

export function CodeBlock({ label, code, language = 'shell' }: { label: string; code: string; language?: Language }) {
  const id = useId()
  const several = language === 'shell' && code.includes('\n')
  return <div className="terminal" data-command>
    <div className="trace-bar">
      <span>{label} <span className="trace-kind">/ {languages[language]}</span></span>
      <CopyButton text={code} target={id} name={label} label={several ? 'Copy all' : 'Copy'} />
    </div>
    <pre tabIndex={0} aria-label={label}><code id={id}>{highlight(code, language)}</code></pre>
  </div>
}

export function InlineCommand({ command }: { command: string }) {
  const id = useId()
  return <span className="inline-command" data-command>
    <code id={id}>{command}</code>
    <CopyButton text={command} target={id} name={command} />
  </span>
}
