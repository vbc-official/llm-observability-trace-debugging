import fs from "node:fs";
import path from "node:path";

export interface SkillInputSpec {
  field: string;
  detail: string;
}

export interface WorkflowStepSpec {
  stepTitle: string;
  actions: string[];
}

export interface SkillSpecification {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  language: string;
  inputsRequired: SkillInputSpec[];
  workflowSteps: WorkflowStepSpec[];
  rules: string[];
  pitfalls: string[];
  checklist: string[];
}

export interface ValidationSummary {
  slug: string;
  ready: boolean;
  readinessPercent: number;
  presentFields: string[];
  missingFields: string[];
}

export const SKILL_SPEC: SkillSpecification = {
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

export function createInputTemplate(): Record<string, string> {
  const template: Record<string, string> = {};
  for (const item of SKILL_SPEC.inputsRequired) {
    template[item.field] = "";
  }
  return template;
}

export function validateSkillInput(payload: Record<string, unknown>): ValidationSummary {
  const presentFields: string[] = [];
  const missingFields: string[] = [];
  for (const item of SKILL_SPEC.inputsRequired) {
    const raw = payload[item.field];
    const hasValue = raw !== undefined && raw !== null && String(raw).trim().length > 0;
    if (hasValue) presentFields.push(item.field);
    else missingFields.push(item.field);
  }
  const total = SKILL_SPEC.inputsRequired.length;
  const readinessPercent = total > 0 ? Math.round((presentFields.length / total) * 1000) / 10 : 100;
  return { slug: SKILL_SPEC.slug, ready: missingFields.length === 0, readinessPercent, presentFields, missingFields };
}

function runCli(): void {
  const args = process.argv.slice(2);
  if (args.includes("--checklist")) {
    console.log(SKILL_SPEC.checklist.map((item, idx) => `${idx + 1}. [ ] ${item}`).join("\n"));
    return;
  }
  const tplIdx = args.indexOf("--template");
  if (tplIdx !== -1 && args[tplIdx + 1]) {
    const outPath = path.resolve(args[tplIdx + 1]);
    fs.writeFileSync(outPath, JSON.stringify(createInputTemplate(), null, 2) + "\n", "utf8");
    console.log("Wrote template:", outPath);
    return;
  }
  const valIdx = args.indexOf("--validate");
  if (valIdx !== -1 && args[valIdx + 1]) {
    const parsed = JSON.parse(fs.readFileSync(path.resolve(args[valIdx + 1]), "utf8")) as Record<string, unknown>;
    const result = validateSkillInput(parsed);
    console.log(JSON.stringify(result, null, 2));
    if (!result.ready) process.exitCode = 2;
    return;
  }
  console.log(JSON.stringify({
    id: SKILL_SPEC.id,
    slug: SKILL_SPEC.slug,
    title: SKILL_SPEC.title,
    category: SKILL_SPEC.category,
    inputs: SKILL_SPEC.inputsRequired.map((x) => x.field),
  }, null, 2));
}

if (process.argv[1] && process.argv[1].endsWith("skill_runner.ts")) {
  runCli();
}
