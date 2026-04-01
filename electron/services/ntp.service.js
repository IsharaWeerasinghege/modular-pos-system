// Placeholder NTP service
class NtpService {
  checkTime() {
    console.log('Checking NTP time');
    return { timeDifference: 0, isAccurate: true };
  }
}

module.exports = new NtpService();