const crypto = require('crypto');
const os = require('os');

class HardwareService {
  getHardwareFingerprint() {
    try {
      // Get system info
      const cpuInfo = os.cpus()[0].model;
      const platform = os.platform();
      const arch = os.arch();
      const hostname = os.hostname();
      
      // Create fingerprint from hardware info
      const fingerprint = crypto.createHash('sha256')
        .update(cpuInfo + platform + arch + hostname)
        .digest('hex');
      
      return fingerprint;
    } catch (error) {
      console.error('Failed to generate hardware fingerprint:', error);
      return 'fallback-fingerprint';
    }
  }

  getSystemInfo() {
    return {
      platform: os.platform(),
      arch: os.arch(),
      hostname: os.hostname(),
      totalMemory: os.totalmem(),
      freeMemory: os.freemem(),
      uptime: os.uptime()
    };
  }
}

module.exports = new HardwareService();