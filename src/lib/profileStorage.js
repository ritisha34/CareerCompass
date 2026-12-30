import { createInitialProfile, validateProfile } from './careerProfile.js'

export const profileStorageKey = 'careercompass.profile.v1'

export function loadProfile(storage = globalThis.localStorage) {
  try {
    const saved = storage.getItem(profileStorageKey)
    if (!saved) return { profile: createInitialProfile(), error: null }

    const profile = JSON.parse(saved)
    if (!validateProfile(profile)) {
      throw new Error('Saved profile format is not supported.')
    }

    return { profile, error: null }
  } catch (error) {
    return {
      profile: createInitialProfile(),
      error: `Saved progress could not be loaded. ${error.message} Reset saved data to continue.`,
    }
  }
}

export function saveProfile(profile, storage = globalThis.localStorage) {
  try {
    storage.setItem(profileStorageKey, JSON.stringify(profile))
  } catch (error) {
    throw new Error(`Progress could not be saved in this browser. ${error.message}`)
  }
}

export function clearProfile(storage = globalThis.localStorage) {
  try {
    storage.removeItem(profileStorageKey)
  } catch (error) {
    throw new Error(`Saved progress could not be reset. ${error.message}`)
  }
}
