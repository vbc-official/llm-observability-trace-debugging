# Tracing Multi-Step Agent Runs, Token Spend, and Tool Failures (Theo dõi Trace Agent đa bước, chi phí Token và lỗi gọi Tool)

> **Category / Danh mục:** AI, LLM & Agent Engineering | **Repository:** `vbc-official/llm-observability-trace-debugging` | **License:** MIT

- **EN:** Instruments LLM applications and multi-step agents with OpenTelemetry-compatible hierarchical traces, token/cost attribution, PII redaction, and failure-mode alerting.
- **VI:** **Theo dõi Trace Agent đa bước, chi phí Token và lỗi gọi Tool** - Gắn đo lường cho ứng dụng LLM và agent đa bước bằng trace phân cấp chuẩn OpenTelemetry, phân bổ token/chi phí, che PII và cảnh báo các dạng lỗi vận hành.

---

## 1. Overview & Core Capabilities / Tổng quan & Chức năng

This bilingual SEO skill equips AI agents and practitioners with a complete, repeatable execution workflow for **Tracing Multi-Step Agent Runs, Token Spend, and Tool Failures** (**Theo dõi Trace Agent đa bước, chi phí Token và lỗi gọi Tool**):
1. **Input Schema Enforcement / Kiểm tra đầu vào:** Validates 4 required input fields before execution begins.
2. **Structured 5-Step Workflow / Quy trình 5 bước chuẩn:** Guides execution from discovery and standards checks through final deliverable generation.
3. **Guardrails & Quality Gate / Kiểm soát chất lượng:** Enforces domain rules, highlights common failure modes, and provides a 4-item verification checklist.

## 2. When to Use & Sample Prompts / Khi nào sử dụng & Câu lệnh mẫu

- Debugging why an agent took 12 steps, blew its token budget, or gave a bad answer in production.
- Attributing LLM costs accurately by feature, tenant, model, and prompt version.
- Building dashboards and alerts for silent regressions in tool errors, cache hit rates, or latency.

**Sample Prompts (EN / VI):**
- *"Use `llm-observability-trace-debugging` to execute Tracing Multi-Step Agent Runs, Token Spend, and Tool Failures for my current project."*
- *"Áp dụng skill `llm-observability-trace-debugging` (Theo dõi Trace Agent đa bước, chi phí Token và lỗi gọi Tool) cho dự án hiện tại và xuất checklist nghiệm thu."*
- *"Generate the required input template and verification checklist for Tracing Multi-Step Agent Runs, Token Spend, and Tool Failures."*

## 3. Core Principles & Standards / Nguyên tắc & Tiêu chuẩn

- Model every agent execution as a hierarchical trace tree: `Run -> Turn -> (LLM Span | Retrieval Span | Tool Span)`.
- Tag every span with immutable version metadata (`prompt_version`, `model_id`, `index_version`, `tenant_id`).
- Redact PII, auth headers, and secrets at the instrumentation boundary before traces leave the application.
- Pair quantitative telemetry (tokens, latency, error codes) with lightweight user-feedback and automated eval scores.

## 4. Required Inputs / Dữ liệu đầu vào

| Input Field | Requirement & Format |
| :--- | :--- |
| **Application Topology** | Endpoints, background workers, retrieval calls, and sub-agent boundaries. |
| **Telemetry Stack** | OpenTelemetry collector, observability backend, and retention policy. |
| **Privacy & Compliance** | Whether full prompts/completions are logged, sampled, or PII-scrubbed. |
| **Alerting SLAs** | Thresholds for error rate, p95 latency, and daily cost spikes. |

**Sample JSON Payload (`input.json`):**
```json
{
  "Application Topology": "<Endpoints, background workers, retrieval calls, >",
  "Telemetry Stack": "<OpenTelemetry collector, observability backend, >",
  "Privacy & Compliance": "<Whether full prompts/completions are logged, sam>",
  "Alerting SLAs": "<Thresholds for error rate, p95 latency, and dail>"
}
```

## 5. Step-by-Step Workflow / Quy trình thực hiện từng bước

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

## 6. Rules, Formulas & Guardrails / Quy tắc & Định mức kiểm soát

- Trace Completeness Rule: 100% of LLM calls (including retries, judges, and compactions) must emit spans under the parent `trace_id` so true end-to-end cost is never hidden.
- Cache Telemetry Formula: `Cache_Hit_Rate = sum(cached_input_tokens) / sum(total_input_tokens)` tracked per prompt template.
- Zero-Credential Logging: Never log raw `Authorization` headers, database connection strings, or API keys in span attributes.

## 7. Common Pitfalls & Verification Checklist / Lỗi thường gặp & Checklist nghiệm thu

### Common Pitfalls to Avoid
- [!] Logging only final answers without intermediate tool inputs, retrieved chunk IDs, or step timings.
- [!] Forgetting to propagate `trace_id` across parallel worker threads or sub-agent calls.
- [!] Storing unredacted customer PII in third-party observability SaaS tools without compliance review.

### Verification Checklist
- [ ] OpenTelemetry / structured trace instrumentation wrapper for LLM, RAG, and tools.
- [ ] PII and secret redaction processor.
- [ ] Cost, latency, cache-hit, and tool-failure dashboard definitions.
- [ ] Production-failure-to-eval-dataset export script.

## 8. Installation & Repository Layout / Hướng dẫn Cài đặt & Cấu trúc Kho

### Quick Install / Cài đặt nhanh
```bash
git clone https://github.com/vbc-official/llm-observability-trace-debugging.git
```

- **Antigravity Plugin:** Copy this repository into `%USERPROFILE%\.gemini\config\plugins\llm-observability-trace-debugging` (Windows) or `~/.gemini/config/plugins/llm-observability-trace-debugging` (macOS/Linux).
- **Standalone Skill (Antigravity / Claude Code / Codex / Cursor / Gemini CLI):** Copy `skills/llm-observability-trace-debugging/` into `.agents/skills/llm-observability-trace-debugging` or `.claude/skills/llm-observability-trace-debugging`.

### Repository Layout / Cấu trúc tệp
```text
llm-observability-trace-debugging/
├── SKILL.md                              # Bilingual EN/VI agent instruction specification
├── skills/llm-observability-trace-debugging/SKILL.md         # Plugin-compatible skill path
├── plugin.json                           # Antigravity plugin manifest
├── README.md                             # Bilingual EN/VI user & SEO guide
└── assets/icon.svg
```

## License / Giấy phép

MIT License - Copyright (c) 2026 Vietnam Enterprise Community Development Co., Ltd. (VBC).
