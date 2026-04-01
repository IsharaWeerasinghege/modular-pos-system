import React from 'react'
import { useTranslation } from 'react-i18next'

const TrialBanner = ({ daysRemaining }) => {
  const { t } = useTranslation()
  const isUrgent = daysRemaining <= 7

  return (
    <div className={`${isUrgent ? 'bg-red-500' : 'bg-yellow-500'} text-white px-4 py-2 text-center text-sm`}>
      <span className="font-medium">
        {t('license.trialMode')} - {daysRemaining} {t('license.trialDaysRemaining')}
      </span>
      <button className="ml-4 underline hover:no-underline">
        {t('license.renewNow')}
      </button>
    </div>
  )
}

export default TrialBanner