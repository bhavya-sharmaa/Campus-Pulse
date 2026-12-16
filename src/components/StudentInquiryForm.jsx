import React, { useState, useRef, useEffect, useCallback } from 'react';
import { InputField, SelectField, TextareaField } from './ui/FormField';
import { useToast } from '../context/useToast';
import { readJsonStorage, writeJsonStorage, removeStorageKeys } from '../utils/storage';

const TICKETS_STORAGE_KEY = 'campuspulse_inquiry_tickets_v1';

const createInitialForm = (currentUser) => ({
  fullName: currentUser?.fullName || '',
  rollNo: currentUser?.rollNumber || '',
  phone: '',
  category: 'general',
  urgency: 'normal',
  message: '',
});

const CATEGORY_LABELS = {
  security: 'Campus Security',
  medical: 'Medical Emergency',
  academic: 'Academic & Timetable',
  hostel: 'Hostel Maintenance',
  general: 'General Inquiry',
};

export default function StudentInquiryForm({ currentUser = null }) {
  const toast = useToast();
  const [formData, setFormData] = useState(() => createInitialForm(currentUser));
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedTickets, setSubmittedTickets] = useState(() => {
    const stored = readJsonStorage(
      typeof window !== 'undefined' ? window.localStorage : null,
      TICKETS_STORAGE_KEY,
      []
    );
    return Array.isArray(stored) ? stored : [];
  });

  const submitTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (submitTimerRef.current) {
        clearTimeout(submitTimerRef.current);
      }
    };
  }, []);

  // Validation logic
  const validateField = useCallback((name, value) => {
    switch (name) {
      case 'fullName':
        if (!value.trim()) return 'Full name is required.';
        if (value.trim().length < 3) return 'Name must be at least 3 characters.';
        if (!/^[a-zA-Z\s.]+$/.test(value)) return 'Name should only contain letters and spaces.';
        return '';

      case 'rollNo':
        if (!value.trim()) return 'Student Roll/ID is required.';
        if (value.trim().length < 6) return 'Enter a valid Roll Number (min 6 characters).';
        return '';

      case 'phone':
        if (!value.trim()) return 'Mobile number is required for dispatch callbacks.';
        if (!/^[6-9]\d{9}$/.test(value.replace(/[\s-]/g, ''))) {
          return 'Please enter a valid 10-digit Indian phone number (starting with 6-9).';
        }
        return '';

      case 'message':
        if (!value.trim()) return 'Please describe your inquiry or emergency incident.';
        if (value.trim().length < 10) return 'Message must be at least 10 characters long.';
        return '';

      default:
        return '';
    }
  }, []);

  const handleChange = useCallback(
    (e) => {
      const { name, value } = e.target;
      setFormData((prev) => ({ ...prev, [name]: value }));

      if (touched[name]) {
        const errorMsg = validateField(name, value);
        setErrors((prev) => ({ ...prev, [name]: errorMsg }));
      }
    },
    [touched, validateField]
  );

  const handleBlur = useCallback(
    (e) => {
      const { name, value } = e.target;
      setTouched((prev) => ({ ...prev, [name]: true }));
      const errorMsg = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: errorMsg }));
    },
    [validateField]
  );

  const handleReset = useCallback(() => {
    setFormData(createInitialForm(currentUser));
    setErrors({});
    setTouched({});
  }, [currentUser]);

  const handleClearTickets = useCallback(() => {
    setSubmittedTickets([]);
    removeStorageKeys(
      typeof window !== 'undefined' ? window.localStorage : null,
      [TICKETS_STORAGE_KEY]
    );
    toast.info('Cleared submitted inquiry history.');
  }, [toast]);

  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (isSubmitting) return;

      const newErrors = {};
      Object.keys(formData).forEach((key) => {
        const err = validateField(key, formData[key]);
        if (err) newErrors[key] = err;
      });

      setErrors(newErrors);
      setTouched({
        fullName: true,
        rollNo: true,
        phone: true,
        category: true,
        urgency: true,
        message: true,
      });

      if (Object.keys(newErrors).length > 0) {
        toast.error('Please fix the highlighted errors before submitting.');
        return;
      }

      setIsSubmitting(true);

      submitTimerRef.current = setTimeout(() => {
        const ticketId = `CP-${Math.floor(1000 + Math.random() * 9000)}`;
        const newTicket = {
          id: ticketId,
          fullName: formData.fullName.trim(),
          rollNo: formData.rollNo.trim(),
          phone: formData.phone.replace(/[\s-]/g, ''),
          category: formData.category,
          urgency: formData.urgency,
          message: formData.message.trim(),
          submittedAt: new Date().toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          }),
        };

        setSubmittedTickets((prev) => {
          const updated = [newTicket, ...prev].slice(0, 5);
          writeJsonStorage(
            typeof window !== 'undefined' ? window.localStorage : null,
            TICKETS_STORAGE_KEY,
            updated
          );
          return updated;
        });

        toast.success(
          `Inquiry ticket #${ticketId} submitted! Dispatch office will call within 15 mins.`
        );
        setFormData(createInitialForm(currentUser));
        setErrors({});
        setTouched({});
        setIsSubmitting(false);
      }, 450);
    },
    [currentUser, formData, isSubmitting, toast, validateField]
  );

  return (
    <div className="inquiry-section-stack">
      <div className="glass-card form-container-card">
        <div className="form-card-header">
          <h3 className="form-heading">📝 Student Helpdesk &amp; Emergency Incident Dispatch</h3>
          <p className="form-subheading">
            Directly reach university administration, campus security, or hostel wardens with official priority routing.
          </p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="styled-inquiry-form">
          <div className="form-grid-2">
            <InputField
              label="Full Name"
              name="fullName"
              placeholder="e.g. Aryan Sharma"
              required
              value={formData.fullName}
              error={touched.fullName ? errors.fullName : ''}
              onChange={handleChange}
              onBlur={handleBlur}
            />

            <InputField
              label="Student Roll No / ID"
              name="rollNo"
              placeholder="e.g. 2510993368"
              required
              value={formData.rollNo}
              error={touched.rollNo ? errors.rollNo : ''}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          </div>

          <div className="form-grid-2">
            <InputField
              label="Contact Mobile"
              name="phone"
              type="tel"
              placeholder="e.g. 9876543210"
              required
              value={formData.phone}
              error={touched.phone ? errors.phone : ''}
              helperText="10 digits without +91 prefix"
              onChange={handleChange}
              onBlur={handleBlur}
            />

            <SelectField
              label="Department / Routing Category"
              name="category"
              required
              value={formData.category}
              onChange={handleChange}
              options={[
                { value: 'security', label: 'Campus Security & Gate Clearance' },
                { value: 'medical', label: 'Medical Emergency & First Aid' },
                { value: 'academic', label: 'Academic Dean & Timetable Dispute' },
                { value: 'hostel', label: 'Hostel Maintenance & Electrical' },
                { value: 'general', label: 'General Student Inquiry' },
              ]}
            />
          </div>

          <div className="form-grid-1">
            <SelectField
              label="Urgency Severity Level"
              name="urgency"
              value={formData.urgency}
              onChange={handleChange}
              options={[
                { value: 'normal', label: '🟢 Standard (Resolved within 24 hours)' },
                { value: 'high', label: '🟡 High Priority (Requires same-day response)' },
                { value: 'critical', label: '🔴 Critical Emergency (Immediate on-campus dispatch)' },
              ]}
            />

            <TextareaField
              label="Incident Details / Request Description"
              name="message"
              rows={4}
              required
              placeholder="Provide specific details, building block (e.g. MB-502), or nature of your request..."
              value={formData.message}
              error={touched.message ? errors.message : ''}
              helperText={`${formData.message.trim().length} characters (minimum 10 required)`}
              onChange={handleChange}
              onBlur={handleBlur}
            />
          </div>

          <div className="form-actions-bar">
            <button
              type="button"
              className="btn-secondary"
              onClick={handleReset}
              disabled={isSubmitting}
            >
              Clear Form
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-submit"
            >
              {isSubmitting ? 'Submitting Ticket...' : '🚀 Submit Official Inquiry'}
            </button>
          </div>
        </form>
      </div>

      {submittedTickets.length > 0 && (
        <section className="glass-card form-container-card submitted-tickets-card" aria-label="Recent Submitted Inquiries">
          <div className="submitted-tickets-header">
            <div>
              <h4 className="submitted-tickets-title">📋 Recent Submitted Inquiries</h4>
              <p className="submitted-tickets-sub">
                Saved locally so you can reference your dispatch ticket numbers.
              </p>
            </div>
            <button
              type="button"
              className="contact-action-btn btn-sm"
              onClick={handleClearTickets}
            >
              Clear History
            </button>
          </div>

          <div className="submitted-tickets-list">
            {submittedTickets.map((ticket) => (
              <div key={ticket.id} className="submitted-ticket-item">
                <div className="submitted-ticket-top">
                  <span className="font-mono ticket-id-badge">#{ticket.id}</span>
                  <span className="ticket-meta-pill">
                    {CATEGORY_LABELS[ticket.category] || ticket.category}
                  </span>
                  <span className={`ticket-urgency-pill urgency-${ticket.urgency}`}>
                    {ticket.urgency.toUpperCase()}
                  </span>
                  <span className="ticket-time">{ticket.submittedAt}</span>
                </div>
                <p className="submitted-ticket-msg">{ticket.message}</p>
                <div className="submitted-ticket-footer">
                  <span>{ticket.fullName} ({ticket.rollNo})</span>
                  <span className="font-mono">{ticket.phone}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
