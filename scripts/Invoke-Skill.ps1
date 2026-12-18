<#
.SYNOPSIS
PowerShell runner for standalone skill repository llm-observability-trace-debugging.
#>
[CmdletBinding()]
param(
    [ValidateSet('Info', 'Checklist', 'Template', 'Validate', 'InstallLocal')]
    [string]$Mode = 'Info',
    [string]$Path = '',
    [string]$TargetDir = '.agents/skills/llm-observability-trace-debugging'
)

$ErrorActionPreference = 'Stop'
$SkillId = '194'
$SkillSlug = 'llm-observability-trace-debugging'
$RepoUrl = 'https://github.com/vbc-official/llm-observability-trace-debugging.git'

$RequiredInputs = @(
    @{ Field = 'Application Topology'; Detail = 'Endpoints, background workers, retrieval calls, and sub-agent boundaries.' },
    @{ Field = 'Telemetry Stack'; Detail = 'OpenTelemetry collector, observability backend, and retention policy.' },
    @{ Field = 'Privacy & Compliance'; Detail = 'Whether full prompts/completions are logged, sampled, or PII-scrubbed.' },
    @{ Field = 'Alerting SLAs'; Detail = 'Thresholds for error rate, p95 latency, and daily cost spikes.' }
)
$Checklist = @(
    'OpenTelemetry / structured trace instrumentation wrapper for LLM, RAG, and tools.',
    'PII and secret redaction processor.',
    'Cost, latency, cache-hit, and tool-failure dashboard definitions.',
    'Production-failure-to-eval-dataset export script.'
)

switch ($Mode) {
    'Info' {
        [PSCustomObject]@{
            Id = $SkillId
            Slug = $SkillSlug
            Title = 'Tracing Multi-Step Agent Runs, Token Spend, and Tool Failures'
            Category = 'AI, LLM & Agent Engineering'
            RequiredInputs = $RequiredInputs.Count
            ChecklistItems = $Checklist.Count
            CloneCommand = "git clone $RepoUrl $TargetDir"
        } | Format-List
    }
    'Checklist' {
        for ($i = 0; $i -lt $Checklist.Count; $i++) {
            Write-Output ("{0}. [ ] {1}" -f ($i + 1), $Checklist[$i])
        }
    }
    'Template' {
        $outPath = if ($Path) { $Path } else { "$SkillSlug-input.json" }
        $tpl = [ordered]@{}
        foreach ($item in $RequiredInputs) { $tpl[$item.Field] = '' }
        $tpl | ConvertTo-Json -Depth 4 | Set-Content -Path $outPath -Encoding UTF8
        Write-Output "Created template at $outPath"
    }
    'Validate' {
        if (-not $Path -or -not (Test-Path $Path)) { throw "Provide an existing JSON file via -Path." }
        $payload = Get-Content -Path $Path -Raw -Encoding UTF8 | ConvertFrom-Json
        $missing = @()
        $present = @()
        foreach ($item in $RequiredInputs) {
            $f = $item.Field
            $val = $payload.$f
            if ($null -eq $val -or [string]::IsNullOrWhiteSpace([string]$val)) { $missing += $f } else { $present += $f }
        }
        [PSCustomObject]@{ Skill = $SkillSlug; Ready = ($missing.Count -eq 0); Present = $present; Missing = $missing } | ConvertTo-Json -Depth 4
        if ($missing.Count -gt 0) { exit 2 }
    }
    'InstallLocal' {
        git clone $RepoUrl $TargetDir
    }
}
