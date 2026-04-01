import React from 'react'
import { useTranslation } from 'react-i18next'
import { Bell, Clock, User, Globe, ChevronDown } from 'lucide-react'
import { changeLanguage, getAvailableLanguages, getCurrentLanguage } from '../utils/i18n'

const TopBar = () => {
  const { t, i18n } = useTranslation()
  const [currentTime, setCurrentTime] = React.useState(new Date())
  const [isLanguageDropdownOpen, setIsLanguageDropdownOpen] = React.useState(false)
  const [isChangingLanguage, setIsChangingLanguage] = React.useState(false)

  React.useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)

    return () => clearInterval(timer)
  }, [])

  // Close dropdown when clicking outside
  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (isLanguageDropdownOpen) {
        const dropdown = event.target.closest('.language-dropdown')
        if (!dropdown) {
          setIsLanguageDropdownOpen(false)
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isLanguageDropdownOpen])

  const handleLanguageChange = async (lng) => {
    if (lng === getCurrentLanguage()) return

    setIsChangingLanguage(true)
    try {
      const success = await changeLanguage(lng)
      if (success) {
        setIsLanguageDropdownOpen(false)
      }
    } catch (error) {
      console.error('Failed to change language:', error)
    } finally {
      setIsChangingLanguage(false)
    }
  }

  const getLanguageInfo = (lng) => {
    const languageMap = {
      en: { name: 'English', nativeName: 'English', flag: '🇺🇸' },
      si: { name: 'Sinhala', nativeName: 'සිංහල', flag: '🇱🇰' },
      ta: { name: 'Tamil', nativeName: 'தமிழ்', flag: '🇱🇰' }
    }
    return languageMap[lng] || { name: lng, nativeName: lng, flag: '🌐' }
  }

  const currentLanguage = getCurrentLanguage()
  const currentLangInfo = getLanguageInfo(currentLanguage)

  return (
    <div className="bg-white shadow-sm border-b border-gray-200 px-4 py-3">
      <div className="flex items-center justify-between">
        {/* Left side - Business name */}
        <div className="flex items-center space-x-4">
          <h2 className="text-lg font-semibold text-gray-800">
            Demo Business
          </h2>
        </div>

        {/* Right side - User info, notifications, clock */}
        <div className="flex items-center space-x-4">
          {/* Low stock badge */}
          <button className="relative p-2 text-gray-600 hover:text-gray-800">
            <Bell className="w-5 h-5" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              3
            </span>
          </button>

          {/* Language switcher */}
          <div className="relative language-dropdown">
            <button
              onClick={() => setIsLanguageDropdownOpen(!isLanguageDropdownOpen)}
              disabled={isChangingLanguage}
              className="flex items-center space-x-2 px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-pos-blue focus:border-transparent disabled:opacity-50"
            >
              <Globe className="w-4 h-4 text-gray-600" />
              <span className="text-gray-700">
                {currentLangInfo.flag} {currentLangInfo.nativeName}
              </span>
              <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${
                isLanguageDropdownOpen ? 'transform rotate-180' : ''
              }`} />
            </button>

            {isLanguageDropdownOpen && (
              <div className="absolute right-0 mt-2 py-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                {getAvailableLanguages().map((lng) => {
                  const langInfo = getLanguageInfo(lng)
                  const isActive = lng === currentLanguage

                  return (
                    <button
                      key={lng}
                      onClick={() => handleLanguageChange(lng)}
                      disabled={isChangingLanguage || isActive}
                      className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 disabled:opacity-50 flex items-center space-x-3 ${
                        isActive ? 'bg-pos-blue/10 text-pos-blue' : 'text-gray-700'
                      }`}
                    >
                      <span className="text-lg">{langInfo.flag}</span>
                      <div className="flex flex-col">
                        <span className="font-medium">{langInfo.nativeName}</span>
                        <span className="text-xs text-gray-500">{langInfo.name}</span>
                      </div>
                      {isActive && (
                        <div className="ml-auto">
                          <div className="w-2 h-2 bg-pos-blue rounded-full"></div>
                        </div>
                      )}
                    </button>
                  )
                })}

                <div className="border-t border-gray-200 mt-2 pt-2">
                  <div className="px-4 py-2 text-xs text-gray-500">
                    {isChangingLanguage ? (
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 border border-gray-300 border-t-pos-blue rounded-full animate-spin"></div>
                        <span>Changing language...</span>
                      </div>
                    ) : (
                      'Select your preferred language'
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Clock */}
          <div className="flex items-center space-x-2 text-gray-600">
            <Clock className="w-4 h-4" />
            <span className="text-sm">
              {currentTime.toLocaleTimeString()}
            </span>
          </div>

          {/* User info */}
          <div className="flex items-center space-x-2">
            <div className="bg-pos-blue text-white rounded-full p-2">
              <User className="w-4 h-4" />
            </div>
            <div className="text-sm">
              <div className="font-medium text-gray-800">Admin User</div>
              <div className="text-gray-600">Administrator</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default TopBar