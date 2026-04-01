import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'

const SetupWizard = ({ onComplete }) => {
  const { t } = useTranslation()
  const [currentStep, setCurrentStep] = useState(1)
  const totalSteps = 5

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1)
    } else {
      // Finish setup
      onComplete?.()
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 text-center">
            {t('setup.welcome')}
          </h1>
          <p className="text-gray-600 text-center mt-2">
            {t('setup.step')} {currentStep} {t('setup.of')} {totalSteps}
          </p>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-4">
            <div
              className="bg-pos-blue h-2 rounded-full transition-all"
              style={{ width: `${(currentStep / totalSteps) * 100}%` }}
            />
          </div>
        </div>

        <div className="mb-8">
          {currentStep === 1 && (
            <div className="text-center">
              <h2 className="text-xl font-semibold mb-4">{t('setup.welcome')}</h2>
              <p className="text-gray-600">{t('setup.welcomeMessage')}</p>
            </div>
          )}
          {currentStep === 2 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">{t('setup.businessDetails')}</h2>
              <div className="space-y-4">
                <input type="text" placeholder="Business Name" className="w-full px-4 py-2 border rounded-lg" />
                <input type="text" placeholder="Business Address" className="w-full px-4 py-2 border rounded-lg" />
                <input type="tel" placeholder="Phone Number" className="w-full px-4 py-2 border rounded-lg" />
              </div>
            </div>
          )}
          {currentStep === 3 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">{t('setup.chooseLanguage')}</h2>
              <div className="grid grid-cols-3 gap-4">
                <div className="border rounded-lg p-4 text-center cursor-pointer hover:bg-gray-50">
                  <div className="text-2xl mb-2">🇺🇸</div>
                  <div>English</div>
                </div>
                <div className="border rounded-lg p-4 text-center cursor-pointer hover:bg-gray-50">
                  <div className="text-2xl mb-2">🇱🇰</div>
                  <div>සිංහල</div>
                </div>
                <div className="border rounded-lg p-4 text-center cursor-pointer hover:bg-gray-50">
                  <div className="text-2xl mb-2">🇱🇰</div>
                  <div>தமிழ்</div>
                </div>
              </div>
            </div>
          )}
          {currentStep === 4 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">{t('setup.createAdmin')}</h2>
              <div className="space-y-4">
                <input type="text" placeholder="Username" className="w-full px-4 py-2 border rounded-lg" />
                <input type="password" placeholder="Password" className="w-full px-4 py-2 border rounded-lg" />
                <input type="password" placeholder="Confirm Password" className="w-full px-4 py-2 border rounded-lg" />
              </div>
            </div>
          )}
          {currentStep === 5 && (
            <div className="text-center">
              <h2 className="text-xl font-semibold mb-4">{t('setup.testPrinter')}</h2>
              <p className="text-gray-600 mb-4">Test your printer configuration</p>
              <button className="bg-pos-blue text-white px-6 py-2 rounded-lg hover:bg-pos-blue/90">
                {t('settings.testPrint')}
              </button>
            </div>
          )}
        </div>

        <div className="flex justify-between">
          <button
            onClick={prevStep}
            disabled={currentStep === 1}
            className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {t('common.back')}
          </button>
          <button
            onClick={nextStep}
            className="px-6 py-2 bg-pos-blue text-white rounded-lg hover:bg-pos-blue/90"
          >
            {currentStep === totalSteps ? t('setup.finish') : t('setup.next')}
          </button>
        </div>
      </div>
    </div>
  )
}

export default SetupWizard