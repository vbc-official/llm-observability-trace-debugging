#!/usr/bin/env python3
"""Python runner and input validator for llm-observability-trace-debugging."""

import argparse
import json
import sys
from pathlib import Path
from typing import Any, Dict, List

SKILL_SPEC: Dict[str, Any] = json.loads(r"""{
  "id": "194",
  "slug": "llm-observability-trace-debugging",
  "title": "Tracing Multi-Step Agent Runs, Token Spend, and Tool Failures",
  "description": "Instruments LLM applications and multi-step agents with OpenTelemetry-compatible hierarchical traces, token/cost attribution, PII redaction, and failure-mode alerting.",
  "category": "AI, LLM & Agent Engineering",
  "language": "en",
  "nd30Compliant": false,
  "inputsRequired": [
    {
      "field": "Application Topology",
      "detail": "Endpoints, background workers, retrieval calls, and sub-agent boundaries."
    },
    {
      "field": "Telemetry Stack",
      "detail": "OpenTelemetry collector, observability backend, and retention policy."
    },
    {
      "field": "Privacy & Compliance",
      "detail": "Whether full prompts/completions are logged, sampled, or PII-scrubbed."
    },
    {
      "field": "Alerting SLAs",
      "detail": "Thresholds for error rate, p95 latency, and daily cost spikes."
    }
  ],
  "workflowSteps": [
    {
      "stepTitle": "Define a Hierarchical Span Taxonomy",
      "actions": [
        "Create a root `agent.run` span per user request and propagate `trace_id` across all async queues, tool calls, and sub-agents.",
        "Emit child spans for `llm.call`, `rag.retrieve`, `rag.rerank`, `tool.execute`, and `guardrail.check`."
      ]
    },
    {
      "stepTitle": "Attach Standardized Attributes and Cost Metrics",
      "actions": [
        "Record `gen_ai.request.model`, `prompt_version`, `input_tokens`, `cached_tokens`, `output_tokens`, `ttft_ms`, and `estimated_cost_usd` on every LLM span.",
        "Record `tool.name`, `tool.status`, `error_type`, and `retry_count` on every tool span."
      ]
    },
    {
      "stepTitle": "Scrub PII and Secrets Before Export",
      "actions": [
        "Run a fast sanitizer over logged prompt/tool payloads to mask emails, phone numbers, API keys, and bearer tokens.",
        "Support a sampling or opt-out flag for sensitive enterprise tenants."
      ]
    },
    {
      "stepTitle": "Build Failure-Mode Dashboards and Alerts",
      "actions": [
        "Track step-count distribution, tool-error rate by tool name, schema-repair rate, and prompt-cache hit ratio.",
        "Alert on sudden drops in cache hit rate or spikes in `max_steps_exceeded` terminations."
      ]
    },
    {
      "stepTitle": "Close the Loop with Eval Dataset Export",
      "actions": [
        "Tag production traces with thumbs-down feedback, tool failures, or guardrail triggers.",
        "Export sanitized failure traces directly into the golden eval dataset for regression testing."
      ]
    }
  ],
  "rules": [
    "Trace Completeness Rule: 100% of LLM calls (including retries, judges, and compactions) must emit spans under the parent `trace_id` so true end-to-end cost is never hidden.",
    "Cache Telemetry Formula: `Cache_Hit_Rate = sum(cached_input_tokens) / sum(total_input_tokens)` tracked per prompt template.",
    "Zero-Credential Logging: Never log raw `Authorization` headers, database connection strings, or API keys in span attributes."
  ],
  "pitfalls": [
    "Logging only final answers without intermediate tool inputs, retrieved chunk IDs, or step timings.",
    "Forgetting to propagate `trace_id` across parallel worker threads or sub-agent calls.",
    "Storing unredacted customer PII in third-party observability SaaS tools without compliance review."
  ],
  "checklist": [
    "OpenTelemetry / structured trace instrumentation wrapper for LLM, RAG, and tools.",
    "PII and secret redaction processor.",
    "Cost, latency, cache-hit, and tool-failure dashboard definitions.",
    "Production-failure-to-eval-dataset export script."
  ]
}""")


def build_template() -> Dict[str, str]:
    """Create starter JSON keyed by every required field."""
    return {item["field"]: "" for item in SKILL_SPEC["inputsRequired"]}


def validate_payload(payload: Dict[str, Any]) -> Dict[str, Any]:
    """Validate input JSON against required fields."""
    missing: List[str] = []
    present: List[str] = []
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        val = payload.get(field)
        if val is None or (isinstance(val, str) and not val.strip()):
            missing.append(field)
        else:
            present.append(field)
    total = len(SKILL_SPEC["inputsRequired"])
    score = round((len(present) / total) * 100, 1) if total else 100.0
    return {
        "skill": SKILL_SPEC["slug"],
        "ready": len(missing) == 0,
        "readinessPercent": score,
        "presentFields": present,
        "missingFields": missing,
    }


def render_runbook(payload: Dict[str, Any]) -> str:
    """Render structured Markdown runbook from supplied inputs."""
    lines = [
        f"# Runbook: [{SKILL_SPEC['id']}] {SKILL_SPEC['title']}",
        f"- Category: {SKILL_SPEC['category']}",
        "",
        "## Provided Inputs",
    ]
    for item in SKILL_SPEC["inputsRequired"]:
        field = item["field"]
        lines.append(f"- **{field}**: {payload.get(field, '<missing>')}")
    lines.append("")
    lines.append("## Workflow Steps")
    for idx, step in enumerate(SKILL_SPEC["workflowSteps"], start=1):
        lines.append(f"{idx}. **{step['stepTitle']}**")
        for act in step["actions"]:
            lines.append(f"   - {act}")
    lines.append("")
    lines.append("## Checklist")
    for chk in SKILL_SPEC["checklist"]:
        lines.append(f"- [ ] {chk}")
    return "\n".join(lines)


def main() -> int:
    parser = argparse.ArgumentParser(description=f"Runner for {SKILL_SPEC['slug']}")
    parser.add_argument("--info", action="store_true")
    parser.add_argument("--checklist", action="store_true")
    parser.add_argument("--template", metavar="FILE")
    parser.add_argument("--validate", metavar="FILE")
    parser.add_argument("--runbook", metavar="FILE")
    args = parser.parse_args()

    if args.template:
        out_path = Path(args.template)
        out_path.write_text(json.dumps(build_template(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Wrote starter input template to {out_path}")
        return 0
    if args.validate:
        data = json.loads(Path(args.validate).read_text(encoding="utf-8"))
        report = validate_payload(data)
        print(json.dumps(report, indent=2, ensure_ascii=False))
        return 0 if report["ready"] else 2
    if args.runbook:
        data = json.loads(Path(args.runbook).read_text(encoding="utf-8"))
        print(render_runbook(data))
        return 0
    if args.checklist:
        for idx, chk in enumerate(SKILL_SPEC["checklist"], start=1):
            print(f"{idx}. [ ] {chk}")
        return 0

    print(json.dumps({
        "id": SKILL_SPEC["id"],
        "slug": SKILL_SPEC["slug"],
        "title": SKILL_SPEC["title"],
        "category": SKILL_SPEC["category"],
        "requiredInputCount": len(SKILL_SPEC["inputsRequired"]),
        "workflowStepCount": len(SKILL_SPEC["workflowSteps"]),
    }, indent=2, ensure_ascii=False))
    return 0


if __name__ == "__main__":
    sys.exit(main())
