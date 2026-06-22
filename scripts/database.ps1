param([ValidateSet('start','stop','status')][string]$Action = 'status')
$Root = Split-Path -Parent $PSScriptRoot
$MySqlRoot = Join-Path $Root '.mysql\mysql-8.0.46-winx64'
$Config = Join-Path $Root 'my.ini'
$PidFile = 'C:\Users\jiten\AppData\Local\VeloraMysqlData\velora.pid'

switch ($Action) {
  'start' {
    $running = Get-Process mysqld -ErrorAction SilentlyContinue
    if ($running) { Write-Host 'Velora MySQL is already running.'; exit 0 }
    $Arguments = @("--defaults-file=`"$Config`"", "--pid-file=`"$PidFile`"")
    Start-Process -FilePath (Join-Path $MySqlRoot 'bin\mysqld.exe') -ArgumentList $Arguments -WorkingDirectory $MySqlRoot -WindowStyle Hidden
    Start-Sleep -Seconds 3
    if (Test-NetConnection -ComputerName 127.0.0.1 -Port 3306 -InformationLevel Quiet) {
      Write-Host 'Velora MySQL started.'
    } else {
      Write-Error 'Velora MySQL failed to start.'
      exit 1
    }
  }
  'stop' {
    if (-not $env:VELORA_MYSQL_ROOT_PASSWORD) {
      Write-Error 'Set VELORA_MYSQL_ROOT_PASSWORD before stopping MySQL.'
      exit 1
    }
    & (Join-Path $MySqlRoot 'bin\mysqladmin.exe') --defaults-file=$Config -u root "-p$env:VELORA_MYSQL_ROOT_PASSWORD" shutdown
  }
  'status' {
    $open = Test-NetConnection -ComputerName 127.0.0.1 -Port 3306 -InformationLevel Quiet
    if ($open) { Write-Host 'Velora MySQL is alive.' } else { Write-Error 'Velora MySQL is not running.'; exit 1 }
  }
}
