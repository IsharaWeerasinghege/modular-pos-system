import React, { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import ActivationScreen from './ActivationScreen'
import TrialBanner from './TrialBanner'
import SetupWizard from './SetupWizard'
import LoadingSpinner from '../shared/components/LoadingSpinner'

const LicenseGate = ({ children }) => {
  const { t } = useTranslation()
  const [licenseStatus, setLicenseStatus] = useState(null)
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    checkLicenseAndSettings()
  }, [])

  const checkLicenseAndSettings = async () => {
    try {
      // Check if Electron API is available
      if (!window.electronAPI) {
        console.error('Electron API not available')
        // For web development, mock the license status
        setLicenseStatus({
          valid: true,
          modules: ['billing', 'inventory', 'customers', 'reports'],
          expiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          daysRemaining: 365,
          isExpired: false,
          isTrial: false,
          businessName: 'Demo Business'
        })
        setSettings({ first_run: false })
        setLoading(false)
        return
      }

      // Get license status
      const licenseResponse = await window.electronAPI.license.getStatus()
      if (licenseResponse.success) {
        setLicenseStatus(licenseResponse.data)
      }

      // Get settings to check first run
      const settingsResponse = await window.electronAPI.settings.getAllSettings()
      if (settingsResponse.success) {
        setSettings(settingsResponse.data)
      }

    } catch (error) {
      console.error('Failed to check license status:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <LoadingSpinner />
      </div>
    )
  }

  // Show activation screen if license is invalid
  if (!licenseStatus?.valid) {
    return <ActivationScreen onActivated={checkLicenseAndSettings} />
  }

  // Show setup wizard on first run
  if (settings?.first_run !== false) {
    return <SetupWizard onComplete={checkLicenseAndSettings} />
  }

  return (
    <div className="relative">
      {/* Trial banner */}
      {licenseStatus.isTrial && (
        <TrialBanner daysRemaining={licenseStatus.daysRemaining} />
      )}

      {/* Expiry warning banner */}
      {licenseStatus.daysRemaining <= 30 && !licenseStatus.isTrial && (
        <div className="bg-orange-500 text-white px-4 py-2 text-center text-sm">
          {t('license.licenseExpiring', { days: licenseStatus.daysRemaining })} - {t('license.renewNow')}
        </div>
      )}

      {children}
    </div>
  )
}

export default LicenseGate