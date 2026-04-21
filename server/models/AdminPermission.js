const mongoose = require('mongoose');

const adminPermissionSchema = new mongoose.Schema({
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  permissions: {
    users: {
      create: { type: Boolean, default: true },
      read: { type: Boolean, default: true },
      update: { type: Boolean, default: true },
      delete: { type: Boolean, default: false },
      changeRole: { type: Boolean, default: false },
      block: { type: Boolean, default: false },
      resetPassword: { type: Boolean, default: false },
      viewSensitive: { type: Boolean, default: false }
    },
    bookings: {
      create: { type: Boolean, default: false },
      read: { type: Boolean, default: true },
      update: { type: Boolean, default: true },
      delete: { type: Boolean, default: false },
      approve: { type: Boolean, default: false },
      reject: { type: Boolean, default: false },
      refund: { type: Boolean, default: false },
      viewFinancial: { type: Boolean, default: false }
    },
    meetings: {
      create: { type: Boolean, default: false },
      read: { type: Boolean, default: true },
      update: { type: Boolean, default: true },
      delete: { type: Boolean, default: false },
      join: { type: Boolean, default: false },
      record: { type: Boolean, default: false },
      viewPrivate: { type: Boolean, default: false }
    },
    system: {
      settings: { type: Boolean, default: false },
      backup: { type: Boolean, default: false },
      restore: { type: Boolean, default: false },
      maintenance: { type: Boolean, default: false },
      shutdown: { type: Boolean, default: false },
      logs: { type: Boolean, default: true },
      analytics: { type: Boolean, default: true },
      export: { type: Boolean, default: false },
      import: { type: Boolean, default: false }
    },
    security: {
      viewLogs: { type: Boolean, default: true },
      blockIP: { type: Boolean, default: false },
      monitorSessions: { type: Boolean, default: true },
      forceLogout: { type: Boolean, default: false },
      viewAudit: { type: Boolean, default: true },
      managePermissions: { type: Boolean, default: false }
    },
    content: {
      moderate: { type: Boolean, default: false },
      delete: { type: Boolean, default: false },
      approve: { type: Boolean, default: false },
      viewReports: { type: Boolean, default: true }
    }
  },
  restrictions: {
    maxUsersPerDay: { type: Number, default: null },
    maxBookingsPerDay: { type: Number, default: null },
    allowedIPs: [{ type: String }],
    blockedIPs: [{ type: String }],
    workingHours: {
      start: { type: String, default: '00:00' },
      end: { type: String, default: '23:59' },
      timezone: { type: String, default: 'UTC' }
    },
    sessionTimeout: { type: Number, default: 24 }, // hours
    require2FA: { type: Boolean, default: false }
  },
  lastModified: {
    type: Date,
    default: Date.now
  },
  modifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true
});

// Static method to get default permissions for super admin
adminPermissionSchema.statics.getDefaultPermissions = function() {
  return {
    users: {
      create: true,
      read: true,
      update: true,
      delete: true,
      changeRole: true,
      block: true,
      resetPassword: true,
      viewSensitive: true
    },
    bookings: {
      create: true,
      read: true,
      update: true,
      delete: true,
      approve: true,
      reject: true,
      refund: true,
      viewFinancial: true
    },
    meetings: {
      create: true,
      read: true,
      update: true,
      delete: true,
      join: true,
      record: true,
      viewPrivate: true
    },
    system: {
      settings: true,
      backup: true,
      restore: true,
      maintenance: true,
      shutdown: true,
      logs: true,
      analytics: true,
      export: true,
      import: true
    },
    security: {
      viewLogs: true,
      blockIP: true,
      monitorSessions: true,
      forceLogout: true,
      viewAudit: true,
      managePermissions: true
    },
    content: {
      moderate: true,
      delete: true,
      approve: true,
      viewReports: true
    }
  };
};

module.exports = mongoose.model('AdminPermission', adminPermissionSchema);
