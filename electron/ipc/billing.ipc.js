const { createHandler } = require('./index');

function registerHandlers(ipcMain, services) {
  const { database } = services;

  // Create invoice
  ipcMain.handle('billing:createInvoice', createHandler(async (invoiceData) => {
    const {
      customer_id,
      user_id,
      items,
      subtotal,
      discount_amount,
      discount_percentage,
      tax_amount,
      total_amount,
      payment_method,
      payment_reference,
      notes,
      table_number,
      order_type
    } = invoiceData;

    // Generate invoice number
    const currentDate = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const lastInvoice = database.get(
      'SELECT invoice_number FROM invoices WHERE invoice_number LIKE ? ORDER BY id DESC LIMIT 1',
      [`INV-${currentDate}-%`]
    );

    let sequenceNumber = 1;
    if (lastInvoice) {
      const lastSequence = parseInt(lastInvoice.invoice_number.split('-').pop());
      sequenceNumber = lastSequence + 1;
    }

    const invoice_number = `INV-${currentDate}-${sequenceNumber.toString().padStart(4, '0')}`;

    // Create invoice in transaction
    const transaction = database.transaction(() => {
      // Insert invoice
      const invoiceResult = database.run(
        `INSERT INTO invoices (
          invoice_number, customer_id, user_id, subtotal, discount_amount,
          discount_percentage, tax_amount, total_amount, payment_method,
          payment_reference, notes, table_number, order_type, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
        [
          invoice_number, customer_id, user_id, subtotal, discount_amount,
          discount_percentage, tax_amount, total_amount, payment_method,
          payment_reference, notes, table_number, order_type
        ]
      );

      const invoiceId = invoiceResult.lastInsertRowid;

      // Insert invoice items
      for (const item of items) {
        database.run(
          `INSERT INTO invoice_items (
            invoice_id, product_id, product_name, sku, quantity,
            unit_price, discount_amount, tax_rate, tax_amount,
            line_total, cost_price
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            invoiceId, item.product_id, item.product_name, item.sku,
            item.quantity, item.unit_price, item.discount_amount || 0,
            item.tax_rate || 0, item.tax_amount || 0, item.line_total,
            item.cost_price
          ]
        );

        // Update inventory if not a service item
        const product = database.get('SELECT is_service FROM products WHERE id = ?', [item.product_id]);
        if (!product?.is_service) {
          // Add stock movement
          database.run(
            `INSERT INTO stock_movements (
              product_id, movement_type, quantity, reference_type,
              reference_id, user_id
            ) VALUES (?, 'out', ?, 'invoice', ?, ?)`,
            [item.product_id, item.quantity, invoiceId, user_id]
          );

          // Update current stock
          database.run(
            'UPDATE inventory SET current_stock = current_stock - ? WHERE product_id = ?',
            [item.quantity, item.product_id]
          );
        }
      }

      return invoiceId;
    });

    const invoiceId = transaction();

    // Return created invoice
    return database.get(
      `SELECT i.*, c.first_name, c.last_name
       FROM invoices i
       LEFT JOIN customers c ON i.customer_id = c.id
       WHERE i.id = ?`,
      [invoiceId]
    );
  }));

  // Get invoice
  ipcMain.handle('billing:getInvoice', createHandler(async (invoiceId) => {
    const invoice = database.get(
      `SELECT i.*, c.first_name, c.last_name, c.phone, c.email,
              u.full_name as cashier_name
       FROM invoices i
       LEFT JOIN customers c ON i.customer_id = c.id
       LEFT JOIN users u ON i.user_id = u.id
       WHERE i.id = ?`,
      [invoiceId]
    );

    if (!invoice) {
      throw new Error('Invoice not found');
    }

    // Get invoice items
    const items = database.all(
      `SELECT ii.*, p.barcode
       FROM invoice_items ii
       LEFT JOIN products p ON ii.product_id = p.id
       WHERE ii.invoice_id = ? AND ii.is_void = 0`,
      [invoiceId]
    );

    return {
      ...invoice,
      items
    };
  }));

  // Update invoice
  ipcMain.handle('billing:updateInvoice', createHandler(async (invoiceId, invoiceData) => {
    const { status, paid_amount, payment_method, payment_reference, notes } = invoiceData;

    database.run(
      `UPDATE invoices
       SET status = ?, paid_amount = ?, payment_method = ?, payment_reference = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [status, paid_amount, payment_method, payment_reference, notes, invoiceId]
    );

    return database.get('SELECT * FROM invoices WHERE id = ?', [invoiceId]);
  }));

  // Delete/Void invoice
  ipcMain.handle('billing:deleteInvoice', createHandler(async (invoiceId) => {
    // Void the invoice instead of deleting
    database.run(
      'UPDATE invoices SET status = "void", updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [invoiceId]
    );

    return { success: true };
  }));

  // Get all invoices with filters
  ipcMain.handle('billing:getAllInvoices', createHandler(async (filters = {}) => {
    const {
      startDate,
      endDate,
      status,
      customer_id,
      user_id,
      limit = 100,
      offset = 0
    } = filters;

    let query = `
      SELECT i.*, c.first_name, c.last_name, u.full_name as cashier_name
      FROM invoices i
      LEFT JOIN customers c ON i.customer_id = c.id
      LEFT JOIN users u ON i.user_id = u.id
      WHERE 1 = 1
    `;

    const params = [];

    if (startDate) {
      query += ' AND DATE(i.invoice_date) >= ?';
      params.push(startDate);
    }

    if (endDate) {
      query += ' AND DATE(i.invoice_date) <= ?';
      params.push(endDate);
    }

    if (status) {
      query += ' AND i.status = ?';
      params.push(status);
    }

    if (customer_id) {
      query += ' AND i.customer_id = ?';
      params.push(customer_id);
    }

    if (user_id) {
      query += ' AND i.user_id = ?';
      params.push(user_id);
    }

    query += ' ORDER BY i.created_at DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return database.all(query, params);
  }));

  // Hold invoice
  ipcMain.handle('billing:holdInvoice', createHandler(async (invoiceData) => {
    const { user_id, items, customer_id, notes, table_number } = invoiceData;

    const holdResult = database.run(
      'INSERT INTO invoices (user_id, customer_id, notes, table_number, is_held, status) VALUES (?, ?, ?, ?, 1, "held")',
      [user_id, customer_id, notes, table_number]
    );

    const holdId = holdResult.lastInsertRowid;

    // Insert held items (without affecting inventory)
    for (const item of items) {
      database.run(
        `INSERT INTO invoice_items (
          invoice_id, product_id, product_name, sku, quantity, unit_price, line_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [holdId, item.product_id, item.product_name, item.sku, item.quantity, item.unit_price, item.line_total]
      );
    }

    return { id: holdId, invoice_number: `HOLD-${holdId}` };
  }));

  // Get held invoices
  ipcMain.handle('billing:getHeldInvoices', createHandler(async () => {
    return database.all(
      `SELECT i.*, COUNT(ii.id) as item_count
       FROM invoices i
       LEFT JOIN invoice_items ii ON i.id = ii.invoice_id
       WHERE i.is_held = 1 AND i.status = "held"
       GROUP BY i.id
       ORDER BY i.created_at DESC`
    );
  }));

  // Resume held invoice
  ipcMain.handle('billing:resumeInvoice', createHandler(async (holdId) => {
    const holdInvoice = database.get('SELECT * FROM invoices WHERE id = ? AND is_held = 1', [holdId]);
    if (!holdInvoice) {
      throw new Error('Held invoice not found');
    }

    const items = database.all(
      'SELECT * FROM invoice_items WHERE invoice_id = ?',
      [holdId]
    );

    return {
      invoice: holdInvoice,
      items
    };
  }));

  // Void invoice
  ipcMain.handle('billing:voidInvoice', createHandler(async (invoiceId, reason) => {
    database.run(
      'UPDATE invoices SET status = "void", notes = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [reason, invoiceId]
    );

    return { success: true };
  }));

  // Process payment
  ipcMain.handle('billing:processPayment', createHandler(async (paymentData) => {
    const { invoice_id, amount, payment_method, payment_reference } = paymentData;

    // Update invoice payment
    database.run(
      `UPDATE invoices
       SET paid_amount = paid_amount + ?, payment_method = ?, payment_reference = ?,
           status = CASE WHEN paid_amount + ? >= total_amount THEN 'paid' ELSE 'partial' END,
           updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [amount, payment_method, payment_reference, amount, invoice_id]
    );

    return { success: true };
  }));

  // Get today's sales
  ipcMain.handle('billing:getTodaysSales', createHandler(async () => {
    return database.get(
      `SELECT
         COUNT(*) as total_invoices,
         COALESCE(SUM(total_amount), 0) as total_sales,
         COALESCE(SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END), 0) as paid_sales,
         COALESCE(SUM(CASE WHEN payment_method = 'cash' THEN total_amount ELSE 0 END), 0) as cash_sales,
         COALESCE(SUM(CASE WHEN payment_method = 'card' THEN total_amount ELSE 0 END), 0) as card_sales
       FROM invoices
       WHERE DATE(created_at) = DATE('now') AND status != 'void'`
    );
  }));

  // Search invoices
  ipcMain.handle('billing:searchInvoices', createHandler(async (query) => {
    return database.all(
      `SELECT i.*, c.first_name, c.last_name
       FROM invoices i
       LEFT JOIN customers c ON i.customer_id = c.id
       WHERE i.invoice_number LIKE ? OR c.first_name LIKE ? OR c.last_name LIKE ? OR c.phone LIKE ?
       ORDER BY i.created_at DESC
       LIMIT 50`,
      [`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`]
    );
  }));

  console.log('Billing IPC handlers registered');
}

module.exports = { registerHandlers };