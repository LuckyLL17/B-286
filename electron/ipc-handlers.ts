import { app, ipcMain, IpcMainInvokeEvent, BrowserWindow } from 'electron'
import { IPC_CHANNELS } from './ipc-channels'

/**
 * IPC 处理器封装类
 * 集中管理所有 IPC 通信处理器
 */
export class IpcHandlerManager {
  private static instance: IpcHandlerManager
  private handlersRegistered = false

  private constructor() {}

  static getInstance(): IpcHandlerManager {
    if (!IpcHandlerManager.instance) {
      IpcHandlerManager.instance = new IpcHandlerManager()
    }
    return IpcHandlerManager.instance
  }

  /**
   * 注册所有 IPC 处理器
   * 确保只注册一次，避免重复注册导致错误
   */
  registerHandlers(mainWindow: BrowserWindow | null): void {
    if (this.handlersRegistered) {
      console.log('[IPC] Handlers already registered, skipping...')
      return
    }

    console.log('[IPC] Registering IPC handlers...')

    // 处理器：获取应用版本
    ipcMain.handle(IPC_CHANNELS.GET_APP_VERSION, (_event: IpcMainInvokeEvent) => {
      console.log('[IPC] get-app-version called')
      return app.getVersion()
    })

    // 处理器：获取应用路径
    ipcMain.handle(IPC_CHANNELS.GET_APP_PATH, (_event: IpcMainInvokeEvent, name: string) => {
      console.log('[IPC] get-app-path called:', name)
      return app.getPath(name as Parameters<typeof app.getPath>[0])
    })

    ipcMain.on(IPC_CHANNELS.RENDERER_READY, () => {
      mainWindow?.webContents.send(IPC_CHANNELS.MAIN_PROCESS_MESSAGE, new Date().toLocaleString())
    })

    this.handlersRegistered = true
    console.log('[IPC] All handlers registered successfully')
  }
}