import React from 'react'
import { useTranslation } from 'react-i18next'

const ReportsScreen = () => {
  const { t } = useTranslation()

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('reports.reports')}</h1>
      </div>
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center py-12">
          <h3 className="text-lg font-medium text-gray-900 mb-2">Reports & Analytics</h3>
          <p className="text-gray-600">Reporting features will be implemented here.</p>
        </div>
      </div>
    </div>
  )
}

export default ReportsScreen