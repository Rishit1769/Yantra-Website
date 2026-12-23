# Product content verification

The site describes YANTRA as an independent model-agnostic agent harness.
The evidence reviewed includes the local core checkout at `e3f56a6` and
public `main` at `d6f6c4c7a29378cc424446867297a4a59234f0c3`.
The public repository is readable and the documentation paths used by the
site exist in its source tree. The core checkout was read for verification.

| Area | Website claim and evidence |
| --- | --- |
| Runtime and tools | The bounded loop checks tool inputs and authorization, records observations and run state, and can require approval. The website calculator trace is illustrative. The existing local `yantra quickstart` returned `12 + 8 = 20. The sum is 20.` [Core README](https://github.com/Rishit1769/Yantra#why-a-harness) |
| Model gateway | OpenAI, Anthropic, Gemini, DeepSeek, Ollama, OpenRouter, OpenCode Zen/Go and the configured OpenAI Chat Completions subset have adapter paths. Fixture coverage is distinct from live compatibility. No live inference was performed for the website. [Provider matrix](https://github.com/Rishit1769/Yantra/blob/main/docs/features/provider-verification.md) |
| Local and hosted inference | Ollama can run at a local endpoint. Hosted requests include relevant context and reach the configured provider. Network use by tools and services is separate from inference placement. [Configuration](https://github.com/Rishit1769/Yantra/blob/main/docs/getting-started/configuration.md) |
| Gmail, Outlook and Google Calendar | Connector implementation and fixture or mocked-transport evidence. Mail is draft-only. Calendar writes use approval. Live account setup and entitlement were not exercised. [Gmail](https://github.com/Rishit1769/Yantra/blob/main/docs/features/gmail.md), [Outlook](https://github.com/Rishit1769/Yantra/blob/main/docs/features/outlook-mail.md), [Calendar](https://github.com/Rishit1769/Yantra/blob/main/docs/features/calendar.md) |
| Discord and Telegram | Optional relay implementations exist in public source. The site associates them with deployment and account setup. No live service was configured. [Discord](https://github.com/Rishit1769/Yantra/blob/main/src/yantra/remote/relay_discord.py), [Telegram](https://github.com/Rishit1769/Yantra/blob/main/src/yantra/remote/relay_telegram.py) |
| Credentials and control | Environment credentials, supported optional keyring paths, scoped authorization and approval gates. The optional restricted subprocess lacks OS sandboxing and quotas. [Configuration](https://github.com/Rishit1769/Yantra/blob/main/docs/getting-started/configuration.md), [Secure tool runtime](https://github.com/Rishit1769/Yantra/blob/main/docs/security/secure-tool-runtime.md) |
| Source and distribution | The documented 0.2.0 candidate is unreleased. GitHub returned zero releases. Python 3.12+ source commands follow the upstream README. A clean public clone on macOS with Python 3.14.9 passed locked environment setup and the calculator quickstart. The linked upstream CI run completed successfully. Platform links lead to the macOS and Windows instructions. [Installation](https://github.com/Rishit1769/Yantra/blob/main/docs/getting-started/installation.md), [CI run](https://github.com/Rishit1769/Yantra/actions/runs/39114896871), [Releases](https://github.com/Rishit1769/Yantra/releases) |
| Workflow engine | Presented as planned. The implemented bounded loop supplies the calculator sequence used in the interactive trace. [Feature matrix](https://github.com/Rishit1769/Yantra/blob/main/docs/project/feature-matrix.md) |

Distribution links go to documentation and release information. The footer
links to the existing Apache 2.0 product license in GitHub.

The cinematic revision rechecked the independent core checkout at `fd03feb`.
Its feature matrix still lists typed tool policy and approvals as implemented
and multi-agent workflows as proposed. The visual execution assembly
illustrates the bounded loop. Its stages describe context, model output,
tool policy, dispatch, and continuation.

## Command check

On 2026-12-23 the published shell commands ran on macOS from a fresh public
clone at `d6f6c4c`: `git clone`, `cd Yantra`, `uv sync --locked --all-groups`,
`uv run yantra quickstart` and `uv run yantra doctor`, using Python 3.14.9.
The Python registry excerpt ran with a locally defined `ToolDefinition`; it
does not run on its own. Windows and Linux were not exercised.

## Release audit

On 2026-12-23, against public `main` at `d6f6c4c`: the repository has no
releases, the package is not on PyPI and GitHub Actions holds no artifacts, so
the website offers source setup only. Restore platform install links when a
downloadable package exists. The latest CI run on that commit had failed.
