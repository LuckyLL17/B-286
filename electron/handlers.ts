import { ipcMain, dialog, BrowserWindow, type IpcMainInvokeEvent, type IpcMainEvent } from 'electron'
import fs from 'node:fs/promises'
import path from 'node:path'
import {
  MAIN_TO_RENDERER_CHANNELS,
  RENDERER_TO_MAIN_INVOKE_CHANNELS,
  RENDERER_TO_MAIN_SEND_CHANNELS,
} from './ipc-channels'

export interface FileInfo {
  path: string
  name: string
  content?: string
  isDirectory: boolean
  children?: FileInfo[]
}

type FileReadSuccess = {
  success: true
  content: string
}

type FileReadFailure = {
  success: false
  error: string
}

export type FileReadResult = FileReadSuccess | FileReadFailure

type FileWriteSuccess = {
  success: true
}

type FileWriteFailure = {
  success: false
  error: string
}

export type FileWriteResult = FileWriteSuccess | FileWriteFailure

type DialogOpenFileSuccess = {
  success: true
  filePath: string
  fileName: string
  content: string
}

type DialogOpenFileFailure = {
  success: false
  canceled?: true
  error?: string
}

export type DialogOpenFileResult = DialogOpenFileSuccess | DialogOpenFileFailure

type DialogSaveFileSuccess = {
  success: true
  filePath: string
  fileName: string
}

type DialogSaveFileFailure = {
  success: false
  canceled?: true
  error?: string
}

export type DialogSaveFileResult = DialogSaveFileSuccess | DialogSaveFileFailure

async function handleFileRead(_event: IpcMainInvokeEvent, filePath: string): Promise<FileReadResult> {
  try {
    const content = await fs.readFile(filePath, 'utf-8')
    return { success: true, content }
  } catch (error) {
    console.error(`[IPC Handler] 读取文件失败: ${filePath}`, error)
    return { success: false, error: (error as Error).message }
  }
}

async function handleFileWrite(_event: IpcMainInvokeEvent, filePath: string, content: string): Promise<FileWriteResult> {
  try {
    await fs.writeFile(filePath, content, 'utf-8')
    return { success: true }
  } catch (error) {
    console.error(`[IPC Handler] 写入文件失败: ${filePath}`, error)
    return { success: false, error: (error as Error).message }
  }
}

async function handleDialogOpenFile(): Promise<DialogOpenFileResult> {
  const win = BrowserWindow.getFocusedWindow()
  if (!win) {
    return { success: false, error: '没有聚焦的窗口' }
  }

  try {
    const result = await dialog.showOpenDialog(win, {
      properties: ['openFile'],
      filters: [
        { name: '所有文件', extensions: ['*'] },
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
  } catch (error) {
    console.error('[IPC Handler] 打开文件对话框失败', error)
    return { success: false, error: (error as Error).message }
  }
}

async function handleDialogSaveFile(_event: IpcMainInvokeEvent, content: string, defaultPath?: string): Promise<DialogSaveFileResult> {
  const win = BrowserWindow.getFocusedWindow()
  if (!win) {
    return { success: false, error: '没有聚焦的窗口' }
  }

  try {
    const result = await dialog.showSaveDialog(win, {
      defaultPath,
      filters: [
        { name: '所有文件', extensions: ['*'] },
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
  } catch (error) {
    console.error('[IPC Handler] 保存文件对话框失败', error)
    return { success: false, error: (error as Error).message }
  }
}

async function handleAppVersion(): Promise<string> {
  return process.version
}

async function handleAppPlatform(): Promise<string> {
  return process.platform
}

function handleFileOpenEvent(event: IpcMainEvent, filePath: string): void {
  fs.readFile(filePath, 'utf-8')
    .then(content => {
      event.reply(MAIN_TO_RENDERER_CHANNELS.FILE_OPENED, { success: true, content })
    })
    .catch(error => {
      event.reply(MAIN_TO_RENDERER_CHANNELS.FILE_OPENED, { success: false, error: error.message })
    })
}

function handleAppPingEvent(event: IpcMainEvent): void {
  event.reply(MAIN_TO_RENDERER_CHANNELS.APP_PONG, 'pong')
}

export function registerIpcHandlers(): void {
  ipcMain.handle(RENDERER_TO_MAIN_INVOKE_CHANNELS.FILE_READ, handleFileRead)
  ipcMain.handle(RENDERER_TO_MAIN_INVOKE_CHANNELS.FILE_WRITE, handleFileWrite)
  ipcMain.handle(RENDERER_TO_MAIN_INVOKE_CHANNELS.DIALOG_OPEN_FILE, handleDialogOpenFile)
  ipcMain.handle(RENDERER_TO_MAIN_INVOKE_CHANNELS.DIALOG_SAVE_FILE, handleDialogSaveFile)
  ipcMain.handle(RENDERER_TO_MAIN_INVOKE_CHANNELS.APP_VERSION, handleAppVersion)
  ipcMain.handle(RENDERER_TO_MAIN_INVOKE_CHANNELS.APP_PLATFORM, handleAppPlatform)
}

export function registerIpcListeners(): void {
  ipcMain.on(RENDERER_TO_MAIN_SEND_CHANNELS.FILE_OPEN, handleFileOpenEvent)
  ipcMain.on(RENDERER_TO_MAIN_SEND_CHANNELS.APP_PING, handleAppPingEvent)
}
