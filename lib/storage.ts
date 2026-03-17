import localforage from "localforage"
import type { StateStorage } from "zustand/middleware"

localforage.config({
  name: "opensaveit",
  storeName: "opensaveit_store",
  description: "OpenSaveIt local storage",
})

export const localForageStorage: StateStorage = {
  getItem: async (name: string): Promise<string | null> => {
    const value = await localforage.getItem<string>(name)
    return value ?? null
  },
  setItem: async (name: string, value: string): Promise<void> => {
    await localforage.setItem(name, value)
  },
  removeItem: async (name: string): Promise<void> => {
    await localforage.removeItem(name)
  },
}
