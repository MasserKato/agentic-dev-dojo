# タスクカードごとに「新しいコンテキスト」で Copilot CLI の作業エージェントを起動する。
# 会話履歴を引き継がないので、各ワーカーが読むのはタスクカードと指定ファイルだけになる。
#
# 例:
#   ./scripts/run-task.ps1 -Task work/BL-001/tasks/T01.md
#   ./scripts/run-task.ps1 -Task work/BL-003/tasks/T01.md,work/BL-003/tasks/T02.md -Parallel
#   ./scripts/run-task.ps1 -Task work/BL-001/tasks/T01.md -DryRun   # Copilot なしでコマンド確認
[CmdletBinding()]
param(
    [Parameter(Mandatory)] [string[]] $Task,
    [string] $Agent,                 # 省略時はカードの frontmatter `agent:`
    [string] $Model,                 # 省略時はカードの `model:`（default なら指定しない）
    [switch] $Parallel,
    [switch] $DryRun
)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent

function Get-CardField([string] $path, [string] $field) {
    $m = Select-String -Path $path -Pattern "^\s*${field}:\s*([^\s#]+)" | Select-Object -First 1
    if ($m) { $m.Matches[0].Groups[1].Value } else { $null }
}

function New-TaskCommand([string] $card) {
    $full = Join-Path $root $card
    if (-not (Test-Path $full)) { throw "タスクカードがありません: $card" }
    $agent = if ($Agent) { $Agent } else { Get-CardField $full 'agent' }
    if (-not $agent) { $agent = 'implementer' }
    $model = if ($Model) { $Model } else { Get-CardField $full 'model' }

    $card = $card -replace '\\', '/'
    $report = $card -replace '/tasks/', '/reports/'
    $prompt = "タスクカード $card を実行し、結果を $report に書いて終了して。カードに書かれていないファイルは読まない・触らない。"

    # 権限は最小限に。push や依存追加はワーカーに許可しない。
    $cmdArgs = @('--agent', $agent, '-p', $prompt,
        '--allow-tool', 'write',
        '--allow-tool', 'shell(npm test)',
        '--allow-tool', 'shell(node:*)',
        '--allow-tool', 'shell(git diff:*)',
        '--allow-tool', 'shell(git status)',
        '--deny-tool', 'shell(git push:*)',
        '--deny-tool', 'shell(npm install:*)')
    if ($model -and $model -ne 'default') { $cmdArgs += @('--model', $model) }

    $log = ($card -replace '/tasks/', '/logs/') -replace '\.md$', '.log'
    [pscustomobject]@{ Card = $card; Args = $cmdArgs; Log = (Join-Path $root $log) }
}

$jobs = $Task | ForEach-Object { New-TaskCommand $_ }

if ($DryRun) {
    foreach ($j in $jobs) {
        $quoted = $j.Args | ForEach-Object { if ($_ -match '\s|\(') { "'$_'" } else { $_ } }
        Write-Host "copilot $($quoted -join ' ')  > $($j.Log)"
    }
    return
}

if (-not (Get-Command copilot -ErrorAction SilentlyContinue)) {
    throw 'copilot コマンドが見つかりません。npm install -g @github/copilot を実行してください。'
}

$runOne = {
    param($root, $j)
    New-Item -ItemType Directory -Force (Split-Path $j.Log) | Out-Null
    Push-Location $root
    try {
        # ログはファイルへ。PM はログではなく reports/ だけを読む（トークン節約）。
        & copilot @($j.Args) *> $j.Log
        "$($j.Card): exit $LASTEXITCODE"
    } finally { Pop-Location }
}

if ($Parallel) {
    $started = $jobs | ForEach-Object { Start-ThreadJob -ScriptBlock $runOne -ArgumentList $root, $_ }
    $started | Wait-Job | Receive-Job
} else {
    foreach ($j in $jobs) { & $runOne $root $j }
}
