const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('electronAPI', {
  isElectron: true,
  openExternal: (url) => ipcRenderer.invoke('open-external', url),
  readData:    ()    => ipcRenderer.invoke('read-data'),
  writeData:   (data) => ipcRenderer.invoke('write-data', data),
})
