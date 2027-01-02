export interface AgentConfigProfile {
  projectName: string;
  summary: string;
  stack: string;
  packageManager: string;
  installCmd: string;
  devCmd: string;
  testCmd: string;
  lintCmd: string;
  buildCmd: string;
  architectureNotes: string;
  forbiddenPaths: string;
  includeAntiAiClichés: boolean;
  includeStrictVerification: boolean;
  includeMinimalDiff: boolean;
  includeNoSecrets: boolean;
  langPreference: "en" | "zh";
}

export interface StackPreset {
  id: string;
  label: string;
  profile: Omit<AgentConfigProfile, "includeAntiAiClichés" | "includeStrictVerification" | "includeMinimalDiff" | "includeNoSecrets" | "langPreference">;
}

export const STACK_PRESETS: StackPreset[] = [
  {
    id: "nextjs-ts",
    label: "Next.js + TypeScript",
    profile: {
      projectName: "MyNextApp",
      summary: "Static-first Next.js App Router web application with strict TypeScript and Tailwind CSS.",
      stack: "Next.js 16 (App Router), React 19, TypeScript 5, Tailwind CSS 4",
      packageManager: "npm",
      installCmd: "npm ci",
      devCmd: "npm run dev",
      testCmd: "npm test",
      lintCmd: "npm run lint",
      buildCmd: "npm run build",
      architectureNotes: "Prefer Server Components by default; add 'use client' only for interactive leaf islands. Keep public pages statically pre-rendered (force-static) unless authenticated data is required.",
      forbiddenPaths: ".env*, production migration history, third-party vendored bundles",
    },
  },
  {
    id: "python-fastapi",
    label: "Python + FastAPI",
    profile: {
      projectName: "CoreAPI",
      summary: "Typed Python 3.12 FastAPI service with Pydantic v2 schemas and pytest integration suite.",
      stack: "Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2.0, pytest, ruff",
      packageManager: "uv",
      installCmd: "uv sync",
      devCmd: "uv run uvicorn app.main:app --reload",
      testCmd: "uv run pytest -q",
      lintCmd: "uv run ruff check . && uv run mypy app",
      buildCmd: "uv build",
      architectureNotes: "Keep route handlers thin; place business rules in app/services/ and pure DB queries in app/repositories/. Validate all external inputs with strict Pydantic models.",
      forbiddenPaths: ".env*, alembic/versions/* (never edit applied migrations)",
    },
  },
  {
    id: "go-service",
    label: "Go Backend",
    profile: {
      projectName: "EdgeWorker",
      summary: "Low-latency Go microservice with table-driven unit tests and explicit context cancellation.",
      stack: "Go 1.24, net/http, sqlc, golangci-lint",
      packageManager: "go",
      installCmd: "go mod download",
      devCmd: "go run ./cmd/server",
      testCmd: "go test -race ./...",
      lintCmd: "golangci-lint run",
      buildCmd: "go build ./cmd/server",
      architectureNotes: "Pass context.Context as the first parameter for all I/O functions. Wrap errors with fmt.Errorf(\"...: %w\", err) and avoid global mutable state.",
      forbiddenPaths: "vendor/, generated *_sql.go files (regenerate via sqlc instead)",
    },
  },
  {
    id: "rust-cli",
    label: "Rust / Cargo",
    profile: {
      projectName: "FastTool",
      summary: "Zero-dependency Rust CLI and library crate focused on predictable memory safety and speed.",
      stack: "Rust (edition 2024), Cargo, clippy, rustfmt",
      packageManager: "cargo",
      installCmd: "cargo fetch",
      devCmd: "cargo run -- --help",
      testCmd: "cargo test",
      lintCmd: "cargo clippy --all-targets -- -D warnings && cargo fmt --check",
      buildCmd: "cargo build --release",
      architectureNotes: "Avoid unwrap()/expect() in production paths; return typed Result errors using thiserror. Keep public APIs minimal and documented.",
      forbiddenPaths: "target/, Cargo.lock (only update intentionally via cargo update)",
    },
  },
];

function buildDisciplineBlock(p: AgentConfigProfile): string[] {
  const lines: string[] = [];
  if (p.includeMinimalDiff) {
    lines.push("- Keep diffs tightly scoped to the requested task; do not refactor unrelated files or reformat untouched lines.");
  }
  if (p.includeStrictVerification) {
    lines.push(`- Before reporting completion, run \`${p.lintCmd}\` and \`${p.testCmd}\` (and \`${p.buildCmd}\` for structural changes) and report exact command results.`);
  }
  if (p.includeNoSecrets) {
    lines.push("- Never read, print, log, or commit `.env` files, API keys, tokens, or credentials.");
  }
  if (p.includeAntiAiClichés) {
    lines.push("- Output style (Anti-AI-Slop): skip cheerleading openers ('Great question!', 'You're absolutely right') and filler transitions ('delve', 'tapestry', 'crucial', 'robust', 'seamless', 'in conclusion'). State concrete file paths, diffs, and verification output directly.");
  }
  return lines;
}

export function generateClaudeMd(p: AgentConfigProfile): string {
  const discipline = buildDisciplineBlock(p);
  return `# CLAUDE.md — ${p.projectName}

## Project Overview
${p.summary}

- **Tech Stack**: ${p.stack}
- **Package Manager**: \`${p.packageManager}\`

## Essential Commands
\`\`\`bash
# Install dependencies
${p.installCmd}

# Local development
${p.devCmd}

# Lint & type checks
${p.lintCmd}

# Test suite
${p.testCmd}

# Production build
${p.buildCmd}
\`\`\`

## Architecture & Conventions
${p.architectureNotes}

## Working Guardrails
- **Do NOT modify**: ${p.forbiddenPaths}
${discipline.join("\n")}

## Response & PR Checklist
1. Explain *why* a change was made only when non-obvious.
2. Cite exact file paths and symbol names touched.
3. Call out any remaining edge cases or unverified paths explicitly.
`;
}

export function generateAgentsMd(p: AgentConfigProfile): string {
  const discipline = buildDisciplineBlock(p);
  return `# AGENTS.md

Instructions for automated coding agents (OpenAI Codex, Claude Code, Cursor, Gemini, Copilot) working in **${p.projectName}**.

## Repository Scope
${p.summary}

- Stack: ${p.stack}
- Package Manager: \`${p.packageManager}\`

## Setup & Verification Commands
- Install: \`${p.installCmd}\`
- Dev server: \`${p.devCmd}\`
- Lint / Static check: \`${p.lintCmd}\`
- Tests: \`${p.testCmd}\`
- Build: \`${p.buildCmd}\`

## Architectural Rules
${p.architectureNotes}

## Boundaries & Safety
- Restricted paths (do not edit or commit): ${p.forbiddenPaths}
${discipline.join("\n")}

## Definition of Done
- All touched files compile cleanly with zero new lint or type errors.
- Tests covering new logic or bug fixes pass locally.
- Summary states exact modified files and verification commands executed.
`;
}

export function generateCursorRules(p: AgentConfigProfile): string {
  const discipline = buildDisciplineBlock(p);
  return `# .cursorrules — ${p.projectName}

You are working on ${p.projectName}: ${p.summary}

## Stack
${p.stack}

## Architecture Rules
${p.architectureNotes}

## Commands to Verify Changes
- Lint: ${p.lintCmd}
- Test: ${p.testCmd}
- Build: ${p.buildCmd}

## Non-Negotiable Constraints
- Never modify: ${p.forbiddenPaths}
${discipline.join("\n")}
`;
}
