import contactsReducer, {
  addContact,
  updateContact,
  deleteContact,
  toggleFavorite,
  resetContacts,
  setSearchQuery,
  setSelectedCategory,
  setSortOption,
  setShowOnlyOnDuty,
} from '../contactsSlice';
import { CONTACTS_DATA } from '../../components/contactsData';

describe('contactsSlice unit tests', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('returns default contacts and favorites', () => {
    const state = contactsReducer(undefined, { type: 'unknown' });
    expect(state.contacts.length).toBe(CONTACTS_DATA.length);
    expect(state.favorites).toEqual(['c1', 'c2']);
    expect(state.selectedCategory).toBe('all');
  });

  test('performs CRUD and keeps favorites synchronized on delete', () => {
    let state = contactsReducer(undefined, { type: 'init' });

    state = contactsReducer(
      state,
      addContact({
        name: 'AI Lab Helpdesk',
        role: 'GPU Cluster Support',
        phone: '+91 98111 22334',
        category: 'services',
        location: 'Turing Block',
        email: 'ailab@chitkara.edu.in',
        hours: '09:00 AM - 05:00 PM',
        emoji: '💻',
      })
    );

    const created = state.contacts[0];
    expect(created.name).toBe('AI Lab Helpdesk');

    state = contactsReducer(state, toggleFavorite(created.id));
    expect(state.favorites).toContain(created.id);

    state = contactsReducer(
      state,
      updateContact({
        id: created.id,
        updatedData: { phone: '+91 99999 00000' },
      })
    );
    expect(state.contacts[0].phone).toBe('+91 99999 00000');

    state = contactsReducer(state, deleteContact(created.id));
    expect(state.contacts.find((c) => c.id === created.id)).toBeUndefined();
    expect(state.favorites).not.toContain(created.id);
  });

  test('updates search/filter/sort options and resets contacts', () => {
    let state = contactsReducer(undefined, { type: 'init' });
    state = contactsReducer(state, setSearchQuery('security'));
    state = contactsReducer(state, setSelectedCategory('security'));
    state = contactsReducer(state, setSortOption('name-asc'));
    state = contactsReducer(state, setShowOnlyOnDuty(true));

    expect(state.searchQuery).toBe('security');
    expect(state.selectedCategory).toBe('security');
    expect(state.sortOption).toBe('name-asc');
    expect(state.showOnlyOnDuty).toBe(true);

    state = contactsReducer(state, deleteContact('c1'));
    expect(state.contacts.length).toBe(CONTACTS_DATA.length - 1);

    state = contactsReducer(state, resetContacts());
    expect(state.contacts.length).toBe(CONTACTS_DATA.length);
    expect(state.favorites).toEqual(['c1', 'c2']);
  });
});
