import { ipcMain, dialog, BrowserWindow } from 'electron'
import fs from 'node:fs/promises'
import path from 'node:path'

export interface FileInfo {
  path: string
  name: string
  content?: string
  isDirectory: boolean
  children?: FileInfo[]
}

export function registerIpcHandlers() {
  ipcMain.handle('file:read', async (_event, filePath: string) => {
    try {
      const content = await fs.readFile(filePath, 'utf-8')
      return { success: true, content }
    } catch (error) {
      return { success: false, error: (error as Error).message }
    }
  })

  ipcMain.handle('file:write', async (_event, filePath: string, content: string) => {
    try {
      await fs.writeFile(filePath, content, 'utf-8')
      return { success: true }
    } catch (error) {
      return { success: false, error: (error as Error).message }
    }
  })

  ipcMain.handle('dialog:openFile', async () => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) {
      return { success: false, error: 'No window focused' }
    }

    const result = await dialog.showOpenDialog(win, {
      properties: ['openFile'],
      filters: [
        { name: 'All Files', extensions: ['*'] },
        { name: 'TypeScript', extensions: ['ts'] },
        { name: 'JavaScript', extensions: ['js'] },
        { name: 'Vue', extensions: ['vue'] },
        { name: 'JSON', extensions: ['json'] },
      ]
    })

    if (result.canceled) {
      return { success: false, canceled: true }
    }

    const filePath = result.filePaths[0]
    const content = await fs.readFile(filePath, 'utf-8')
    return {
      success: true,
      filePath,
      fileName: path.basename(filePath),
      content
    }
  })

  ipcMain.handle('dialog:saveFile', async (_event, content: string, defaultPath?: string) => {
    const win = BrowserWindow.getFocusedWindow()
    if (!win) {
      return { success: false, error: 'No window focused' }
    }

    const result = await dialog.showSaveDialog(win, {
      defaultPath,
      filters: [
        { name: 'All Files', extensions: ['*'] },
        { name: 'TypeScript', extensions: ['ts'] },
        { name: 'JavaScript', extensions: ['js'] },
        { name: 'Vue', extensions: ['vue'] },
        { name: 'JSON', extensions: ['json'] },
      ]
    })

    if (result.canceled) {
      return { success: false, canceled: true }
    }

    await fs.writeFile(result.filePath, content, 'utf-8')
    return {
      success: true,
      filePath: result.filePath,
      fileName: path.basename(result.filePath)
    }
  })

  ipcMain.handle('app:version', async () => {
    return process.version
  })

  ipcMain.handle('app:platform', async () => {
    return process.platform
  })
}

export function registerIpcListeners() {
  ipcMain.on('file:open', (event, filePath: string) => {
    fs.readFile(filePath, 'utf-8').then(content => {
      event.reply('file:opened', { success: true, content })
    }).catch(error => {
      event.reply('file:opened', { success: false, error: error.message })
    })
  })

  ipcMain.on('app:ping', (event) => {
    event.reply('app:pong', 'pong')
  })
}
