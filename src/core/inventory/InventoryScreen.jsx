import React from 'react'
import { useTranslation } from 'react-i18next'

const InventoryScreen = () => {
  const { t } = useTranslation()

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {t('inventory.products')}
        </h1>
        <p className="text-gray-600">
          Manage your product inventory and stock levels
        </p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Inventory Management
          </h3>
          <p className="text-gray-600">
            This is the inventory screen placeholder. Product management features will be implemented here.
          </p>
          <div className="mt-4 flex justify-center space-x-4">
            <button className="bg-pos-green text-white px-4 py-2 rounded-lg hover:bg-pos-green/90">
              {t('inventory.addProduct')}
            </button>
            <button className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300">
              {t('inventory.adjustStock')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default InventoryScreen