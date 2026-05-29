const { app, BrowserWindow } = require('electron');
const path = require('path');
const { exec } = require('child_process');

let backendProcess;

function isPortInUse(port, callback) {
  exec(`netstat -ano | findstr :${port}`, (err, stdout) => {
    callback(stdout && stdout.includes("LISTENING"));
  });
}

function startBackend() {
  const backendPath = path.join(__dirname, 'main.exe');

  isPortInUse(4000, (inUse) => {
    if (inUse) {
      console.log("⚠️ Backend already running, skipping start");
    } else {
      backendProcess = exec(`"${backendPath}"`, (err) => {
        if (err) console.error("Backend error:", err);
      });

      console.log("✅ Backend started fresh");
    }
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
  });

  win.loadFile(path.join(__dirname, 'dist', 'index.html'));
  win.webContents.openDevTools();
}

app.whenReady().then(() => {
  startBackend();

  setTimeout(() => {
    createWindow();
  }, 4000);
});

app.on('window-all-closed', () => {
  if (backendProcess) backendProcess.kill();
  if (process.platform !== 'darwin') app.quit();
});