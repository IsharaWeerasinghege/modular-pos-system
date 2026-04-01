// Placeholder updater service
class UpdaterService {
  checkForUpdates() {
    console.log('Checking for updates');
    return { updateAvailable: false };
  }
}

module.exports = new UpdaterService();