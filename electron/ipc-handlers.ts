import { ipcMain, BrowserWindow } from 'electron'

export function setupIpcHandlers() {
  ipcMain.handle('get-file-tree', async () => {
    return [
      {
        id: 1,
        label: 'src',
        children: [
          { id: 2, label: 'App.vue', language: 'html', content: '<template>\n  <div>Hello World</div>\n</template>' },
          { id: 3, label: 'main.ts', language: 'typescript', content: "import { createApp } from 'vue'\nimport App from './App.vue'\n\ncreateApp(App).mount('#app')" },
          { id: 4, label: 'style.css', language: 'css', content: 'body { background: #000; }' },
        ]
      },
      {
        id: 5,
        label: 'package.json',
        language: 'json',
        content: '{\n  "name": "monaco-editor-app"\n}'
      }
    ]
  })

  ipcMain.handle('save-file', async (event, fileId, content) => {
    console.log(`Saving file ${fileId}:`, content.substring(0, 100) + '...')
    return { success: true, message: `File ${fileId} saved successfully` }
  })

  ipcMain.on('renderer-message', (event, message) => {
    console.log('Received message from renderer:', message)
    const mainWindow = BrowserWindow.getFocusedWindow()
    if (mainWindow) {
      mainWindow.webContents.send('main-process-message', `Echo from main: ${message}`)
    }
  })
}
