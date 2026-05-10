export interface IpcRendererAPI {
  on(channel: string, listener: (...args: unknown[]) => void): this
  off(channel: string, ...args: unknown[]): this
  send(channel: string, ...args: unknown[]): void
  invoke(channel: string, ...args: unknown[]): Promise<unknown>
}

export const IPC_CHANNELS: {
  readonly GET_APP_VERSION: 'get-app-version'
  readonly GET_APP_PATH: 'get-app-path'
  readonly RENDERER_READY: 'renderer-ready'
  readonly MAIN_PROCESS_MESSAGE: 'main-process-message'
}

declare global {
  interface Window {
    ipcRenderer: IpcRendererAPI
    IPC_CHANNELS: typeof IPC_CHANNELS
  }
}
