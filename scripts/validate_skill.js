#!/usr/bin/env node
"use strict";

const fs = require("fs");
const path = require("path");

const SKILL_SPEC = {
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
};

function buildTemplate() {
  const tpl = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    tpl[item.field] = "";
  }
  return tpl;
}

function validateInput(payload) {
  const present = [];
  const missing = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const val = payload[item.field];
    if (val === undefined || val === null || String(val).trim() === "") missing.push(item.field);
    else present.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const score = total > 0 ? Math.round((present.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missing.length === 0, readinessPercent: score, presentFields: present, missingFields: missing };
}

function main() {
  const args = process.argv.slice(2);
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const target = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(target, JSON.stringify(buildTemplate(), null, 2) + "\n", "utf8");
    console.log("Created template:", target);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const result = validateInput(JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")));
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  if (args.includes("--checklist")) {
    SKILL_SPEC.checklist.forEach((item, i) => console.log(`${i + 1}. [ ] ${item}`));
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    requiredFields: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (require.main === module) {
  main();
}

module.exports = { SKILL_SPEC, buildTemplate, validateInput };
