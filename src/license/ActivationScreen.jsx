import React from 'react'
import { useTranslation } from 'react-i18next'

const ActivationScreen = ({ onActivated }) => {
  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            {t('license.activatingLicense')}
          </h1>
          <p className="text-gray-600 mb-6">
            Please enter your license key to activate the software
          </p>
          <div className="space-y-4">
            <input
              type="text"
              placeholder="License Key"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pos-blue focus:border-transparent"
            />
            <button
              onClick={() => onActivated?.()}
              className="w-full bg-pos-blue text-white py-2 px-4 rounded-lg hover:bg-pos-blue/90"
            >
              Activate License
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ActivationScreen