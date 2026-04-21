const mongoose = require('mongoose');

const adminActivitySchema = new mongoose.Schema({
  admin: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  action: {
    type: String,
    required: true,
    enum: [
      'LOGIN',
      'LOGOUT',
      'CREATE_USER',
      'UPDATE_USER',
      'DELETE_USER',
      'UPDATE_USER_ROLE',
      'VIEW_USERS',
      'CREATE_BOOKING',
      'UPDATE_BOOKING',
      'DELETE_BOOKING',
      'VIEW_BOOKINGS',
      'UPDATE_SETTINGS',
      'SYSTEM_BACKUP',
      'SYSTEM_RESTORE',
      'EXPORT_DATA',
      'IMPORT_DATA',
      'BLOCK_USER',
      'UNBLOCK_USER',
      'RESET_PASSWORD',
      'VIEW_SENSITIVE_DATA',
      'MODIFY_PERMISSIONS',
      'SYSTEM_SHUTDOWN',
      'MAINTENANCE_MODE',
      'SECURITY_BREACH',
      'FAILED_LOGIN',
      'PASSWORD_CHANGE'
    ]
  },
  resource: {
    type: String,
    required: true
  },
  resourceId: {
    type: mongoose.Schema.Types.ObjectId,
    required: false
  },
  details: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  },
  ipAddress: {
    type: String,
    required: true
  },
  userAgent: {
    type: String,
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  severity: {
    type: String,
    enum: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
    default: 'LOW'
  },
  success: {
    type: Boolean,
    default: true
  },
  errorMessage: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

// Indexes for performance
adminActivitySchema.index({ admin: 1, timestamp: -1 });
adminActivitySchema.index({ action: 1, timestamp: -1 });
adminActivitySchema.index({ severity: 1, timestamp: -1 });
adminActivitySchema.index({ timestamp: -1 });

module.exports = mongoose.model('AdminActivity', adminActivitySchema);
