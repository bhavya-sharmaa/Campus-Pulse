import { createSlice } from '@reduxjs/toolkit';
import { CONTACTS_DATA } from '../components/contactsData';
import { readJsonStorage, writeJsonStorage } from '../utils/storage';

const FAVORITES_STORAGE_KEY = 'campuspulse_starred_contacts_v1';
const CONTACTS_STORAGE_KEY = 'campuspulse_contacts_v2';

const getStorage = () => (typeof window !== 'undefined' ? window.localStorage : null);

const generateContactId = () => {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `c-custom-${crypto.randomUUID()}`;
  }
  return `c-custom-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
};

const getInitialContacts = () => {
  const stored = readJsonStorage(getStorage(), CONTACTS_STORAGE_KEY, CONTACTS_DATA);
  return Array.isArray(stored) ? stored : CONTACTS_DATA;
};

const getInitialFavorites = () => {
  const stored = readJsonStorage(getStorage(), FAVORITES_STORAGE_KEY, ['c1', 'c2']);
  return Array.isArray(stored) ? stored : ['c1', 'c2'];
};

const initialState = {
  contacts: getInitialContacts(),
  favorites: getInitialFavorites(),
  searchQuery: '',
  selectedCategory: 'all',
  sortOption: 'default',
  showOnlyOnDuty: false,
};

const contactsSlice = createSlice({
  name: 'contacts',
  initialState,
  reducers: {
    addContact: (state, action) => {
      const newContact = {
        id: generateContactId(),
        ...action.payload,
      };
      state.contacts.unshift(newContact);
      writeJsonStorage(getStorage(), CONTACTS_STORAGE_KEY, state.contacts);
    },
    updateContact: (state, action) => {
      const { id, updatedData } = action.payload;
      const index = state.contacts.findIndex((c) => c.id === id);
      if (index !== -1) {
        state.contacts[index] = { ...state.contacts[index], ...updatedData };
        writeJsonStorage(getStorage(), CONTACTS_STORAGE_KEY, state.contacts);
      }
    },
    deleteContact: (state, action) => {
      const id = action.payload;
      state.contacts = state.contacts.filter((c) => c.id !== id);
      state.favorites = state.favorites.filter((favId) => favId !== id);
      writeJsonStorage(getStorage(), CONTACTS_STORAGE_KEY, state.contacts);
      writeJsonStorage(getStorage(), FAVORITES_STORAGE_KEY, state.favorites);
    },
    toggleFavorite: (state, action) => {
      const id = action.payload;
      if (state.favorites.includes(id)) {
        state.favorites = state.favorites.filter((favId) => favId !== id);
      } else {
        state.favorites.push(id);
      }
      writeJsonStorage(getStorage(), FAVORITES_STORAGE_KEY, state.favorites);
    },
    resetContacts: (state) => {
      state.contacts = CONTACTS_DATA;
      state.favorites = ['c1', 'c2'];
      writeJsonStorage(getStorage(), CONTACTS_STORAGE_KEY, state.contacts);
      writeJsonStorage(getStorage(), FAVORITES_STORAGE_KEY, state.favorites);
    },
    setSearchQuery: (state, action) => {
      state.searchQuery = action.payload;
    },
    setSelectedCategory: (state, action) => {
      state.selectedCategory = action.payload;
    },
    setSortOption: (state, action) => {
      state.sortOption = action.payload;
    },
    setShowOnlyOnDuty: (state, action) => {
      state.showOnlyOnDuty = action.payload;
    },
  },
});

export const {
  addContact,
  updateContact,
  deleteContact,
  toggleFavorite,
  resetContacts,
  setSearchQuery,
  setSelectedCategory,
  setSortOption,
  setShowOnlyOnDuty,
} = contactsSlice.actions;

export default contactsSlice.reducer;
