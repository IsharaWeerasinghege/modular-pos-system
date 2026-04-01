import React from 'react'
import { useTranslation } from 'react-i18next'

const BillingScreen = () => {
  const { t } = useTranslation()

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">
          {t('billing.newInvoice')}
        </h1>
        <p className="text-gray-600">
          Create and manage invoices for your customers
        </p>
      </div>

      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Billing Module
          </h3>
          <p className="text-gray-600">
            This is the billing screen placeholder. The full billing interface will be implemented here.
          </p>
          <div className="mt-4 flex justify-center space-x-4">
            <button className="bg-pos-blue text-white px-4 py-2 rounded-lg hover:bg-pos-blue/90">
              {t('billing.newInvoice')}
            </button>
            <button className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg hover:bg-gray-300">
              {t('billing.holdInvoice')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BillingScreen