export const RENDERER_TO_MAIN_INVOKE_CHANNELS = {
  FILE_READ: 'file:read',
  FILE_WRITE: 'file:write',
  DIALOG_OPEN_FILE: 'dialog:openFile',
  DIALOG_SAVE_FILE: 'dialog:saveFile',
  APP_VERSION: 'app:version',
  APP_PLATFORM: 'app:platform',
} as const

export const RENDERER_TO_MAIN_SEND_CHANNELS = {
  FILE_OPEN: 'file:open',
  APP_PING: 'app:ping',
} as const

export const MAIN_TO_RENDERER_CHANNELS = {
  MAIN_PROCESS_MESSAGE: 'main-process-message',
  FILE_OPENED: 'file:opened',
  APP_PONG: 'app:pong',
} as const

export type RendererToMainInvokeChannels = typeof RENDERER_TO_MAIN_INVOKE_CHANNELS[keyof typeof RENDERER_TO_MAIN_INVOKE_CHANNELS]
export type RendererToMainSendChannels = typeof RENDERER_TO_MAIN_SEND_CHANNELS[keyof typeof RENDERER_TO_MAIN_SEND_CHANNELS]
export type MainToRendererChannels = typeof MAIN_TO_RENDERER_CHANNELS[keyof typeof MAIN_TO_RENDERER_CHANNELS]
