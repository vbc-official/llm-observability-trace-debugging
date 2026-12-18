---
name: llm-observability-trace-debugging
description: >-
  Use when: Debugging why an agent took 12 steps, blew its token budget, or gave a bad answer in production. Instruments LLM applications and multi-step agents with OpenTelemetry-compatible hierarchical traces, token/cost attribution, PII redaction, and failure-mode alerting. Produces: OpenTelemetry / structured trace instrumentation wrapper for LLM, RAG, and tools. | Kích hoạt khi cần: Theo dõi Trace Agent đa bước, chi phí Token và lỗi gọi Tool - Gắn đo lường cho ứng dụng LLM và agent đa bước bằng trace phân cấp chuẩn OpenTelemetry, phân bổ token/chi phí, che PII và cảnh báo các dạng lỗi vận hành..
---

# Tracing Multi-Step Agent Runs, Token Spend, and Tool Failures (Theo dõi Trace Agent đa bước, chi phí Token và lỗi gọi Tool)

> **Language Rule / Quy tắc ngôn ngữ:** Respond in the user's language (English or Vietnamese) or bilingually when requested.
> **Category / Danh mục:** AI, LLM & Agent Engineering | **Repository:** `vbc-official/llm-observability-trace-debugging`
> **VI Summary:** Gắn đo lường cho ứng dụng LLM và agent đa bước bằng trace phân cấp chuẩn OpenTelemetry, phân bổ token/chi phí, che PII và cảnh báo các dạng lỗi vận hành.

## 1. When to Use / Khi nào kích hoạt
- Debugging why an agent took 12 steps, blew its token budget, or gave a bad answer in production.
- Attributing LLM costs accurately by feature, tenant, model, and prompt version.
- Building dashboards and alerts for silent regressions in tool errors, cache hit rates, or latency.

## 2. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn
- Model every agent execution as a hierarchical trace tree: `Run -> Turn -> (LLM Span | Retrieval Span | Tool Span)`.
- Tag every span with immutable version metadata (`prompt_version`, `model_id`, `index_version`, `tenant_id`).
- Redact PII, auth headers, and secrets at the instrumentation boundary before traces leave the application.
- Pair quantitative telemetry (tokens, latency, error codes) with lightweight user-feedback and automated eval scores.

## 3. Required Inputs / Dữ liệu đầu vào
| Input Field | Requirement & Format |
| :--- | :--- |
| **Application Topology** | Endpoints, background workers, retrieval calls, and sub-agent boundaries. |
| **Telemetry Stack** | OpenTelemetry collector, observability backend, and retention policy. |
| **Privacy & Compliance** | Whether full prompts/completions are logged, sampled, or PII-scrubbed. |
| **Alerting SLAs** | Thresholds for error rate, p95 latency, and daily cost spikes. |

## 4. Step-by-Step Workflow / Quy trình thực hiện
### Step 1: Define a Hierarchical Span Taxonomy
  - Create a root `agent.run` span per user request and propagate `trace_id` across all async queues, tool calls, and sub-agents.
  - Emit child spans for `llm.call`, `rag.retrieve`, `rag.rerank`, `tool.execute`, and `guardrail.check`.

### Step 2: Attach Standardized Attributes and Cost Metrics
  - Record `gen_ai.request.model`, `prompt_version`, `input_tokens`, `cached_tokens`, `output_tokens`, `ttft_ms`, and `estimated_cost_usd` on every LLM span.
  - Record `tool.name`, `tool.status`, `error_type`, and `retry_count` on every tool span.

### Step 3: Scrub PII and Secrets Before Export
  - Run a fast sanitizer over logged prompt/tool payloads to mask emails, phone numbers, API keys, and bearer tokens.
  - Support a sampling or opt-out flag for sensitive enterprise tenants.

### Step 4: Build Failure-Mode Dashboards and Alerts
  - Track step-count distribution, tool-error rate by tool name, schema-repair rate, and prompt-cache hit ratio.
  - Alert on sudden drops in cache hit rate or spikes in `max_steps_exceeded` terminations.

### Step 5: Close the Loop with Eval Dataset Export
  - Tag production traces with thumbs-down feedback, tool failures, or guardrail triggers.
  - Export sanitized failure traces directly into the golden eval dataset for regression testing.

## 5. Rules, Formulas & Guardrails / Quy tắc kiểm soát
- Trace Completeness Rule: 100% of LLM calls (including retries, judges, and compactions) must emit spans under the parent `trace_id` so true end-to-end cost is never hidden.
- Cache Telemetry Formula: `Cache_Hit_Rate = sum(cached_input_tokens) / sum(total_input_tokens)` tracked per prompt template.
- Zero-Credential Logging: Never log raw `Authorization` headers, database connection strings, or API keys in span attributes.

## 6. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu
### Common Pitfalls to Avoid
- [!] Logging only final answers without intermediate tool inputs, retrieved chunk IDs, or step timings.
- [!] Forgetting to propagate `trace_id` across parallel worker threads or sub-agent calls.
- [!] Storing unredacted customer PII in third-party observability SaaS tools without compliance review.

### Verification Checklist
- [ ] OpenTelemetry / structured trace instrumentation wrapper for LLM, RAG, and tools.
- [ ] PII and secret redaction processor.
- [ ] Cost, latency, cache-hit, and tool-failure dashboard definitions.
- [ ] Production-failure-to-eval-dataset export script.
