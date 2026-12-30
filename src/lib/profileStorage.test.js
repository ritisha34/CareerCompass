import { describe, expect, it } from 'vitest'
import { createInitialProfile } from './careerProfile.js'
import { clearProfile, loadProfile, profileStorageKey, saveProfile } from './profileStorage.js'

function createMemoryStorage() {
  const values = new Map()
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  }
}

describe('profile storage', () => {
  it('saves and reloads the profile from the selected browser storage', () => {
    const storage = createMemoryStorage()
    const profile = createInitialProfile()
    profile.targetRole = 'Web Developer'

    saveProfile(profile, storage)

    expect(loadProfile(storage)).toEqual({ profile, error: null })
  })

  it('surfaces malformed saved data instead of silently treating it as valid', () => {
    const storage = createMemoryStorage()
    storage.setItem(profileStorageKey, '{invalid')

    const loaded = loadProfile(storage)

    expect(loaded.profile.targetRole).toBe('Data Analyst')
    expect(loaded.error).toMatch(/could not be loaded/i)
  })

  it('clears only the CareerCompass profile key', () => {
    const storage = createMemoryStorage()
    saveProfile(createInitialProfile(), storage)

    clearProfile(storage)

    expect(loadProfile(storage).profile.targetRole).toBe('Data Analyst')
  })
})
