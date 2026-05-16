import { tool } from "@opencode-ai/plugin"
import { readFileSync } from "fs"
import path from "path"
import os from "os"

function parseEnvFile(filePath: string): Record<string, string> {
  const content = readFileSync(filePath, "utf-8")
  const vars: Record<string, string> = {}
  for (const line of content.split("\n")) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith("#")) continue
    const eqIdx = trimmed.indexOf("=")
    if (eqIdx === -1) continue
    let key = trimmed.slice(0, eqIdx).trim()
    if (key.startsWith("export ")) key = key.slice(7)
    vars[key] = trimmed.slice(eqIdx + 1).trim()
  }
  return vars
}

export default tool({
  description: "Send a prompt to the remote Ollama model (reads .env at runtime). Optional model overrides the .env default.",
  args: {
    prompt: tool.schema.string().describe("The prompt to send to Ollama"),
    model: tool.schema.string().optional().describe("Model to use (overrides .env default)"),
  },
  returnsTo: "original",
  async execute(args) {
    const envPath = path.join(os.homedir(), ".opencode", "tools", ".env")
    const env = parseEnvFile(envPath)

    const host = env.OC_OLLAMA_HOST || "127.0.0.1"
    const port = env.OC_OLLAMA_PORT || "11434"
    const model = args.model || env.OC_OLLAMA_MODEL || "llama3"

    const result = await Bun.$`curl -s http://${host}:${port}/api/generate -d '{"model": "${model}", "prompt": "${args.prompt}", "stream": false}'`.text()
    const parsed = JSON.parse(result.trim())
    return parsed.response || result
  },
})
