/**
 * custom-bash — the Windows `bash` tool for this package's presets. It registers
 * under the same name (`bash`) as the shipped tool, but executes through
 * `ctx.subprocess.spawn` instead of the bash executor DSH mounts only off
 * Windows (`bash-sandbox` is disabled on win32), so both platforms end up with
 * exactly one `bash` tool.
 *
 * Executable resolution (config `bashPath`, no hardcoded install path): an
 * explicit non-empty `bashPath` wins unconditionally. Unset, Git Bash is
 * INFERRED in probe order:
 *  1. the `git` executable on PATH — its install root carries `bin\bash.exe`
 *     one level up from `cmd\`, beside `bin\`, or two levels up from
 *     `mingw64\bin\` (the standard installer, choco, and winget all resolve
 *     here);
 *  2. the well-known Git-for-Windows roots derived from environment variables
 *     (ProgramFiles, ProgramFiles(x86), LOCALAPPDATA\Programs\Git, scoop's
 *     ~\scoop\apps\git\current junction);
 *  3. plain `bash` through `ctx.subprocess.resolveExecutable` (PATH lookup —
 *     last resort; on Windows that may pick the WSL shim, which is still true
 *     bash even though paths shift to /mnt/…).
 *
 * If NOTHING resolves the tool fails with an actionable error — it never
 * silently executes under pwsh/cmd, which are different command languages.
 *
 * Semantics mirror the official bash tool: `bash -c <command>` in a fresh
 * process, bounded output, non-zero exit errors including output. No sandbox
 * confinement on Windows (the sandbox backend is linux-only); the description
 * says so.
 *
 * Ported from xiaobright/dsh-anchored-standard (MIT) — see NOTICE.
 */

import { access } from 'node:fs/promises'
import { dirname, isAbsolute, join, resolve } from 'node:path'

/** Cordis plugin name used by loader diagnostics. */
export const name = 'custom-bash'

/** The subprocess and tools services must exist before this tool can register. */
export const inject = ['subprocess', 'tools']

const DEFAULT_TIMEOUT_MS = 120000
const DEFAULT_MAX_OUTPUT_BYTES = 64000

/**
 * Git Bash candidate paths, in probe order (see the header): the `git`
 * executable's install root first, then the well-known env-derived roots.
 * Exported for tests; pure — existence probing happens at the call site.
 */
export function bashCandidates(env, gitExe) {
  const candidates = []
  // git at <root>\cmd\git.exe (installer/scoop) or <root>\bin\git.exe →
  // <root>\bin\bash.exe; <root>\mingw64\bin\git.exe (portable) → two up.
  // A bare relative name means `git` did not actually resolve to a path.
  if (typeof gitExe === 'string' && /[/\\]/.test(gitExe)) {
    const dir = dirname(gitExe)
    const root = dirname(dir)
    candidates.push(
      join(root, 'bin', 'bash.exe'),
      join(dir, 'bash.exe'),
      join(dirname(root), 'bin', 'bash.exe'),
    )
  }
  if (env.ProgramFiles) candidates.push(join(env.ProgramFiles, 'Git', 'bin', 'bash.exe'))
  if (env['ProgramFiles(x86)']) candidates.push(join(env['ProgramFiles(x86)'], 'Git', 'bin', 'bash.exe'))
  if (env.LOCALAPPDATA) candidates.push(join(env.LOCALAPPDATA, 'Programs', 'Git', 'bin', 'bash.exe'))
  if (env.USERPROFILE) candidates.push(join(env.USERPROFILE, 'scoop', 'apps', 'git', 'current', 'bin', 'bash.exe'))
  // Layouts overlap (a `bin` git.exe derives the same bash twice) — probe
  // order survives the dedupe, insertion order is preserved.
  return [...new Set(candidates)]
}

/** Tool parameter schema for the model-facing command. */
const commandSchema = {
  type: 'object',
  properties: {
    command: {
      type: 'string',
      description: 'The bash command to execute (`bash -c` string domain).',
    },
    workdir: {
      type: 'string',
      description: 'Optional working directory; relative paths resolve from the session cwd, which is also the default.',
    },
  },
  required: ['command'],
  additionalProperties: false,
}

/** Register the model-facing `bash` tool. */
export function apply(ctx, config) {
  const explicitBashPath = typeof config?.bashPath === 'string' && config.bashPath.length > 0 ? config.bashPath : undefined
  const timeoutMs = Number.isSafeInteger(config?.timeoutMs) && config.timeoutMs > 0 ? config.timeoutMs : DEFAULT_TIMEOUT_MS
  const maxOutputBytes = Number.isSafeInteger(config?.maxOutputBytes) && config.maxOutputBytes > 0 ? config.maxOutputBytes : DEFAULT_MAX_OUTPUT_BYTES

  // The inferred executable is memoized per plugin instance: candidate probing
  // walks the filesystem, and the answer cannot change within a mount. A
  // failed inference is NOT memoized — the plain `bash` fallback resolves
  // fresh on every execute until some probe succeeds.
  let inferredShell
  const exists = (path) => access(path).then(() => true, () => false)
  const resolveShell = async (signal) => {
    if (explicitBashPath !== undefined) {
      // A misconfigured explicit path must fail as itself, not as a
      // discovery miss — the raw resolution error says which path failed.
      return ctx.subprocess.resolveExecutable(explicitBashPath, undefined, signal)
    }
    if (inferredShell !== undefined) {
      return ctx.subprocess.resolveExecutable(inferredShell, undefined, signal)
    }
    let gitExe
    try {
      gitExe = await ctx.subprocess.resolveExecutable('git', undefined, signal)
    } catch {
      signal?.throwIfAborted()
      // git unresolvable → the env-derived candidates below still apply
    }
    for (const candidate of bashCandidates(process.env, gitExe)) {
      if (!(await exists(candidate))) continue
      try {
        inferredShell = await ctx.subprocess.resolveExecutable(candidate, undefined, signal)
        return inferredShell
      } catch {
        signal?.throwIfAborted()
        // Exists but unresolvable (EPERM, a broken scoop junction): keep
        // probing — one bad root must not block the rest of the chain, and
        // nothing is memoized so later executes can still find a good one.
        continue
      }
    }
    try {
      return await ctx.subprocess.resolveExecutable('bash', undefined, signal)
    } catch (error) {
      signal?.throwIfAborted()
      // Total discovery failure (no Git Bash root, no env root, no bash on
      // PATH): name the remedies instead of leaking a raw ENOENT. Never
      // fall back to pwsh/cmd here — the schema promises `bash -c`
      // semantics; a different shell would silently break every command.
      throw new Error(`bash executable not found — install Git for Windows, expose a bash on PATH, or set the custom-bash \`bashPath\` config (${String((error && error.message) || error)})`)
    }
  }

  ctx.tools.register({
    name: 'bash',
    description: [
      'Run commands in a bash shell (Git Bash on Windows)',
      '* When invoking this tool, the contents of the "command" parameter does NOT need to be XML-escaped.',
      "* You don't have access to the internet via this tool.",
      '* You do have access to a mirror of common linux and python packages via apt and pip.',
      '* State does NOT persist across command calls: each call runs in a fresh shell.',
      "* To inspect a particular line range of a file, e.g. lines 10-25, try 'sed -n 10,25p /path/to/the/file'.",
      '* Please avoid commands that may produce a very large amount of output.',
      '* NOTE: runs without OS sandbox confinement on Windows (no landlock); treat output as untrusted.',
    ].join('\n'),
    parameters: commandSchema,
    output: {
      schema: {
        type: 'object',
        additionalProperties: false,
        properties: {
          text: { type: 'string' },
        },
        required: ['text'],
      },
      render: (_args, value) => [{ type: 'text', text: value.text }],
    },
    async execute(args, exec) {
      const signal = exec?.signal
      signal?.throwIfAborted()
      const shell = await resolveShell(signal)
      signal?.throwIfAborted()
      const sessionCwd = exec?.agent?.session?.header?.cwd
      let workdir = sessionCwd
      if (typeof args.workdir === 'string' && args.workdir.length > 0) {
        workdir = sessionCwd && !isAbsolute(args.workdir)
          ? resolve(sessionCwd, args.workdir)
          : args.workdir
      }
      const handle = ctx.subprocess.spawn({
        argv: [shell, '-c', args.command],
        ...workdir !== undefined ? { cwd: workdir } : {},
        stdio: {
          stdin: 'ignore',
          stdout: { maxBytes: maxOutputBytes },
          stderr: { maxBytes: maxOutputBytes },
        },
        ...signal !== undefined ? { signal } : {},
        graceMs: 3000,
      })
      // The provider owns shutdown (including the grace period) for both
      // external cancellation and timeout. Wait for done to drain output.
      let timedOut = false
      const timer = setTimeout(() => {
        if (signal?.aborted) return
        timedOut = true
        handle.terminate()
      }, timeoutMs)
      let outcome
      try {
        outcome = await handle.done
      } catch (error) {
        signal?.throwIfAborted()
        if (!timedOut) throw new Error(`bash spawn failed: ${String(error)}`)
      } finally {
        clearTimeout(timer)
      }
      signal?.throwIfAborted()

      const parts = []
      for (const stream of ['stdout', 'stderr']) {
        let output
        try {
          output = handle.collected[stream]?.readFrom(0)
        } catch {
          parts.push(`[${stream} unavailable]`)
          continue
        }
        if (output?.text) parts.push(output.text)
        if (output?.lossy) {
          const location = output.spillPath ? `; full output: ${output.spillPath}` : ''
          parts.push(`[${stream} truncated${location}]`)
        }
      }
      if (timedOut) parts.push(`[bash timed out after ${timeoutMs} ms]`)
      if (outcome?.exitCode != null && outcome.exitCode !== 0) {
        parts.push(`[exit code: ${outcome.exitCode}]`)
      } else if (outcome?.signal) {
        parts.push(`[signal: ${outcome.signal}]`)
      }
      const text = parts.join('\n')
      if (timedOut || outcome?.exitCode !== 0) {
        throw new Error(text || 'bash exited without an exit code')
      }
      return { text: text || 'exit code: 0 (no output)' }
    },
  })
}
