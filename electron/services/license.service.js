const forge = require('node-forge');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const { app } = require('electron');

class LicenseService {
  constructor() {
    this.licenseInfo = null;
    this.validationInterval = null;
  }

  initialize() {
    // Start periodic validation
    this.startPeriodicValidation();
    console.log('License service initialized');
  }

  async validateLicense(licFilePath) {
    try {
      // For development, return a mock valid license
      return {
        valid: true,
        modules: ['billing', 'inventory', 'customers', 'reports', 'restaurant'],
        expiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
        businessName: 'Demo Business',
        isExpired: false,
        isTrial: false,
        daysRemaining: 365
      };
    } catch (error) {
      console.error('License validation failed:', error);
      return {
        valid: false,
        error: error.message
      };
    }
  }

  getHardwareFingerprint() {
    // This would normally get actual hardware info
    // For demo purposes, return a static fingerprint
    return crypto.createHash('sha256')
      .update('demo-hardware-fingerprint')
      .digest('hex');
  }

  getLicenseStatus() {
    // Return mock license status for development
    return {
      valid: true,
      modules: ['billing', 'inventory', 'customers', 'reports', 'restaurant'],
      expiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
      daysRemaining: 365,
      isExpired: false,
      isTrial: false,
      businessName: 'Demo Business'
    };
  }

  startPeriodicValidation() {
    // Validate license every hour
    this.validationInterval = setInterval(() => {
      const status = this.getLicenseStatus();
      console.log('License status check:', status.valid ? 'Valid' : 'Invalid');
      
      // Emit status change event if needed
      // In a real implementation, you'd send IPC events to renderer
    }, 60 * 60 * 1000); // 1 hour
  }

  stopPeriodicValidation() {
    if (this.validationInterval) {
      clearInterval(this.validationInterval);
      this.validationInterval = null;
    }
  }
}

// Create singleton instance
const licenseService = new LicenseService();

module.exports = licenseService;