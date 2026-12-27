$ErrorActionPreference = "Stop"
$appDir = Split-Path -Parent $PSScriptRoot
$taskName = "OffresCV-RechercheQuotidienne"
$npm = (Get-Command npm).Source
$action = New-ScheduledTaskAction -Execute $npm -Argument "run worker:daily" -WorkingDirectory $appDir
$trigger = New-ScheduledTaskTrigger -Daily -At 7:30am
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries
Register-ScheduledTask -TaskName $taskName -Action $action -Trigger $trigger -Settings $settings -Force | Out-Null
Write-Host "Tâche planifiée '$taskName' : chaque jour à 7h30, dans $appDir"
