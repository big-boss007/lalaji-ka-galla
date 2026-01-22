import { writable } from 'svelte/store';
import { browser } from '$app/environment';

const USER_STORAGE_KEY = 'lalaji-user-session';

/**
 * @typedef {Object} UserSession
 * @property {string | null} mobileNumber - The logged-in user's mobile number.
 * @property {boolean} isLoggedIn - True if the user is logged in.
 */

/**
 * Creates a Svelte store for managing the user session with localStorage persistence.
 * @returns {import('svelte/store').Writable<UserSession> & { login: (mobile: string) => void; logout: () => void; }}
 */
function createUserStore() {
  /** @type {UserSession} */
  let initialUser = { mobileNumber: null, isLoggedIn: false };
  
  if (browser) {
    const storedUser = localStorage.getItem(USER_STORAGE_KEY);
    if (storedUser) {
      try {
        initialUser = JSON.parse(storedUser);
      } catch (e) {
        console.error("Error parsing user session from localStorage", e);
        // Fallback to initialUser if parsing fails
      }
    }
  }

  const store = writable(initialUser);
  const { subscribe, set, update } = store;

  if (browser) {
    subscribe(currentUserSession => {
      localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUserSession));
    });
  }

  return {
    subscribe,
    set, // Expose set for potential direct manipulation if ever needed
    update, // Expose update
    /**
     * Logs in the user.
     * @param {string} mobile - The user's mobile number.
     */
    login: (mobile) => {
      const session = { mobileNumber: mobile, isLoggedIn: true };
      set(session);
      // localStorage update is handled by the subscribe above
    },
    /**
     * Logs out the user.
     */
    logout: () => {
      const session = { mobileNumber: null, isLoggedIn: false };
      set(session);
      // localStorage update is handled by the subscribe above
    }
  };
}

export const userSession = createUserStore();
