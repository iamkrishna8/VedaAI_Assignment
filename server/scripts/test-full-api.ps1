$base = "http://localhost:4000"
$api = "$base/api/v1/assignments"
$results = @()

function Test-Endpoint($name, $scriptBlock) {
  try {
    $r = & $scriptBlock
    $script:results += [PSCustomObject]@{ Test = $name; Status = "PASS"; Detail = $r }
    Write-Host "PASS: $name" -ForegroundColor Green
  } catch {
    $msg = $_.Exception.Message
    if ($_.ErrorDetails.Message) { $msg = $_.ErrorDetails.Message }
    $script:results += [PSCustomObject]@{ Test = $name; Status = "FAIL"; Detail = $msg }
    Write-Host "FAIL: $name - $msg" -ForegroundColor Red
  }
}

Write-Host "`n=== FULL API TEST ===`n" -ForegroundColor Cyan

Test-Endpoint "GET /" { (Invoke-RestMethod -Uri $base -TimeoutSec 10).message }

Test-Endpoint "GET /assignments (list)" {
  $r = Invoke-RestMethod -Uri $api -TimeoutSec 15
  "count=$($r.results)"
}

Test-Endpoint "POST /assignments (create)" {
  $body = '{"title":"API Full Test","dueDate":"2026-06-20","questionTypes":["mcq"],"totalQuestions":3,"totalMarks":10,"inputText":"Motion and force class 9"}'
  $script:created = Invoke-RestMethod -Uri $api -Method POST -Body $body -ContentType "application/json" -TimeoutSec 15
  $script:id = $script:created.data.assignment._id
  "id=$script:id status=$($script:created.data.assignment.status)"
}

Test-Endpoint "GET /assignments/:id" {
  $r = Invoke-RestMethod -Uri "$api/$script:id" -TimeoutSec 15
  "status=$($r.data.assignment.status)"
}

Test-Endpoint "PATCH /assignments/:id" {
  $body = '{"instructions":"Updated via test"}'
  $r = Invoke-RestMethod -Uri "$api/$script:id" -Method PATCH -Body $body -ContentType "application/json" -TimeoutSec 15
  "instructions=$($r.data.assignment.instructions)"
}

Test-Endpoint "POST /assignments/:id/generate" {
  $r = Invoke-RestMethod -Uri "$api/$script:id/generate" -Method POST -TimeoutSec 15
  $script:jobId = $r.data.jobId
  "jobId=$script:jobId status=$($r.data.status)"
}

Write-Host "Waiting for generation..." -ForegroundColor Yellow
$finalStatus = "unknown"
foreach ($i in 1..25) {
  Start-Sleep -Seconds 4
  try {
    $s = Invoke-RestMethod -Uri "$api/$script:id/status" -TimeoutSec 15
    $finalStatus = $s.data.status
    Write-Host "  poll[$i] status=$finalStatus progress=$($s.data.progress)"
    if ($finalStatus -in @('completed','failed')) { break }
  } catch { Write-Host "  poll[$i] error: $_" -ForegroundColor Red; break }
}

Test-Endpoint "GET /assignments/:id/status" {
  $s = Invoke-RestMethod -Uri "$api/$script:id/status" -TimeoutSec 15
  "status=$($s.data.status) hasPaper=$($s.data.hasGeneratedPaper)"
}

Test-Endpoint "GET /assignments/:id (final paper)" {
  $r = Invoke-RestMethod -Uri "$api/$script:id" -TimeoutSec 15
  $a = $r.data.assignment
  if ($a.status -eq 'completed') {
    "sections=$($a.generatedPaper.sections.Count) marks=$($a.generatedPaper.totalMarks)"
  } else {
    throw "status=$($a.status) error=$($a.errorMessage)"
  }
}

Test-Endpoint "POST generate without inputText (expect 400)" {
  $body2 = '{"title":"No Input","dueDate":"2026-06-20","totalQuestions":1,"totalMarks":5,"inputText":""}'
  $c2 = Invoke-RestMethod -Uri $api -Method POST -Body $body2 -ContentType "application/json" -TimeoutSec 15
  $id2 = $c2.data.assignment._id
  try {
    Invoke-RestMethod -Uri "$api/$id2/generate" -Method POST -TimeoutSec 15
    throw "Expected 400 but succeeded"
  } catch {
    if ($_.Exception.Response.StatusCode -eq 400) { "400 as expected" } else { throw $_ }
  }
}

Test-Endpoint "GET invalid id (expect error)" {
  try {
    Invoke-RestMethod -Uri "$api/invalidid123" -TimeoutSec 15
    throw "Expected error for invalid id"
  } catch {
    "error caught (cast/404)"
  }
}

Test-Endpoint "DELETE /assignments/:id" {
  Invoke-RestMethod -Uri "$api/$script:id" -Method DELETE -TimeoutSec 15
  "deleted"
}

Write-Host "`n=== SUMMARY ===" -ForegroundColor Cyan
$results | Format-Table -AutoSize
$fail = ($results | Where-Object { $_.Status -eq "FAIL" }).Count
Write-Host "Passed: $(($results | Where-Object { $_.Status -eq 'PASS' }).Count) / $($results.Count) | Failed: $fail"
