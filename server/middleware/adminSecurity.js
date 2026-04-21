const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Admin = require('../models/Admin');
const AdminActivity = require('../models/AdminActivity');
const AdminPermission = require('../models/AdminPermission');
const rateLimit = require('express-rate-limit');

// Rate limiting for admin actions
const adminRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many admin requests, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
});

// Enhanced admin authentication middleware
const adminAuth = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    
    // Check if token is from Admin model (new) or User model (legacy)
    let user = null;
    let isAdminAccount = false;
    
    if (decoded.isAdmin) {
      // New Admin model
      user = await Admin.findById(decoded.userId);
      isAdminAccount = true;
    } else {
      // Legacy: check User model for admin role
      user = await User.findById(decoded.userId);
      if (user && user.role === 'admin') {
        isAdminAccount = true;
      }
    }
    
    if (!user || !isAdminAccount) {
      await logAdminActivity(null, 'FAILED_LOGIN', 'ADMIN_ACCESS', null, {
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        error: 'Invalid admin credentials'
      }, req.ip, req.get('User-Agent'), 'HIGH', false);
      
      return res.status(403).json({ message: 'Admin access required' });
    }

    // Check if admin is blocked or deactivated
    if (user.isBlocked || (user.isActive === false)) {
      return res.status(403).json({ message: 'Admin account is blocked or deactivated' });
    }

    // Load or generate permissions
    let permissions = null;
    if (decoded.isAdmin) {
      // For the new Admin model, try to find a dedicated permission document
      permissions = await AdminPermission.findOne({ admin: user._id });
      
      if (!permissions) {
        // If no permission doc exists for the new Admin model, generate full permissions
        // as the Admin model has its own simple permissions field
        permissions = { 
          permissions: AdminPermission.getDefaultPermissions(),
          restrictions: { sessionTimeout: 24 }
        };
      }
    } else {
      // Legacy User model admin MUST have a permission document
      permissions = await AdminPermission.findOne({ admin: user._id });
      if (!permissions) {
        return res.status(403).json({ message: 'Admin permissions not configured' });
      }
    }

    // Attach user and permissions to request
    req.user = user;
    req.adminPermissions = permissions;
    req.isAdminAccount = isAdminAccount;
    next();
  } catch (error) {
    console.error('Admin auth error:', error);
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: 'Invalid token' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Token expired' });
    }
    return res.status(500).json({ message: 'Authentication error' });
  }
};

// Permission checking middleware
const checkPermission = (category, action) => {
  return async (req, res, next) => {
    try {
      if (!req.adminPermissions) {
        return res.status(403).json({ message: 'Admin permissions required' });
      }

      const hasPermission = req.adminPermissions.permissions[category]?.[action];
      
      if (!hasPermission) {
        // Log permission denied
        await logAdminActivity(req.user._id, 'PERMISSION_DENIED', `${category}_${action}`, null, {
          ip: req.ip,
          userAgent: req.get('User-Agent'),
          attemptedAction: `${category}.${action}`
        }, req.ip, req.get('User-Agent'), 'MEDIUM', false);
        
        return res.status(403).json({ 
          message: `Insufficient permissions for ${category}.${action}` 
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      res.status(500).json({ message: 'Permission check failed' });
    }
  };
};

// Activity logging function
const logAdminActivity = async (adminId, action, resource, resourceId, details, ipAddress, userAgent, severity = 'LOW', success = true, errorMessage = null) => {
  try {
    const activity = new AdminActivity({
      admin: adminId,
      action,
      resource,
      resourceId,
      details,
      ipAddress,
      userAgent,
      severity,
      success,
      errorMessage
    });
    
    await activity.save();
    
    // Check for critical security events
    if (severity === 'CRITICAL' || action === 'FAILED_LOGIN') {
      // Send security alert (implement email/SMS notification)
      console.log('🚨 CRITICAL ADMIN ACTIVITY:', { action, adminId, ipAddress, details });
    }
    
  } catch (error) {
    console.error('Failed to log admin activity:', error);
  }
};

// Session monitoring middleware
const monitorAdminSession = async (req, res, next) => {
  try {
    if (!req.user || req.user.role !== 'admin') {
      return next();
    }

    // Check session timeout
    const permissions = req.adminPermissions;
    const sessionTimeout = permissions.restrictions.sessionTimeout || 24; // hours
    const lastActivity = req.user.lastSeen || new Date();
    const now = new Date();
    
    const hoursSinceLastActivity = (now - lastActivity) / (1000 * 60 * 60);
    
    if (hoursSinceLastActivity > sessionTimeout) {
      await logAdminActivity(req.user._id, 'SESSION_TIMEOUT', 'ADMIN_SESSION', null, {
        sessionTimeout,
        hoursSinceLastActivity
      }, req.ip, req.get('User-Agent'), 'MEDIUM', false);
      
      return res.status(401).json({ message: 'Admin session expired' });
    }

    // Update last activity
    await User.findByIdAndUpdate(req.user._id, { lastSeen: now });
    
    next();
  } catch (error) {
    console.error('Session monitoring error:', error);
    next();
  }
};

// Security headers middleware
const securityHeaders = (req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN'); // Changed from DENY to SAMEORIGIN
  res.setHeader('X-XSS-Protection', '1; mode=block');
  // Only set Strict-Transport-Security if in production
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Relaxed CSP for development and cross-origin frontend
  res.setHeader('Content-Security-Policy', "default-src 'self' http://localhost:3000 http://127.0.0.1:3000; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: http://localhost:3000; connect-src 'self' http://localhost:3000 http://localhost:5000 ws://localhost:5000;");
  
  next();
};

// IP blocking middleware
const checkBlockedIPs = async (req, res, next) => {
  try {
    const blockedIPs = await AdminPermission.distinct('restrictions.blockedIPs');
    
    if (blockedIPs.includes(req.ip)) {
      await logAdminActivity(null, 'BLOCKED_IP_ACCESS', 'ADMIN_PANEL', null, {
        blockedIP: req.ip
      }, req.ip, req.get('User-Agent'), 'HIGH', false);
      
      return res.status(403).json({ message: 'Access blocked from this IP' });
    }
    
    next();
  } catch (error) {
    console.error('IP blocking check error:', error);
    next();
  }
};

module.exports = {
  adminAuth,
  checkPermission,
  logAdminActivity,
  monitorAdminSession,
  securityHeaders,
  checkBlockedIPs,
  adminRateLimit
};
