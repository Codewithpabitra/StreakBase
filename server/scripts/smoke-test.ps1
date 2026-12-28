
$ErrorActionPreference = "Stop"

$baseUrl = "http://localhost:5000/api"
$timestamp = Get-Date -Format "yyyyMMddHHmmss"
$email = "streakbase-test-$timestamp@example.com"

# Keep cookies between requests
$session = New-Object Microsoft.PowerShell.Commands.WebRequestSession

function Invoke-Api {
    param(
        [string]$Method,
        [string]$Path,
        [object]$Body = $null
    )

    $params = @{
        Uri = "$baseUrl$Path"
        Method = $Method
        ContentType = "application/json"
        WebSession = $session
    }

    if ($null -ne $Body) {
        $params.Body = $Body | ConvertTo-Json -Depth 10
    }

    return Invoke-RestMethod @params
}

Write-Host "`n1. Registering test user..." -ForegroundColor Cyan

$register = Invoke-Api -Method POST -Path "/auth/register" -Body @{
    name = "StreakBase Test"
    email = $email
    password = "TestPassword123!"
}

Write-Host "Registration successful." -ForegroundColor Green

Write-Host "`n2. Checking authenticated user..." -ForegroundColor Cyan

$me = Invoke-Api -Method GET -Path "/auth/me"
Write-Host "Authenticated as: $($me.data.user.email)" -ForegroundColor Green

Write-Host "`n3. Creating tracker..." -ForegroundColor Cyan

$created = Invoke-Api -Method POST -Path "/trackers" -Body @{
    name = "Smoke Test Tracker"
    description = "Automated API test"
    color = "blue"
}

$trackerId = $created.data.tracker._id

Write-Host "Tracker created: $trackerId" -ForegroundColor Green

Write-Host "`n4. Fetching trackers..." -ForegroundColor Cyan

$trackers = Invoke-Api -Method GET -Path "/trackers"
Write-Host "Tracker count: $($trackers.data.trackers.Count)" -ForegroundColor Green

Write-Host "`n5. Saving today's activity..." -ForegroundColor Cyan

$today = Get-Date -Format "yyyy-MM-dd"

$entry = Invoke-Api -Method PUT -Path "/entries/$trackerId" -Body @{
    date = $today
    completed = $true
    note = "Smoke test"
}

Write-Host "Activity saved: $($entry.data.date)" -ForegroundColor Green

Write-Host "`n6. Fetching activity..." -ForegroundColor Cyan

$entries = Invoke-Api -Method GET -Path "/entries?trackerId=$trackerId"
Write-Host "Entries returned: $($entries.data.Count)" -ForegroundColor Green

Write-Host "`n7. Fetching contribution statistics..." -ForegroundColor Cyan

$year = (Get-Date).Year
$stats = Invoke-Api -Method GET -Path "/stats/$trackerId`?year=$year"

Write-Host "Total contributions: $($stats.data.totalContributions)" -ForegroundColor Green
Write-Host "Current streak: $($stats.data.currentStreak)" -ForegroundColor Green

Write-Host "`n8. Deleting test tracker..." -ForegroundColor Cyan

Invoke-Api -Method DELETE -Path "/trackers/$trackerId" | Out-Null

Write-Host "Test tracker deleted." -ForegroundColor Green

Write-Host "`nAll smoke tests passed!" -ForegroundColor Green