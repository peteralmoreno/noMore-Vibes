[CmdletBinding()]
param(
    [string]$FrameworkPath,
    [string]$TemplatePath,
    [string]$AppScriptPath,
    [string]$OutputPath
)

$ErrorActionPreference = 'Stop'

if (-not $FrameworkPath) { $FrameworkPath = Join-Path $PSScriptRoot '..\references\spec-framework.json' }
if (-not $TemplatePath) { $TemplatePath = Join-Path $PSScriptRoot '..\assets\spec-guide.template.html' }
if (-not $AppScriptPath) { $AppScriptPath = Join-Path $PSScriptRoot '..\assets\spec-app.js' }
if (-not $OutputPath) { $OutputPath = Join-Path $PSScriptRoot '..\assets\spec-guide.html' }

function Assert-Condition {
    param([bool]$Condition, [string]$Message)
    if (-not $Condition) { throw $Message }
}

$frameworkRaw = [System.IO.File]::ReadAllText((Resolve-Path -LiteralPath $FrameworkPath))
$framework = $frameworkRaw | ConvertFrom-Json

Assert-Condition ($framework.version -eq 1) 'Framework version must be 1.'
Assert-Condition ($null -ne $framework.guideSections -and $framework.guideSections.Count -gt 0) 'Framework must define guide sections.'
Assert-Condition ($framework.interviewStages.Count -eq 6) 'Framework must define six interview stages.'

$stageIds = @($framework.interviewStages | ForEach-Object { $_.id })
Assert-Condition (($stageIds | Select-Object -Unique).Count -eq $stageIds.Count) 'Interview stage IDs must be unique.'

foreach ($stage in $framework.interviewStages) {
    $positiveCount = @($stage.starters | Where-Object { $_.kind -eq 'positive' }).Count
    $negativeCount = @($stage.starters | Where-Object { $_.kind -eq 'negative' }).Count
    Assert-Condition ($positiveCount -eq 2 -and $negativeCount -eq 1) "Stage '$($stage.id)' must have two positive starters and one negative starter."
    Assert-Condition ($stage.questions.Count -gt 0) "Stage '$($stage.id)' must contain at least one question."
}

Assert-Condition ($framework.reviewDimensions.Count -eq 5) 'Framework must define five review dimensions.'
Assert-Condition (@($framework.reviewDimensions | Where-Object { $_.maxScore -ne 3 }).Count -eq 0) 'Every review dimension must have a maximum score of 3.'
Assert-Condition ($framework.outputSections.Count -gt 0) 'Framework must define output sections.'

$template = [System.IO.File]::ReadAllText((Resolve-Path -LiteralPath $TemplatePath))
$frameworkMarker = '<!-- SPEC_FRAMEWORK -->'
$appMarker = '<!-- SPEC_APP -->'
Assert-Condition ($template.Contains($frameworkMarker)) "Template must contain the marker $frameworkMarker."
Assert-Condition ($template.Contains($appMarker)) "Template must contain the marker $appMarker."

$json = $framework | ConvertTo-Json -Depth 100 -Compress
$json = $json.Replace('</script>', '<\/script>')
$embedded = "<script id=`"spec-framework`" type=`"application/json`">$json</script>"
$appScript = [System.IO.File]::ReadAllText((Resolve-Path -LiteralPath $AppScriptPath))
$output = $template.Replace($frameworkMarker, $embedded).Replace($appMarker, $appScript)

$outputDirectory = [System.IO.Path]::GetDirectoryName([System.IO.Path]::GetFullPath($OutputPath))
[System.IO.Directory]::CreateDirectory($outputDirectory) | Out-Null
[System.IO.File]::WriteAllText([System.IO.Path]::GetFullPath($OutputPath), $output, [System.Text.UTF8Encoding]::new($false))

Write-Output "Built $([System.IO.Path]::GetFullPath($OutputPath))"
