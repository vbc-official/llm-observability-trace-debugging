#!/usr/bin/env bash
set -euo pipefail

SKILL_ID="194"
SKILL_SLUG="llm-observability-trace-debugging"
REPO_URL="https://github.com/vbc-official/llm-observability-trace-debugging.git"
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

show_help() {
  cat <<EOF
Usage: bash scripts/quickstart.sh [--info | --inputs | --checklist | --template FILE | --validate FILE | --install DIR]
Skill: [${SKILL_ID}] ${SKILL_SLUG}
EOF
}

show_info() {
  printf 'Skill ID: %s\n' "${SKILL_ID}"
  printf 'Slug:     %s\n' "${SKILL_SLUG}"
  printf 'Repo:     %s\n' "${REPO_URL}"
}

show_inputs() {
  printf 'Required inputs for %s:\n' "${SKILL_SLUG}"
  printf '  - %s: %s\n' "Application Topology" "Endpoints, background workers, retrieval calls, and sub-agent boundaries."
  printf '  - %s: %s\n' "Telemetry Stack" "OpenTelemetry collector, observability backend, and retention policy."
  printf '  - %s: %s\n' "Privacy & Compliance" "Whether full prompts/completions are logged, sampled, or PII-scrubbed."
  printf '  - %s: %s\n' "Alerting SLAs" "Thresholds for error rate, p95 latency, and daily cost spikes."
}

show_checklist() {
  printf 'Verification checklist for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. [ ] OpenTelemetry / structured trace instrumentation wrapper for LLM, RAG, and tools."
  printf '%s\n' "2. [ ] PII and secret redaction processor."
  printf '%s\n' "3. [ ] Cost, latency, cache-hit, and tool-failure dashboard definitions."
  printf '%s\n' "4. [ ] Production-failure-to-eval-dataset export script."
}

MODE="${1:---info}"
case "${MODE}" in
  --help|-h) show_help ;;
  --info) show_info ;;
  --inputs) show_inputs ;;
  --checklist) show_checklist ;;
  --playbook)
    printf 'Workflow Playbook for %s:\n' "${SKILL_SLUG}"
  printf '%s\n' "1. Define a Hierarchical Span Taxonomy"
  printf '   - %s\n' "Create a root `agent.run` span per user request and propagate `trace_id` across all async queues, tool calls, and sub-agents."
  printf '   - %s\n' "Emit child spans for `llm.call`, `rag.retrieve`, `rag.rerank`, `tool.execute`, and `guardrail.check`."
  printf '%s\n' "2. Attach Standardized Attributes and Cost Metrics"
  printf '   - %s\n' "Record `gen_ai.request.model`, `prompt_version`, `input_tokens`, `cached_tokens`, `output_tokens`, `ttft_ms`, and `estimated_cost_usd` on every LLM span."
  printf '   - %s\n' "Record `tool.name`, `tool.status`, `error_type`, and `retry_count` on every tool span."
  printf '%s\n' "3. Scrub PII and Secrets Before Export"
  printf '   - %s\n' "Run a fast sanitizer over logged prompt/tool payloads to mask emails, phone numbers, API keys, and bearer tokens."
  printf '   - %s\n' "Support a sampling or opt-out flag for sensitive enterprise tenants."
  printf '%s\n' "4. Build Failure-Mode Dashboards and Alerts"
  printf '   - %s\n' "Track step-count distribution, tool-error rate by tool name, schema-repair rate, and prompt-cache hit ratio."
  printf '   - %s\n' "Alert on sudden drops in cache hit rate or spikes in `max_steps_exceeded` terminations."
  printf '%s\n' "5. Close the Loop with Eval Dataset Export"
  printf '   - %s\n' "Tag production traces with thumbs-down feedback, tool failures, or guardrail triggers."
  printf '   - %s\n' "Export sanitized failure traces directly into the golden eval dataset for regression testing."
    printf '\nRules & Guardrails:\n'
  printf '  * %s\n' "Trace Completeness Rule: 100% of LLM calls (including retries, judges, and compactions) must emit spans under the parent `trace_id` so true end-to-end cost is never hidden."
  printf '  * %s\n' "Cache Telemetry Formula: `Cache_Hit_Rate = sum(cached_input_tokens) / sum(total_input_tokens)` tracked per prompt template."
  printf '  * %s\n' "Zero-Credential Logging: Never log raw `Authorization` headers, database connection strings, or API keys in span attributes."
    ;;
  --template)
    OUT_FILE="${2:-input-template.json}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --template "${OUT_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --template "${OUT_FILE}"; fi
    ;;
  --validate)
    IN_FILE="${2:?Missing input JSON file path}"
    if command -v python >/dev/null 2>&1; then python "${SCRIPT_DIR}/run_skill.py" --validate "${IN_FILE}"; else node "${SCRIPT_DIR}/validate_skill.js" --validate "${IN_FILE}"; fi
    ;;
  --install)
    TARGET_DIR="${2:-.agents/skills/${SKILL_SLUG}}"
    git clone "${REPO_URL}" "${TARGET_DIR}"
    ;;
  *)
    show_help
    exit 1
    ;;
esac
