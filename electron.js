const { app, BrowserWindow, globalShortcut } = require("electron");
const path = require("path");

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 800,
    fullscreen: true, // 默认全屏，更有沉浸感
    autoHideMenuBar: true, // 隐藏菜单栏
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
    },
    icon: path.join(__dirname, "public/favicon.ico"), // 这里的图标路径可能需要根据你实际情况改
  });

  // 判断是开发环境还是生产环境
  const isDev = !app.isPackaged;

  if (isDev) {
    win.loadURL("http://localhost:5173"); // 开发时加载 Vite 本地服务
    // win.webContents.openDevTools(); // 开发时可以打开控制台
  } else {
    // 生产环境加载打包后的文件
    win.loadFile(path.join(__dirname, "dist/index.html"));
  }

  // 注册 ESC 键退出全屏/退出程序（可选）
  globalShortcut.register("Escape", () => {
    win.setFullScreen(false);
  });
}

app.whenReady().then(createWindow);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

app.on("activate", () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});
