# OpenCode Multi-Node Multi-Model Architecture

Orchestrate work across multiple opencode instances and LLM models on different machines.

Agents often cannot use models due to the lack of 'Tool' support within the model. 
However, the model can be run locally or remotely and accessed using this tool
Example usage within opencode (agent):
` ollama-query to ask what is the capital of France 
ollama-query with model gemma3n to write a poem`

## Nodes

| Node | Description |
| --- | --- |
| **Agent0** | An opencode instance running a tool-capable model (e.g. Claude, GPT). Has full access to bash, edit, write, grep, etc. This is the orchestrator. |
| **Ollama0** | A remote server running `ollama serve` on another machine, hosting models that may lack tool-calling but have other strengths (creative writing, long-context analysis, uncensored responses). |

## How It Works

Agent0 (on System A) talks to Ollama0 (on System B) via two mechanisms:

### 1. Provider (model picker)

Agent0 has `ollama-remote` configured as a second provider in `opencode.json`. The remote model appears in `/models` and can be selected directly. Environment variables (prefixed with `OC_`) are resolved at runtime.

### 2. Custom Tool (runtime-flexible)

The `ollama-query` custom tool lets Agent0 call Ollama0 on demand. It reads a `.env` file at **execution time**, so you can change host/port/model without restarting opencode.

## Files

| File | Location | Purpose |
| --- | --- | --- |
| `opencode.json` | `~/.config/opencode/opencode.json` | Global opencode config with dual providers |
| `.env` | `~/.opencode/tools/.env` | Runtime config for remote Ollama (read per-query) |
| `ollama-query.ts` | `~/.opencode/tools/ollama-query.ts` | Custom tool that calls remote Ollama API |

## Setup

### 1. Install opencode on System A (Agent0)

```bash
curl -fsSL https://opencode.ai/install | bash
```

### 2. Install & start Ollama on System B (Ollama0)

```bash
curl -fsSL https://ollama.com/install.sh | sh
ollama serve
ollama pull <your-model>
```

### 3. Copy files to correct locations

```bash
# Config
cp opencode.json ~/.config/opencode/opencode.json

# Tools directory
mkdir -p ~/.opencode/tools
cp .opencode/tools/ollama-query.ts ~/.opencode/tools/ollama-query.ts
cp .env.example ~/.opencode/tools/.env
```

### 4. Edit .env with your remote server details

```bash
vim ~/.opencode/tools/.env
```

### 5. Launch opencode with env vars sourced

```bash
source ~/.opencode/tools/.env && opencode
```

## Usage

### Via the model picker

```
/models                  → select ollama-remote/<model>
```

### Via the custom tool (runtime-flexible)

```
use ollama-query to ask what is the capital of France
use ollama-query with model gemma3n to write a poem
```

The `.env` file is read fresh on every tool invocation — edit it anytime:

```bash
echo 'export OC_OLLAMA_MODEL=qwen2.5-coder:14b' > ~/.opencode/tools/.env
```

No restart needed.

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `OC_OLLAMA_HOST` | `127.0.0.1` | Ollama server hostname/IP |
| `OC_OLLAMA_PORT` | `11434` | Ollama server port |
| `OC_OLLAMA_MODEL` | `llama3` | Default model name |

Prefix `OC_` avoids collisions with Ollama's own `OLLAMA_HOST`/`OLLAMA_PORT`.
