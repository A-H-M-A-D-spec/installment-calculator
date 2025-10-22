const { app, BrowserWindow } = require('electron');
const path = require('path');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 900,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true
    }
  });

  // Get the correct path
  const appPath = app.getAppPath();
  const indexPath = path.join(appPath, 'build', 'index.html');
  const startUrl = `file://${indexPath}`;
  
  mainWindow.loadURL(startUrl);
}

app.on('ready', createWindow);
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});