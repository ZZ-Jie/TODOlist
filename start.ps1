# Set the Node.js path for the current session
$env:Path = "C:\Program Files\nodejs;" + $env:Path

# Start Vite dev server in background
Start-Process -FilePath "C:\Program Files\nodejs\npm.cmd" -ArgumentList "run", "dev" -WindowStyle Hidden

# Wait a moment for the server to start
Start-Sleep -Seconds 1

# Start Electron
& "C:\Program Files\nodejs\npx.cmd" electron .
