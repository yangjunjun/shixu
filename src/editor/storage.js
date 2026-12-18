import { plan } from '../domain/schedule.js'
export const storageKey = 'shixu-v1'
export function parseProject(text) {
  const project = JSON.parse(text)
  plan(project, true)
  return project
}
export function loadProject(storage) {
  const raw = storage.getItem(storageKey)
  return raw === null ? null : parseProject(raw)
}
export function saveProject(storage, project) {
  storage.setItem(storageKey, JSON.stringify(project))
}
