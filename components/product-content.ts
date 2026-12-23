export const repository = 'https://github.com/Rishit1769/Yantra'

export const adapterNames = [
  'OpenAI', 'Anthropic', 'Gemini', 'DeepSeek', 'Ollama', 'OpenRouter', 'OpenCode', 'Compatible endpoint',
]

export const lifecycle = [
  { name: 'Request', label: 'Context assembled', description: 'The harness builds a model request from the input, conversation state and tools registered by the application.', trace: 'INPUT       “What is 12 + 8?”\nCONTEXT     Calculator tool declared\nNEXT        Request model output' },
  { name: 'Model', label: 'Action proposed', description: 'The adapter normalizes model output. A tool proposal becomes an input to the runtime’s policy checks.', trace: 'MODEL       Proposes calculator.add\nARGUMENTS   a = 12, b = 8\nNEXT        Validate the proposed call' },
  { name: 'Policy', label: 'Action authorized', description: 'The runtime validates arguments and checks the exact tool scope. The configured policy can deny a call or require approval.', trace: 'VALIDATE    Both arguments are integers\nPOLICY      calculator.add allowed\nNEXT        Dispatch registered tool' },
  { name: 'Tool', label: 'Observation returned', description: 'The authorized tool executes. The runtime records the observation and can send the result back to the model.', trace: 'EXECUTE     calculator.add(12, 8)\nRESULT      20\nNEXT        Continue with observation' },
  { name: 'Result', label: 'Run completed', description: 'The model uses the tool observation to answer. The runtime records the terminal state.', trace: 'OBSERVE     Tool result is 20\nOUTPUT      “The sum is 20.”\nSTATE       Completed' },
]

export const integrations = [
  { name: 'Gmail', status: 'Connector · fixture tested', detail: 'Search and read mail and create supported drafts. Drafts stay in Gmail for review.' },
  { name: 'Google Calendar', status: 'Connector · fixture tested', detail: 'Explicit calendar selection, availability queries and event change previews. Writes are subject to approval.' },
  { name: 'Outlook', status: 'Connector · mocked transport', detail: 'Read and search mail, and create or update drafts through Microsoft Graph.' },
  { name: 'Discord', status: 'Relay · source implementation', detail: 'Optional relay for configured Discord interactions. Requires deployment and account setup.' },
  { name: 'Telegram', status: 'Relay · source implementation', detail: 'Optional relay for configured Telegram bot updates. Requires deployment and account setup.' },
]

export const quickstart = 'git clone https://github.com/Rishit1769/Yantra.git\ncd Yantra\nuv sync --locked --all-groups\nuv run yantra quickstart'
