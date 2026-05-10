export const IPC_CHANNELS = {
  GET_APP_VERSION: 'get-app-version',
  GET_APP_PATH: 'get-app-path',
  RENDERER_READY: 'renderer-ready',
  MAIN_PROCESS_MESSAGE: 'main-process-message',
} as const

export type IpcChannel = typeof IPC_CHANNELS[keyof typeof IPC_CHANNELS]
