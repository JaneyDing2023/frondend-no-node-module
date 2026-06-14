<#
.SYNOPSIS copies next.js related files to an iis folder to work with iisnode

.DESCRIPTION aids in copying build artifacts to an iis folder defined in .env.developement. 
prerequsites: 
- iisnode - if neeede install iisnode-full-v0.2.26-x64.msi
  from: https://github.com/Azure/iisnode/releases/tag/v0.2.26

- urlrewritemodule - Open IIS Manager, select the server node, check for "URL Rewrite" module icon in the IIS section
  if not found install it from: https://www.iis.net/downloads/microsoft/url-rewrite

- iis site created and folder at expected location , the folder should have 
  read / write access for the app pool associated with it (ex: IIS AppPool\WebPaymentsPlusAppPool)

- Permission to copy, this process which will run as yourself also needs permission to read /write / modify
  the folder where the iis site is hosted. Therefore grant read /write to your user account for this folder.

#>
#adapted from https://nextjs.org/docs/pages/api-reference/config/next-config-js/output#automatically-copying-traced-files and using custom server.js due to https://github.com/vercel/next.js/discussions/38448
$deployPathVariableName = "DEPLOY_LOCAL_PATH"
#todo: check if folder has read write access for app pool for iis node to function properly

$nextOutputPath = ".\.next\standalone"
$hasExpectedPath = Test-Path $nextOutputPath
if (-not $hasExpectedPath) {
  Write-Error "Standalone output not found. Please build with next config output of standalone and make sure you're in the root directory"
}

$deployPath = ""
$content = Get-Content .\.env.development 
foreach ( $line in $content) {
  $name, $value = $line.split('=')
  if ([string]::IsNullOrWhiteSpace($name) -or $name.Contains('#')) {
    continue
  }
  if ($name -eq $deployPathVariableName) {
    $deployPath = $value
  }
}


if ([string]::IsNullOrWhiteSpace($deployPath)) {
  Write-Error "$($deployPath) not found please create the folder and grant permissions to the iis apppool associated with the webapp"
}
else {
  $deployPathFiles = "$($deployPath)\*"
  $deployPathServerjs = "$($deployPath)\server.js"
  if ((-not (Test-Path $deployPathFiles)) -or (Test-Path $deployPathServerjs)) {
    Write-Host "using deploy target $($deployPath) "
    $cleanFolder = "$($deploypath)\*"
    Write-Host "cleaning $($cleanFolder)"
    Remove-Item -Path "$($cleanFolder)" -Recurse -Force -ErrorAction Stop
    $nextStandalone = "$($nextOutputPath)\*"
    $nextPublic = ".\public"
    $nextStatic = ".\.next\static"
    Write-Host "copying next files from $($nextStandalone) $($nextPublic) $($nextStatic)"
    Copy-Item -Path $nextStandalone -Destination $deployPath -Recurse -Force -ErrorAction Stop
    Copy-Item -Path $nextPublic -Destination $deployPath -Recurse -ErrorAction Stop
    Copy-Item -Path $nextStatic -Destination "$($deployPath)\.next" -Recurse -ErrorAction Stop
    Write-Host "copying iis and iisnode bootstrap"
    Copy-Item -Path "Web.config" , "server.js" -Destination $deployPath -ErrorAction Stop
    Write-Host "http://localhost/vtplus"
  }
  else {
    Write-Error "Unexpected deploy path. Path should be empty or should have a server.js file to signify it's a iinode site"
  }
}
