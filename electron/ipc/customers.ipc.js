const { createHandler } = require('./index');

function registerHandlers(ipcMain, services) {
  const { database } = services;

  // Create customer
  ipcMain.handle('customers:createCustomer', createHandler(async (customerData) => {
    const {
      first_name, last_name, company_name, phone, email,
      address_line1, address_line2, city, postal_code, country,
      date_of_birth, gender, credit_limit, payment_terms,
      discount_percentage, notes
    } = customerData;

    // Generate customer code
    const count = database.get('SELECT COUNT(*) as count FROM customers').count;
    const code = `CUST-${String(count + 1).padStart(6, '0')}`;

    const result = database.run(
      `INSERT INTO customers (
        code, first_name, last_name, company_name, phone, email,
        address_line1, address_line2, city, postal_code, country,
        date_of_birth, gender, credit_limit, payment_terms,
        discount_percentage, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        code, first_name, last_name, company_name, phone, email,
        address_line1, address_line2, city, postal_code, country,
        date_of_birth, gender, credit_limit || 0, payment_terms || 0,
        discount_percentage || 0, notes
      ]
    );

    return {
      id: result.lastInsertRowid,
      code,
      first_name,
      last_name,
      company_name,
      phone,
      email,
      is_active: 1
    };
  }));

  // Get customer
  ipcMain.handle('customers:getCustomer', createHandler(async (customerId) => {
    const customer = database.get('SELECT * FROM customers WHERE id = ?', [customerId]);

    if (!customer) {
      throw new Error('Customer not found');
    }

    // Get customer statistics
    const stats = database.get(
      `SELECT
         COUNT(*) as total_orders,
         COALESCE(SUM(total_amount), 0) as total_spent,
         COALESCE(SUM(CASE WHEN status = 'paid' THEN total_amount ELSE 0 END), 0) as total_paid,
         MAX(invoice_date) as last_order_date
       FROM invoices
       WHERE customer_id = ? AND status != 'void'`,
      [customerId]
    );

    return {
      ...customer,
      stats
    };
  }));

  // Update customer
  ipcMain.handle('customers:updateCustomer', createHandler(async (customerId, customerData) => {
    const {
      first_name, last_name, company_name, phone, email,
      address_line1, address_line2, city, postal_code, country,
      date_of_birth, gender, credit_limit, payment_terms,
      discount_percentage, is_active, notes
    } = customerData;

    database.run(
      `UPDATE customers SET
        first_name = ?, last_name = ?, company_name = ?, phone = ?, email = ?,
        address_line1 = ?, address_line2 = ?, city = ?, postal_code = ?, country = ?,
        date_of_birth = ?, gender = ?, credit_limit = ?, payment_terms = ?,
        discount_percentage = ?, is_active = ?, notes = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        first_name, last_name, company_name, phone, email,
        address_line1, address_line2, city, postal_code, country,
        date_of_birth, gender, credit_limit, payment_terms,
        discount_percentage, is_active, notes, customerId
      ]
    );

    return database.get('SELECT * FROM customers WHERE id = ?', [customerId]);
  }));

  // Delete customer
  ipcMain.handle('customers:deleteCustomer', createHandler(async (customerId) => {
    // Check if customer has invoices
    const invoiceCount = database.get(
      'SELECT COUNT(*) as count FROM invoices WHERE customer_id = ?',
      [customerId]
    ).count;

    if (invoiceCount > 0) {
      // Soft delete if has invoices
      database.run(
        'UPDATE customers SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [customerId]
      );
    } else {
      // Hard delete if no invoices
      database.run('DELETE FROM customers WHERE id = ?', [customerId]);
    }

    return { success: true };
  }));

  // Get all customers with filters
  ipcMain.handle('customers:getAllCustomers', createHandler(async (filters = {}) => {
    const {
      is_active = 1,
      search,
      limit = 100,
      offset = 0
    } = filters;

    let query = `
      SELECT c.*,
             (SELECT COUNT(*) FROM invoices WHERE customer_id = c.id AND status != 'void') as total_orders,
             (SELECT COALESCE(SUM(total_amount), 0) FROM invoices WHERE customer_id = c.id AND status != 'void') as total_spent
      FROM customers c
      WHERE c.is_active = ?
    `;

    const params = [is_active];

    if (search) {
      query += ' AND (c.first_name LIKE ? OR c.last_name LIKE ? OR c.company_name LIKE ? OR c.phone LIKE ? OR c.email LIKE ? OR c.code LIKE ?)';
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam, searchParam, searchParam, searchParam);
    }

    query += ' ORDER BY c.first_name, c.last_name LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return database.all(query, params);
  }));

  // Search customers
  ipcMain.handle('customers:searchCustomers', createHandler(async (query) => {
    return database.all(
      `SELECT c.*,
              CASE
                WHEN c.company_name IS NOT NULL AND c.company_name != '' THEN c.company_name
                ELSE c.first_name || ' ' || COALESCE(c.last_name, '')
              END as display_name
       FROM customers c
       WHERE c.is_active = 1 AND (
         c.first_name LIKE ? OR c.last_name LIKE ? OR c.company_name LIKE ?
         OR c.phone LIKE ? OR c.email LIKE ? OR c.code LIKE ?
       )
       ORDER BY display_name
       LIMIT 20`,
      [`%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`, `%${query}%`]
    );
  }));

  // Get customer purchase history
  ipcMain.handle('customers:getCustomerHistory', createHandler(async (customerId) => {
    return database.all(
      `SELECT i.*, u.full_name as cashier_name
       FROM invoices i
       LEFT JOIN users u ON i.user_id = u.id
       WHERE i.customer_id = ? AND i.status != 'void'
       ORDER BY i.invoice_date DESC
       LIMIT 50`,
      [customerId]
    );
  }));

  // Update loyalty points
  ipcMain.handle('customers:updateLoyaltyPoints', createHandler(async (customerId, points) => {
    database.run(
      'UPDATE customers SET loyalty_points = loyalty_points + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [points, customerId]
    );

    const customer = database.get('SELECT id, first_name, last_name, loyalty_points FROM customers WHERE id = ?', [customerId]);
    return customer;
  }));

  console.log('Customers IPC handlers registered');
}

module.exports = { registerHandlers };