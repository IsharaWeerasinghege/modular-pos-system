import React from 'react'
import { Globe, Settings, Bell, Printer, Database, Users, Shield } from 'lucide-react'
import { useI18n, useLanguageForm } from '../../shared/hooks/useI18n'

const SettingsScreen = () => {
  const { t, formatCurrency } = useI18n()
  const { languageOptions, currentLanguage, changeLanguage, isChangingLanguage } = useLanguageForm()

  const handleLanguageChange = async (newLanguage) => {
    const success = await changeLanguage(newLanguage)
    if (success) {
      // Show success message (you can integrate with toast notifications)
      console.log(`Language changed to ${newLanguage}`)
    }
  }

  const settingSections = [
    {
      id: 'general',
      title: t('settings.general'),
      icon: Settings,
      items: [
        {
          label: t('settings.businessName'),
          value: 'Demo Business',
          type: 'text',
          key: 'business_name'
        },
        {
          label: t('settings.businessAddress'),
          value: '123 Main Street, Colombo, Sri Lanka',
          type: 'textarea',
          key: 'business_address'
        },
        {
          label: t('settings.currency'),
          value: 'LKR',
          type: 'select',
          key: 'currency',
          options: [
            { value: 'LKR', label: 'Sri Lankan Rupee (LKR)' },
            { value: 'USD', label: 'US Dollar (USD)' },
            { value: 'EUR', label: 'Euro (EUR)' }
          ]
        }
      ]
    },
    {
      id: 'localization',
      title: t('settings.localization'),
      icon: Globe,
      items: [
        {
          label: t('settings.language'),
          value: currentLanguage,
          type: 'language-select',
          key: 'language'
        },
        {
          label: t('settings.dateFormat'),
          value: 'DD/MM/YYYY',
          type: 'select',
          key: 'date_format',
          options: [
            { value: 'DD/MM/YYYY', label: 'DD/MM/YYYY (31/12/2024)' },
            { value: 'MM/DD/YYYY', label: 'MM/DD/YYYY (12/31/2024)' },
            { value: 'YYYY-MM-DD', label: 'YYYY-MM-DD (2024-12-31)' }
          ]
        },
        {
          label: t('settings.timeFormat'),
          value: '24',
          type: 'select',
          key: 'time_format',
          options: [
            { value: '24', label: '24-hour format (15:30)' },
            { value: '12', label: '12-hour format (3:30 PM)' }
          ]
        }
      ]
    },
    {
      id: 'billing',
      title: t('settings.billing'),
      icon: Database,
      items: [
        {
          label: t('settings.taxRate'),
          value: '0',
          type: 'number',
          key: 'tax_rate',
          suffix: '%'
        },
        {
          label: t('settings.taxLabel'),
          value: 'VAT',
          type: 'text',
          key: 'tax_label'
        },
        {
          label: t('settings.receiptFooter'),
          value: 'Thank you for your business!',
          type: 'textarea',
          key: 'receipt_footer'
        }
      ]
    }
  ]

  return (
    <div className="max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">{t('settings.settings')}</h1>
        <p className="text-gray-600 mt-1">
          Manage your system preferences and configuration
        </p>
      </div>

      <div className="space-y-6">
        {settingSections.map((section) => {
          const IconComponent = section.icon

          return (
            <div key={section.id} className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <div className="flex items-center space-x-3">
                  <IconComponent className="w-5 h-5 text-pos-blue" />
                  <h2 className="text-lg font-medium text-gray-900">{section.title}</h2>
                </div>
              </div>

              <div className="p-6">
                <div className="space-y-6">
                  {section.items.map((item) => (
                    <div key={item.key} className="flex items-start justify-between">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          {item.label}
                        </label>

                        {item.type === 'language-select' && (
                          <div className="relative">
                            <select
                              value={currentLanguage}
                              onChange={(e) => handleLanguageChange(e.target.value)}
                              disabled={isChangingLanguage}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pos-blue focus:border-transparent disabled:opacity-50"
                            >
                              {languageOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                  {option.flag} {option.label} ({option.name})
                                </option>
                              ))}
                            </select>
                            {isChangingLanguage && (
                              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                                <div className="w-4 h-4 border-2 border-gray-300 border-t-pos-blue rounded-full animate-spin"></div>
                              </div>
                            )}
                          </div>
                        )}

                        {item.type === 'text' && (
                          <input
                            type="text"
                            defaultValue={item.value}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pos-blue focus:border-transparent"
                            placeholder={item.label}
                          />
                        )}

                        {item.type === 'textarea' && (
                          <textarea
                            rows={3}
                            defaultValue={item.value}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pos-blue focus:border-transparent resize-none"
                            placeholder={item.label}
                          />
                        )}

                        {item.type === 'number' && (
                          <div className="relative">
                            <input
                              type="number"
                              defaultValue={item.value}
                              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pos-blue focus:border-transparent"
                              placeholder="0"
                              min="0"
                              step="0.01"
                            />
                            {item.suffix && (
                              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                                {item.suffix}
                              </span>
                            )}
                          </div>
                        )}

                        {item.type === 'select' && item.options && (
                          <select
                            defaultValue={item.value}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pos-blue focus:border-transparent"
                          >
                            {item.options.map((option) => (
                              <option key={option.value} value={option.value}>
                                {option.label}
                              </option>
                            ))}
                          </select>
                        )}

                        {item.description && (
                          <p className="text-xs text-gray-500 mt-1">{item.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )
        })}

        {/* Save Button */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">
                Changes are automatically saved. Some changes may require a restart to take effect.
              </p>
            </div>
            <div className="flex space-x-3">
              <button className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50">
                {t('common.cancel')}
              </button>
              <button className="px-4 py-2 bg-pos-blue text-white rounded-lg hover:bg-pos-blue/90">
                {t('common.save')} {t('settings.settings')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SettingsScreen