const { createHandler } = require('./index');

function registerHandlers(ipcMain, services) {
  const { database } = services;

  // Create product
  ipcMain.handle('inventory:createProduct', createHandler(async (productData) => {
    const {
      name, sku, barcode, description, category_id, unit, cost_price,
      selling_price, tax_rate, min_stock_level, max_stock_level,
      is_service, has_variants, image_path, notes
    } = productData;

    // Generate SKU if not provided
    let finalSku = sku;
    if (!finalSku) {
      const count = database.get('SELECT COUNT(*) as count FROM products').count;
      finalSku = `PRD-${String(count + 1).padStart(6, '0')}`;
    }

    const transaction = database.transaction(() => {
      // Insert product
      const result = database.run(
        `INSERT INTO products (
          name, sku, barcode, description, category_id, unit, cost_price,
          selling_price, tax_rate, min_stock_level, max_stock_level,
          is_service, has_variants, image_path, notes
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          name, finalSku, barcode, description, category_id, unit,
          cost_price, selling_price, tax_rate, min_stock_level,
          max_stock_level, is_service || 0, has_variants || 0,
          image_path, notes
        ]
      );

      const productId = result.lastInsertRowid;

      // Create inventory record if not a service
      if (!is_service) {
        database.run(
          'INSERT INTO inventory (product_id, current_stock) VALUES (?, 0)',
          [productId]
        );
      }

      return productId;
    });

    const productId = transaction();

    // Return created product
    return database.get(
      `SELECT p.*, c.name as category_name, i.current_stock, i.available_stock
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN inventory i ON p.id = i.product_id
       WHERE p.id = ?`,
      [productId]
    );
  }));

  // Get product
  ipcMain.handle('inventory:getProduct', createHandler(async (productId) => {
    const product = database.get(
      `SELECT p.*, c.name as category_name, i.current_stock, i.reserved_stock, i.available_stock
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN inventory i ON p.id = i.product_id
       WHERE p.id = ?`,
      [productId]
    );

    if (!product) {
      throw new Error('Product not found');
    }

    return product;
  }));

  // Update product
  ipcMain.handle('inventory:updateProduct', createHandler(async (productId, productData) => {
    const {
      name, sku, barcode, description, category_id, unit, cost_price,
      selling_price, tax_rate, min_stock_level, max_stock_level,
      is_active, is_service, has_variants, image_path, notes
    } = productData;

    database.run(
      `UPDATE products SET
        name = ?, sku = ?, barcode = ?, description = ?, category_id = ?,
        unit = ?, cost_price = ?, selling_price = ?, tax_rate = ?,
        min_stock_level = ?, max_stock_level = ?, is_active = ?,
        is_service = ?, has_variants = ?, image_path = ?, notes = ?,
        updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        name, sku, barcode, description, category_id, unit, cost_price,
        selling_price, tax_rate, min_stock_level, max_stock_level,
        is_active, is_service, has_variants, image_path, notes, productId
      ]
    );

    // Return updated product
    return database.get(
      `SELECT p.*, c.name as category_name, i.current_stock, i.available_stock
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN inventory i ON p.id = i.product_id
       WHERE p.id = ?`,
      [productId]
    );
  }));

  // Delete product
  ipcMain.handle('inventory:deleteProduct', createHandler(async (productId) => {
    // Soft delete - set is_active to 0
    database.run(
      'UPDATE products SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [productId]
    );

    return { success: true };
  }));

  // Get all products with filters
  ipcMain.handle('inventory:getAllProducts', createHandler(async (filters = {}) => {
    const {
      category_id,
      is_active = 1,
      is_service,
      low_stock_only,
      search,
      limit = 100,
      offset = 0
    } = filters;

    let query = `
      SELECT p.*, c.name as category_name, i.current_stock, i.available_stock,
             CASE WHEN i.current_stock <= p.min_stock_level AND p.is_service = 0 THEN 1 ELSE 0 END as is_low_stock
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN inventory i ON p.id = i.product_id
      WHERE p.is_active = ?
    `;

    const params = [is_active];

    if (category_id) {
      query += ' AND p.category_id = ?';
      params.push(category_id);
    }

    if (is_service !== undefined) {
      query += ' AND p.is_service = ?';
      params.push(is_service);
    }

    if (low_stock_only) {
      query += ' AND i.current_stock <= p.min_stock_level AND p.is_service = 0';
    }

    if (search) {
      query += ' AND (p.name LIKE ? OR p.sku LIKE ? OR p.barcode LIKE ?)';
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY p.name LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return database.all(query, params);
  }));

  // Search products
  ipcMain.handle('inventory:searchProducts', createHandler(async (query) => {
    return database.all(
      `SELECT p.*, c.name as category_name, i.current_stock, i.available_stock
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN inventory i ON p.id = i.product_id
       WHERE p.is_active = 1 AND (p.name LIKE ? OR p.sku LIKE ? OR p.barcode LIKE ?)
       ORDER BY p.name
       LIMIT 50`,
      [`%${query}%`, `%${query}%`, `%${query}%`]
    );
  }));

  // Adjust stock
  ipcMain.handle('inventory:adjustStock', createHandler(async (adjustmentData) => {
    const { product_id, quantity, movement_type, reason, user_id, unit_cost } = adjustmentData;

    const transaction = database.transaction(() => {
      // Add stock movement record
      database.run(
        `INSERT INTO stock_movements (
          product_id, movement_type, quantity, reason, user_id, unit_cost, reference_type
        ) VALUES (?, ?, ?, ?, ?, ?, 'adjustment')`,
        [product_id, movement_type, quantity, reason, user_id, unit_cost]
      );

      // Update current stock
      const stockChange = movement_type === 'in' ? quantity : -quantity;
      database.run(
        'UPDATE inventory SET current_stock = current_stock + ?, updated_at = CURRENT_TIMESTAMP WHERE product_id = ?',
        [stockChange, product_id]
      );

      // Check for low stock and emit warning if needed
      const updatedInventory = database.get(
        `SELECT i.current_stock, p.min_stock_level, p.name
         FROM inventory i
         JOIN products p ON i.product_id = p.id
         WHERE i.product_id = ?`,
        [product_id]
      );

      if (updatedInventory.current_stock <= updatedInventory.min_stock_level) {
        // In a real app, you'd emit an event here for low stock alert
        console.log(`Low stock alert: ${updatedInventory.name}`);
      }
    });

    transaction();

    return { success: true };
  }));

  // Get stock movements
  ipcMain.handle('inventory:getStockMovements', createHandler(async (productId) => {
    return database.all(
      `SELECT sm.*, u.full_name as user_name
       FROM stock_movements sm
       LEFT JOIN users u ON sm.user_id = u.id
       WHERE sm.product_id = ?
       ORDER BY sm.created_at DESC
       LIMIT 100`,
      [productId]
    );
  }));

  // Get low stock items
  ipcMain.handle('inventory:getLowStockItems', createHandler(async () => {
    return database.all(
      `SELECT p.*, c.name as category_name, i.current_stock, i.available_stock
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       JOIN inventory i ON p.id = i.product_id
       WHERE p.is_active = 1 AND p.is_service = 0 AND i.current_stock <= p.min_stock_level
       ORDER BY (i.current_stock / NULLIF(p.min_stock_level, 0)) ASC`
    );
  }));

  // Create category
  ipcMain.handle('inventory:createCategory', createHandler(async (categoryData) => {
    const { name, description, parent_id, display_order } = categoryData;

    const result = database.run(
      'INSERT INTO categories (name, description, parent_id, display_order) VALUES (?, ?, ?, ?)',
      [name, description, parent_id, display_order || 0]
    );

    return {
      id: result.lastInsertRowid,
      name,
      description,
      parent_id,
      display_order: display_order || 0,
      is_active: 1
    };
  }));

  // Get all categories
  ipcMain.handle('inventory:getAllCategories', createHandler(async () => {
    return database.all(
      `SELECT c.*, pc.name as parent_name,
              (SELECT COUNT(*) FROM products WHERE category_id = c.id AND is_active = 1) as product_count
       FROM categories c
       LEFT JOIN categories pc ON c.parent_id = pc.id
       WHERE c.is_active = 1
       ORDER BY c.display_order, c.name`
    );
  }));

  // Update category
  ipcMain.handle('inventory:updateCategory', createHandler(async (categoryId, categoryData) => {
    const { name, description, parent_id, is_active, display_order } = categoryData;

    database.run(
      `UPDATE categories SET
        name = ?, description = ?, parent_id = ?, is_active = ?, display_order = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [name, description, parent_id, is_active, display_order, categoryId]
    );

    return database.get('SELECT * FROM categories WHERE id = ?', [categoryId]);
  }));

  // Delete category
  ipcMain.handle('inventory:deleteCategory', createHandler(async (categoryId) => {
    // Check if category has products
    const productCount = database.get(
      'SELECT COUNT(*) as count FROM products WHERE category_id = ? AND is_active = 1',
      [categoryId]
    ).count;

    if (productCount > 0) {
      throw new Error('Cannot delete category with active products');
    }

    // Check if category has subcategories
    const subcategoryCount = database.get(
      'SELECT COUNT(*) as count FROM categories WHERE parent_id = ? AND is_active = 1',
      [categoryId]
    ).count;

    if (subcategoryCount > 0) {
      throw new Error('Cannot delete category with subcategories');
    }

    // Soft delete
    database.run(
      'UPDATE categories SET is_active = 0, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [categoryId]
    );

    return { success: true };
  }));

  console.log('Inventory IPC handlers registered');
}

module.exports = { registerHandlers };