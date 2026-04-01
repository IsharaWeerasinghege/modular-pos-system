// Placeholder printer service
class PrinterService {
  async printReceipt(receiptData) {
    console.log('Printing receipt:', receiptData);
    return { success: true };
  }

  async testPrint() {
    console.log('Test print');
    return { success: true };
  }
}

module.exports = new PrinterService();