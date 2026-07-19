/**
 * Unified theme/design system for the care-navigator app.
 * Centralized color schemes for event types, urgency levels, and status badges.
 */

export const THEME = {
  // Event Type Colors
  eventTypes: {
    consultation: {
      bg: 'bg-blue-100',
      border: 'border-blue-300',
      text: 'text-blue-700',
      label: 'Consultation',
    },
    prescription: {
      bg: 'bg-green-100',
      border: 'border-green-300',
      text: 'text-green-700',
      label: 'Prescription',
    },
    test: {
      bg: 'bg-purple-100',
      border: 'border-purple-300',
      text: 'text-purple-700',
      label: 'Test',
    },
    follow_up: {
      bg: 'bg-orange-100',
      border: 'border-orange-300',
      text: 'text-orange-700',
      label: 'Follow-up',
    },
    diagnosis: {
      bg: 'bg-red-100',
      border: 'border-red-300',
      text: 'text-red-700',
      label: 'Diagnosis',
    },
    'Hospital Admission': {
      bg: 'bg-red-100',
      border: 'border-red-300',
      text: 'text-red-700',
      label: 'Hospital Admission',
    },
    'Cardiology Consultation': {
      bg: 'bg-blue-100',
      border: 'border-blue-300',
      text: 'text-blue-700',
      label: 'Cardiology Consultation',
    },
    'Endocrinology Consultation': {
      bg: 'bg-indigo-100',
      border: 'border-indigo-300',
      text: 'text-indigo-700',
      label: 'Endocrinology Consultation',
    },
    'Chest X-Ray': {
      bg: 'bg-purple-100',
      border: 'border-purple-300',
      text: 'text-purple-700',
      label: 'Chest X-Ray',
    },
    'Follow-up Visit': {
      bg: 'bg-orange-100',
      border: 'border-orange-300',
      text: 'text-orange-700',
      label: 'Follow-up Visit',
    },
    'Asthma Review': {
      bg: 'bg-green-100',
      border: 'border-green-300',
      text: 'text-green-700',
      label: 'Asthma Review',
    },
    'Allergy Testing': {
      bg: 'bg-purple-100',
      border: 'border-purple-300',
      text: 'text-purple-700',
      label: 'Allergy Testing',
    },
    default: {
      bg: 'bg-gray-100',
      border: 'border-gray-300',
      text: 'text-gray-700',
      label: 'Event',
    },
  },

  // Appointment Status Colors
  appointmentStatus: {
    pending: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-800',
      label: 'Pending',
    },
    completed: {
      bg: 'bg-green-100',
      text: 'text-green-800',
      label: 'Completed',
    },
    missed: {
      bg: 'bg-red-100',
      text: 'text-red-800',
      label: 'Missed',
    },
    scheduled: {
      bg: 'bg-blue-100',
      text: 'text-blue-800',
      label: 'Scheduled',
    },
  },

  // Urgency Levels
  urgency: {
    critical: {
      bg: 'bg-red-100',
      text: 'text-red-700',
      border: 'border-red-300',
      label: 'Critical',
    },
    high: {
      bg: 'bg-orange-100',
      text: 'text-orange-700',
      border: 'border-orange-300',
      label: 'High',
    },
    medium: {
      bg: 'bg-yellow-100',
      text: 'text-yellow-700',
      border: 'border-yellow-300',
      label: 'Medium',
    },
    low: {
      bg: 'bg-green-100',
      text: 'text-green-700',
      border: 'border-green-300',
      label: 'Low',
    },
  },

  // Button Colors
  buttons: {
    primary: 'bg-blue-600 hover:bg-blue-700 text-white',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
    success: 'bg-green-600 hover:bg-green-700 text-white',
  },
};

/**
 * Get event type config by event type name
 */
export function getEventTypeConfig(eventType) {
  return THEME.eventTypes[eventType] || THEME.eventTypes.default;
}

/**
 * Get appointment status config by status name
 */
export function getAppointmentStatusConfig(status) {
  return THEME.appointmentStatus[status] || THEME.appointmentStatus.pending;
}

/**
 * Get urgency config by urgency level
 */
export function getUrgencyConfig(urgency) {
  return THEME.urgency[urgency] || THEME.urgency.low;
}
