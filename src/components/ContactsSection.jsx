import React, { useState, useMemo, useEffect, useCallback, useRef, lazy, Suspense } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import {
  addContact,
  updateContact,
  deleteContact,
  toggleFavorite as toggleFavoriteAction,
  resetContacts,
  setSearchQuery,
  setSelectedCategory,
  setSortOption,
  setShowOnlyOnDuty,
} from '../store/contactsSlice';
import { useToast } from '../context/useToast';
import { useDebounce } from '../hooks/useDebounce';
import Modal from './ui/Modal';
import ConfirmModal from './ui/ConfirmModal';
import ErrorBoundary from './ui/ErrorBoundary';
import PageLoader from './ui/PageLoader';
import { InputField, SelectField } from './ui/FormField';
import ContactCard from './contacts/ContactCard';
import SpeedDialChip from './contacts/SpeedDialChip';
import { ENV } from '../config/env';

const StudentInquiryForm = lazy(() => import('./StudentInquiryForm'));

const EMOJI_OPTIONS = ['📞', '👮', '🏥', '🎓', '💻', '🏠', '🛡️', '📚', '⚽', '🧑‍🏫', '🤝', '⚡'];

const CATEGORIES = [
  { id: 'all', label: 'All Contacts', icon: '🌐' },
  { id: 'security', label: 'Security & Safety', icon: '👮' },
  { id: 'medical', label: 'Medical & Clinic', icon: '🏥' },
  { id: 'academic', label: 'Academic & Dean', icon: '🎓' },
  { id: 'hostel', label: 'Hostel & Housing', icon: '🏠' },
  { id: 'services', label: 'IT & Services', icon: '💻' },
];

const INITIAL_CONTACT_FORM = {
  name: '',
  role: '',
  phone: '',
  category: 'academic',
  location: 'Newton Block',
  email: '',
  hours: '09:00 AM - 05:00 PM',
  emoji: '📞',
};

export default function ContactsSection({ setActiveTab, currentUser = null }) {
  const toast = useToast();
  const dispatch = useDispatch();
  const [activeView, setActiveView] = useState('directory'); // 'directory' | 'inquiry'

  const {
    contacts,
    favorites,
    searchQuery,
    selectedCategory,
    sortOption,
    showOnlyOnDuty,
  } = useSelector((state) => state.contacts);

  // Local search input debounced into Redux to keep typing snappy
  const [searchInput, setSearchInput] = useState(searchQuery);
  const debouncedSearch = useDebounce(searchInput, 150);

  useEffect(() => {
    dispatch(setSearchQuery(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  // Selected contact for Details Modal
  const [selectedContactModal, setSelectedContactModal] = useState(null);

  // Add / Edit Contact Modal State (CRUD Form)
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingContactId, setEditingContactId] = useState(null);
  const [contactFormData, setContactFormData] = useState(INITIAL_CONTACT_FORM);
  const [formErrors, setFormErrors] = useState({});

  // Accessible confirmation dialog state
  const [confirmState, setConfirmState] = useState(null);

  // SOS Emergency Modal & Countdown State
  const [isSosModalOpen, setIsSosModalOpen] = useState(false);
  const [sosCountdown, setSosCountdown] = useState(ENV.SOS_COUNTDOWN_SECONDS);
  const [isSosDispatched, setIsSosDispatched] = useState(false);

  // SOS Countdown timer logic
  useEffect(() => {
    let timer = null;
    if (isSosModalOpen && !isSosDispatched) {
      if (sosCountdown > 0) {
        timer = setTimeout(() => setSosCountdown((c) => c - 1), 1000);
      } else {
        setIsSosDispatched(true);
        toast.error(
          '🚨 SOS Alert Dispatched! Security & Emergency Medical Unit notified with your campus location.'
        );
      }
    }
    return () => clearTimeout(timer);
  }, [isSosModalOpen, sosCountdown, isSosDispatched, toast]);

  const handleStartSos = useCallback(() => {
    setSosCountdown(ENV.SOS_COUNTDOWN_SECONDS);
    setIsSosDispatched(false);
    setIsSosModalOpen(true);
  }, []);

  const handleCancelSos = useCallback(() => {
    setIsSosModalOpen(false);
    setIsSosDispatched(false);
    toast.info('Emergency SOS broadcast cancelled.');
  }, [toast]);

  const handleDismissDispatchedSos = useCallback(() => {
    setIsSosModalOpen(false);
    setIsSosDispatched(false);
  }, []);

  const handleCloseAddEditModal = useCallback(() => {
    setIsAddEditModalOpen(false);
    setEditingContactId(null);
  }, []);

  const handleCloseDetailsModal = useCallback(() => {
    setSelectedContactModal(null);
  }, []);

  const handleCancelConfirm = useCallback(() => {
    setConfirmState(null);
  }, []);

  // Keep latest favorites in a ref so toggling one card does not invalidate handleToggleFavorite for all memoized siblings
  const favoritesRef = useRef(favorites);
  useEffect(() => {
    favoritesRef.current = favorites;
  }, [favorites]);

  const handleToggleFavorite = useCallback(
    (contactId, contactName) => {
      const isFav = favoritesRef.current.includes(contactId);
      dispatch(toggleFavoriteAction(contactId));
      if (isFav) {
        toast.info(`Removed ${contactName} from quick favorites.`);
      } else {
        toast.success(`Pinned ${contactName} to Quick Emergency Dial!`);
      }
    },
    [dispatch, toast]
  );

  const handleCopyPhone = useCallback(
    async (phone, name) => {
      let copied = false;
      try {
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(phone);
          copied = true;
        }
      } catch {
        copied = false;
      }

      if (!copied && typeof document !== 'undefined') {
        try {
          const textarea = document.createElement('textarea');
          textarea.value = phone;
          textarea.setAttribute('readonly', '');
          textarea.style.position = 'fixed';
          textarea.style.opacity = '0';
          document.body.appendChild(textarea);
          textarea.select();
          copied = typeof document.execCommand === 'function' && document.execCommand('copy');
          document.body.removeChild(textarea);
        } catch {
          copied = false;
        }
      }

      if (copied) {
        toast.success(`Copied phone number for ${name} to clipboard!`);
      } else {
        toast.error('Unable to copy automatically. Please copy the number manually.');
      }
    },
    [toast]
  );

  const handleDownloadVCard = useCallback(
    (contact) => {
      const vCardData = [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `FN:Campus - ${contact.name}`,
        `ORG:${ENV.CAMPUS_NAME};Emergency & Student Services`,
        `TITLE:${contact.role}`,
        `TEL;TYPE=WORK,VOICE:${contact.phone}`,
        `EMAIL:${contact.email || 'emergency@chitkara.edu.in'}`,
        `NOTE:Campus Location: ${contact.location || 'Main Campus'} | Hours: ${contact.hours || 'Office Hours'}`,
        'END:VCARD',
      ].join('\r\n');

      const blob = new Blob([vCardData], { type: 'text/vcard;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${contact.name.replace(/\s+/g, '_')}.vcf`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success(
        `Downloaded contact card for ${contact.name}! Open to add to phone contacts.`
      );
    },
    [toast]
  );

  const handleOpenCreateModal = useCallback(() => {
    setEditingContactId(null);
    setContactFormData(INITIAL_CONTACT_FORM);
    setFormErrors({});
    setIsAddEditModalOpen(true);
  }, []);

  const handleOpenEditModal = useCallback((contact) => {
    setEditingContactId(contact.id);
    setContactFormData({
      name: contact.name,
      role: contact.role,
      phone: contact.phone,
      category: contact.category || 'academic',
      location: contact.location || '',
      email: contact.email || '',
      hours: contact.hours || '09:00 AM - 05:00 PM',
      emoji: contact.emoji || '📞',
    });
    setFormErrors({});
    setIsAddEditModalOpen(true);
  }, []);

  const handleSaveContact = useCallback(
    (e) => {
      e.preventDefault();
      const errors = {};

      if (!contactFormData.name.trim()) {
        errors.name = 'Contact name or department title is required.';
      } else if (contactFormData.name.trim().length < 3) {
        errors.name = 'Name must be at least 3 characters.';
      }

      if (!contactFormData.phone.trim()) {
        errors.phone = 'Phone number is required.';
      } else if (contactFormData.phone.trim().length < 6) {
        errors.phone = 'Enter a valid phone number (minimum 6 digits).';
      }

      if (!contactFormData.role.trim()) {
        errors.role = 'Role or service description is required.';
      }

      if (
        contactFormData.email.trim() &&
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactFormData.email.trim())
      ) {
        errors.email = 'Please enter a valid email address.';
      }

      if (Object.keys(errors).length > 0) {
        setFormErrors(errors);
        toast.error('Please resolve the highlighted fields.');
        return;
      }

      const sanitizedPayload = {
        ...contactFormData,
        name: contactFormData.name.trim(),
        role: contactFormData.role.trim(),
        phone: contactFormData.phone.trim(),
        location: contactFormData.location.trim(),
        email: contactFormData.email.trim(),
        hours: contactFormData.hours.trim() || '09:00 AM - 05:00 PM',
      };

      if (editingContactId) {
        dispatch(updateContact({ id: editingContactId, updatedData: sanitizedPayload }));
        toast.success(`Updated "${sanitizedPayload.name}" via Redux Store!`);
      } else {
        dispatch(addContact(sanitizedPayload));
        toast.success(`Added "${sanitizedPayload.name}" to directory via Redux Store!`);
      }

      setIsAddEditModalOpen(false);
      setEditingContactId(null);
      setContactFormData(INITIAL_CONTACT_FORM);
      setFormErrors({});
    },
    [contactFormData, dispatch, editingContactId, toast]
  );

  const handleRequestDeleteContact = useCallback((contactId, contactName) => {
    setConfirmState({
      type: 'delete',
      contactId,
      contactName,
      title: '🗑️ Delete Campus Contact',
      message: `Are you sure you want to delete "${contactName}" from the emergency directory?`,
      confirmLabel: 'Delete Contact',
    });
  }, []);

  const handleRequestResetContacts = useCallback(() => {
    setConfirmState({
      type: 'reset',
      title: '🔄 Reset Contacts Directory',
      message:
        'Reset all contacts to the official university default directory? Custom contacts will be cleared.',
      confirmLabel: 'Reset Directory',
    });
  }, []);

  const handleConfirmAction = useCallback(() => {
    if (!confirmState) return;
    if (confirmState.type === 'delete') {
      dispatch(deleteContact(confirmState.contactId));
      if (selectedContactModal?.id === confirmState.contactId) {
        setSelectedContactModal(null);
      }
      toast.info(`Removed "${confirmState.contactName}" from Redux Store.`);
    } else if (confirmState.type === 'reset') {
      dispatch(resetContacts());
      setSelectedContactModal(null);
      toast.success('Directory reset to official university defaults via Redux.');
    }
    setConfirmState(null);
  }, [confirmState, dispatch, selectedContactModal, toast]);

  const handleResetAllFilters = useCallback(() => {
    setSearchInput('');
    dispatch(setSearchQuery(''));
    dispatch(setSelectedCategory('all'));
    dispatch(setShowOnlyOnDuty(false));
  }, [dispatch]);

  const favoritesSet = useMemo(() => new Set(favorites), [favorites]);

  // Memoize starred speed-dial contacts
  const starredContactsList = useMemo(
    () => contacts.filter((c) => favoritesSet.has(c.id)),
    [contacts, favoritesSet]
  );

  // Memoize filtered and sorted contacts
  const filteredAndSortedContacts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return contacts
      .filter((contact) => {
        const matchesSearch =
          !q ||
          (contact.name || '').toLowerCase().includes(q) ||
          (contact.role || '').toLowerCase().includes(q) ||
          (contact.phone || '').toLowerCase().includes(q) ||
          (contact.location || '').toLowerCase().includes(q);

        const matchesCategory =
          selectedCategory === 'all' || contact.category === selectedCategory;

        const is24x7 =
          contact.hours &&
          (contact.hours.includes('24') || contact.hours.toLowerCase().includes('call'));
        const matchesOnDuty = showOnlyOnDuty ? is24x7 : true;

        return matchesSearch && matchesCategory && matchesOnDuty;
      })
      .sort((a, b) => {
        const aFav = favoritesSet.has(a.id);
        const bFav = favoritesSet.has(b.id);
        if (aFav && !bFav) return -1;
        if (!aFav && bFav) return 1;

        if (sortOption === 'name-asc') return a.name.localeCompare(b.name);
        if (sortOption === 'name-desc') return b.name.localeCompare(a.name);
        return 0;
      });
  }, [contacts, searchQuery, selectedCategory, sortOption, showOnlyOnDuty, favoritesSet]);

  return (
    <div className="contacts-wrapper">
      {/* Top Banner: Emergency SOS Quick-Trigger Bar */}
      <div className="emergency-sos-banner glass-card">
        <div className="sos-banner-left">
          <span className="sos-pulse-icon" aria-hidden="true">🚨</span>
          <div>
            <h3 className="sos-banner-title">Campus 24/7 Rapid Response Network</h3>
            <p className="sos-banner-subtitle">
              Need immediate help? Trigger a 1-click emergency beacon to campus security and ambulance dispatch.
            </p>
          </div>
        </div>

        <div className="sos-banner-actions">
          <button
            type="button"
            className="btn-add-contact-top"
            onClick={handleOpenCreateModal}
          >
            ➕ Add Contact
          </button>
          <button
            type="button"
            className="btn-emergency-sos"
            onClick={handleStartSos}
          >
            ⚡ 1-Click Campus SOS
          </button>
        </div>
      </div>

      {/* View Switcher: Directory vs Helpdesk & Incident Inquiry Form */}
      <div className="view-switcher-container" role="tablist" aria-label="Contacts Views">
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'directory'}
          onClick={() => setActiveView('directory')}
          className={`view-switcher-btn ${activeView === 'directory' ? 'active' : ''}`}
        >
          📞 Emergency Directory
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeView === 'inquiry'}
          onClick={() => setActiveView('inquiry')}
          className={`view-switcher-btn ${activeView === 'inquiry' ? 'active' : ''}`}
        >
          📝 Helpdesk &amp; Incident Form
        </button>
      </div>

      {activeView === 'inquiry' ? (
        <ErrorBoundary>
          <Suspense fallback={<PageLoader label="Loading helpdesk inquiry form..." />}>
            <StudentInquiryForm currentUser={currentUser} />
          </Suspense>
        </ErrorBoundary>
      ) : (
        <>
          {/* Pinned Speed-Dial Favorites Shelf */}
          {starredContactsList.length > 0 && (
        <div className="speed-dial-shelf" aria-label="Pinned Emergency Speed-Dial">
          <div className="speed-dial-header">
            <span className="speed-dial-title">⭐ Pinned Emergency Speed-Dial</span>
            <span className="speed-dial-count">({starredContactsList.length} pinned)</span>
          </div>
          <div className="speed-dial-cards-row">
            {starredContactsList.map((contact) => (
              <SpeedDialChip
                key={contact.id}
                contact={contact}
                onCopyPhone={handleCopyPhone}
                onToggleFavorite={handleToggleFavorite}
              />
            ))}
          </div>
        </div>
      )}

      {/* Controls Bar: Search, Sort & CRUD Actions */}
      <div className="glass-card contacts-controls-bar">
        <div className="search-box contacts-search">
          <span className="search-icon" aria-hidden="true">🔍</span>
          <input
            type="text"
            className="search-input"
            aria-label="Search emergency contacts"
            placeholder="Search by department, role, phone, building..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
          {searchInput && (
            <button
              type="button"
              className="clear-search-btn"
              onClick={() => {
                setSearchInput('');
                dispatch(setSearchQuery(''));
              }}
              title="Clear search"
              aria-label="Clear contact search"
            >
              ✕
            </button>
          )}
        </div>

        <button
          type="button"
          aria-pressed={showOnlyOnDuty}
          className={`toggle-duty-btn ${showOnlyOnDuty ? 'active' : ''}`}
          onClick={() => dispatch(setShowOnlyOnDuty(!showOnlyOnDuty))}
          title="Filter by 24/7 on-call staff"
        >
          {showOnlyOnDuty ? '🟢 Only 24/7 Active' : '⚪ All Availability'}
        </button>

        <div className="sort-box">
          <label htmlFor="contacts-sort-select" className="sort-label">
            Sort By:
          </label>
          <select
            id="contacts-sort-select"
            className="sort-select"
            value={sortOption}
            onChange={(e) => dispatch(setSortOption(e.target.value))}
          >
            <option value="default">Default Priority</option>
            <option value="name-asc">Name (A → Z)</option>
            <option value="name-desc">Name (Z → A)</option>
          </select>
        </div>

        <button
          type="button"
          className="contact-action-btn btn-sm"
          onClick={handleRequestResetContacts}
          title="Reset directory to official university list"
        >
          🔄 Reset
        </button>
      </div>

      {/* Category Filter Pills */}
      <div className="category-tabs contact-category-pills">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            aria-pressed={selectedCategory === cat.id}
            className={`category-tab ${selectedCategory === cat.id ? 'active' : ''}`}
            onClick={() => dispatch(setSelectedCategory(cat.id))}
          >
            <span aria-hidden="true">{cat.icon}</span> {cat.label}
          </button>
        ))}
      </div>

      {/* Contacts Cards Grid */}
      {filteredAndSortedContacts.length > 0 ? (
        <div className="contact-grid">
          {filteredAndSortedContacts.map((contact) => (
            <ContactCard
              key={contact.id}
              contact={contact}
              isFavorite={favoritesSet.has(contact.id)}
              onEdit={handleOpenEditModal}
              onDelete={handleRequestDeleteContact}
              onToggleFavorite={handleToggleFavorite}
              onCopyPhone={handleCopyPhone}
              onDownloadVCard={handleDownloadVCard}
              onViewDetails={setSelectedContactModal}
            />
          ))}
        </div>
      ) : (
        <div className="glass-card empty-detail-state">
          <span className="empty-icon" aria-hidden="true">🔎</span>
          <h3>No Contacts Match Your Query</h3>
          <p>Try clearing search keywords, adding a new contact, or resetting directory.</p>
          <div className="empty-actions-row">
            <button type="button" className="btn-submit" onClick={handleOpenCreateModal}>
              ➕ Add New Contact
            </button>
            <button type="button" className="btn-retry" onClick={handleResetAllFilters}>
              Reset Filters
            </button>
          </div>
        </div>
      )}
        </>
      )}

      {/* MODAL 1: ADD / EDIT CONTACT MODAL */}
      <Modal
        isOpen={isAddEditModalOpen}
        onClose={handleCloseAddEditModal}
        title={
          editingContactId
            ? `✏️ Edit Contact: ${contactFormData.name}`
            : '➕ Add New Campus Contact'
        }
        footer={
          <div className="modal-actions-right">
            <button
              type="button"
              className="btn-secondary"
              onClick={handleCloseAddEditModal}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-submit"
              onClick={handleSaveContact}
            >
              {editingContactId ? 'Update Contact' : 'Save Contact'}
            </button>
          </div>
        }
      >
        <form onSubmit={handleSaveContact} noValidate className="add-contact-crud-form">
          <div className="form-grid-2">
            <InputField
              label="Contact / Department Name"
              required
              placeholder="e.g. AI Lab Coordinator or Warden Block C"
              value={contactFormData.name}
              error={formErrors.name}
              onChange={(e) => {
                setContactFormData({ ...contactFormData, name: e.target.value });
                if (formErrors.name) setFormErrors({ ...formErrors, name: '' });
              }}
            />

            <InputField
              label="Phone Number"
              required
              placeholder="e.g. +91 98765 43210 or Ext. 204"
              value={contactFormData.phone}
              error={formErrors.phone}
              onChange={(e) => {
                setContactFormData({ ...contactFormData, phone: e.target.value });
                if (formErrors.phone) setFormErrors({ ...formErrors, phone: '' });
              }}
            />
          </div>

          <div className="form-grid-2">
            <InputField
              label="Role / Designation"
              required
              placeholder="e.g. Hardware Support & Equipment Access"
              value={contactFormData.role}
              error={formErrors.role}
              onChange={(e) => {
                setContactFormData({ ...contactFormData, role: e.target.value });
                if (formErrors.role) setFormErrors({ ...formErrors, role: '' });
              }}
            />

            <SelectField
              label="Category"
              value={contactFormData.category}
              onChange={(e) =>
                setContactFormData({ ...contactFormData, category: e.target.value })
              }
              options={[
                { value: 'security', label: '👮 Security & Safety' },
                { value: 'medical', label: '🏥 Medical & Clinic' },
                { value: 'academic', label: '🎓 Academic & Dean' },
                { value: 'hostel', label: '🏠 Hostel & Housing' },
                { value: 'services', label: '💻 IT & Services' },
              ]}
            />
          </div>

          <div className="form-grid-2">
            <InputField
              label="Campus Location / Room"
              placeholder="e.g. Block MB, 5th Floor, Room 502"
              value={contactFormData.location}
              onChange={(e) =>
                setContactFormData({ ...contactFormData, location: e.target.value })
              }
            />

            <InputField
              label="Official Email"
              type="email"
              placeholder="e.g. staff.contact@chitkara.edu.in"
              value={contactFormData.email}
              error={formErrors.email}
              onChange={(e) => {
                setContactFormData({ ...contactFormData, email: e.target.value });
                if (formErrors.email) setFormErrors({ ...formErrors, email: '' });
              }}
            />
          </div>

          <div className="form-grid-2">
            <InputField
              label="Operational Hours"
              placeholder="e.g. 24 Hours / 7 Days or 09:00 AM - 05:00 PM"
              value={contactFormData.hours}
              onChange={(e) =>
                setContactFormData({ ...contactFormData, hours: e.target.value })
              }
            />

            <div className="form-field-group">
              <label className="form-field-label">Avatar Icon</label>
              <div className="emoji-picker-row">
                {EMOJI_OPTIONS.map((em) => (
                  <button
                    key={em}
                    type="button"
                    aria-label={`Select icon ${em}`}
                    className={`emoji-choice-btn ${contactFormData.emoji === em ? 'active' : ''}`}
                    onClick={() => setContactFormData({ ...contactFormData, emoji: em })}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </form>
      </Modal>

      {/* MODAL 2: Contact Details & Campus Navigation Modal */}
      {selectedContactModal && (
        <Modal
          isOpen={Boolean(selectedContactModal)}
          onClose={handleCloseDetailsModal}
          title={`Campus Contact: ${selectedContactModal.name}`}
          footer={
            <div className="modal-actions-space-between">
              <div className="modal-left-btns">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handleDownloadVCard(selectedContactModal)}
                >
                  📲 vCard (.vcf)
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => {
                    handleOpenEditModal(selectedContactModal);
                    setSelectedContactModal(null);
                  }}
                >
                  ✏️ Edit
                </button>
              </div>

              <div className="modal-actions-right">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleCloseDetailsModal}
                >
                  Close
                </button>
                <button
                  type="button"
                  className="btn-submit"
                  onClick={() => {
                    handleCopyPhone(selectedContactModal.phone, selectedContactModal.name);
                    setSelectedContactModal(null);
                  }}
                >
                  📞 Copy & Call
                </button>
              </div>
            </div>
          }
        >
          <div className="contact-modal-content">
            <div className="modal-hero-badge">
              <span className="modal-avatar" aria-hidden="true">
                {selectedContactModal.emoji}
              </span>
              <div>
                <h4>{selectedContactModal.name}</h4>
                <p className="modal-subtext">{selectedContactModal.role}</p>
              </div>
            </div>

            <div className="modal-info-list">
              <div className="info-row">
                <span className="info-key">📞 Phone:</span>
                <span className="info-val font-mono">{selectedContactModal.phone}</span>
              </div>
              <div className="info-row">
                <span className="info-key">📍 Building Location:</span>
                <span className="info-val">
                  {selectedContactModal.location || 'Main Administration'}
                </span>
              </div>
              <div className="info-row">
                <span className="info-key">✉️ Email:</span>
                <span className="info-val">
                  {selectedContactModal.email || 'campus.services@chitkara.edu.in'}
                </span>
              </div>
              <div className="info-row">
                <span className="info-key">🕒 Hours:</span>
                <span className="info-val">
                  {selectedContactModal.hours || '09:00 AM - 05:00 PM'}
                </span>
              </div>
            </div>

            {setActiveTab && (
              <div className="modal-map-navigation-cta">
                <p>Need visual walking directions to this building?</p>
                <button
                  type="button"
                  className="btn-view-on-map"
                  onClick={() => {
                    setSelectedContactModal(null);
                    setActiveTab('guidemap');
                  }}
                >
                  🗺️ Open in Campus Visual Map
                </button>
              </div>
            )}

            <div className="modal-callout-box">
              <strong>Emergency Instruction:</strong> For urgent medical or security incidents after hours, dial extension directly or notify your hostel floor warden immediately.
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL 3: 1-Click Campus SOS Alert Countdown Modal */}
      {isSosModalOpen && (
        <Modal
          isOpen={isSosModalOpen}
          onClose={isSosDispatched ? handleDismissDispatchedSos : handleCancelSos}
          title="🚨 Emergency SOS Dispatch"
          footer={
            <div className="modal-actions-right">
              {!isSosDispatched ? (
                <button type="button" className="btn-secondary" onClick={handleCancelSos}>
                  Cancel Countdown
                </button>
              ) : (
                <button
                  type="button"
                  className="btn-submit"
                  onClick={handleDismissDispatchedSos}
                >
                  Close & Await Dispatcher
                </button>
              )}
            </div>
          }
        >
          <div className="sos-modal-content">
            {!isSosDispatched ? (
              <div className="sos-countdown-view">
                <div className="sos-countdown-circle">{sosCountdown}</div>
                <h4 className="sos-countdown-warning">
                  Broadcasting Emergency Beacon in {sosCountdown} seconds
                </h4>
                <p className="sos-countdown-desc">
                  This will transmit an urgent distress beacon with your student profile to Campus Security Patrol, Medical Clinic, and Chief Proctor.
                </p>
                <button
                  type="button"
                  className="btn-cancel-sos-big"
                  onClick={handleCancelSos}
                >
                  🛑 False Alarm — Cancel Beacon
                </button>
              </div>
            ) : (
              <div className="sos-dispatched-view">
                <span className="sos-dispatched-icon" aria-hidden="true">🚨</span>
                <h4>Emergency Response Team Dispatched</h4>
                <p>
                  Security Unit 1 and Clinic Patrol have received your beacon. Stay in your current location or move to the nearest lit corridor.
                </p>
                <div className="sos-contact-reminder">
                  Direct Police Extension: <strong>+91 95011 05718</strong>
                </div>
              </div>
            )}
          </div>
        </Modal>
      )}

      {/* MODAL 4: Accessible Confirmation Dialog */}
      <ConfirmModal
        isOpen={Boolean(confirmState)}
        title={confirmState?.title}
        message={confirmState?.message}
        confirmLabel={confirmState?.confirmLabel}
        onConfirm={handleConfirmAction}
        onCancel={handleCancelConfirm}
      />
    </div>
  );
}
