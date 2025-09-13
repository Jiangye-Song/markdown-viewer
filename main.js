const { app, BrowserWindow, Menu, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    icon: path.join(__dirname, 'assets', 'icon.ico'),
    show: false
  });

  // Load the app
  mainWindow.loadFile('index.html');

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    
    // Check if a file was passed as argument
    const args = process.argv.slice(1);
    const filePath = args.find(arg => arg.endsWith('.md') || arg.endsWith('.markdown'));
    if (filePath && fs.existsSync(filePath)) {
      mainWindow.webContents.send('open-file', filePath);
    }
  });

  // Create application menu
  createMenu();

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function createMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Open',
          accelerator: 'CmdOrCtrl+O',
          click: async () => {
            const result = await dialog.showOpenDialog(mainWindow, {
              properties: ['openFile'],
              filters: [
                { name: 'Markdown Files', extensions: ['md', 'markdown', 'mdown', 'mkd', 'mkdn'] },
                { name: 'All Files', extensions: ['*'] }
              ]
            });

            if (!result.canceled && result.filePaths.length > 0) {
              mainWindow.webContents.send('open-file', result.filePaths[0]);
            }
          }
        },
        { type: 'separator' },
        {
          label: 'Print',
          accelerator: 'CmdOrCtrl+P',
          click: () => {
            mainWindow.webContents.send('print-content');
          }
        },
        { type: 'separator' },
        {
          label: 'Restart',
          click: () => {
            mainWindow.webContents.reload();
          }
        },
        {
          label: 'Exit',
          accelerator: process.platform === 'darwin' ? 'Cmd+Q' : 'Ctrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'View',
      submenu: [
        {
          label: 'Reload File',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            mainWindow.webContents.send('reload-current-file');
          }
        },
        { type: 'separator' },
        {
          label: 'Themes',
          submenu: createThemeSubmenu()
        },
        { type: 'separator' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'About',
          click: () => {
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: 'About Markdown Viewer',
              message: 'Markdown Viewer v1.1.0',
              detail: 'A simple markdown viewer built with Electron by Jiangye Song.'
            });
          }
        }
      ]
    }
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

// Handle file associations from Windows
app.setAsDefaultProtocolClient('markdown-viewer');

// Theme management
function getAvailableThemes() {
  const themesPath = path.join(__dirname, 'themes');
  try {
    const files = fs.readdirSync(themesPath);
    return files
      .filter(file => file.endsWith('.css') && !file.includes('template'))
      .map(file => path.basename(file, '.css'));
  } catch (error) {
    return ['light', 'dark']; // fallback
  }
}

function createThemeSubmenu() {
  const themes = getAvailableThemes();
  const submenu = themes.map(theme => ({
    label: theme.charAt(0).toUpperCase() + theme.slice(1),
    type: 'radio',
    checked: theme === 'light',
    click: () => {
      mainWindow.webContents.send('change-theme', theme);
    }
  }));
  
  submenu.push(
    { type: 'separator' },
    {
      label: 'Open Themes Folder',
      click: () => {
        require('electron').shell.openPath(path.join(__dirname, 'themes'));
      }
    },
    {
      label: 'Reload Themes',
      click: () => {
        // Recreate menu with updated themes
        createMenu();
      }
    }
  );
  
  return submenu;
}

// Handle second instance (when user opens another file)
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', (event, commandLine, workingDirectory) => {
    // Someone tried to run a second instance, focus our window instead
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
      
      // Check for file argument
      const filePath = commandLine.find(arg => arg.endsWith('.md') || arg.endsWith('.markdown'));
      if (filePath && fs.existsSync(filePath)) {
        mainWindow.webContents.send('open-file', filePath);
      }
    }
  });

  // Create window when Electron has finished initialization
  app.whenReady().then(createWindow);
}

// Quit when all windows are closed
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// IPC handlers
ipcMain.handle('read-file', async (event, filePath) => {
  try {
    const content = fs.readFileSync(filePath, 'utf8');
    return { success: true, content };
  } catch (error) {
    return { success: false, error: error.message };
  }
});

// Handle file dialog request from renderer
ipcMain.on('open-file-dialog', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile'],
    filters: [
      { name: 'Markdown Files', extensions: ['md', 'markdown', 'mdown', 'mkd', 'mkdn'] },
      { name: 'All Files', extensions: ['*'] }
    ]
  });

  if (!result.canceled && result.filePaths.length > 0) {
    mainWindow.webContents.send('open-file', result.filePaths[0]);
  }
});