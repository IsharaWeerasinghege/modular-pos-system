import React from 'react'
import { NavLink } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ShoppingCart,
  Package,
  Users,
  Truck,
  FileText,
  Settings,
  HardDrive,
  UtensilsCrossed,
  Stethoscope,
  Wine,
  ShoppingBag
} from 'lucide-react'

const Sidebar = () => {
  const { t } = useTranslation()

  const navigationItems = [
    { path: '/billing', icon: ShoppingCart, label: t('billing.newInvoice'), color: 'text-pos-green' },
    { path: '/inventory', icon: Package, label: t('inventory.products'), color: 'text-pos-blue' },
    { path: '/customers', icon: Users, label: t('customers.customers'), color: 'text-pos-teal' },
    { path: '/suppliers', icon: Truck, label: t('suppliers.suppliers'), color: 'text-pos-amber' },
    { path: '/reports', icon: FileText, label: t('reports.reports'), color: 'text-pos-gray' },
    { path: '/settings', icon: Settings, label: t('settings.settings'), color: 'text-pos-navy' },
    { path: '/backup', icon: HardDrive, label: t('backup.backup'), color: 'text-pos-red' },
  ]

  const moduleItems = [
    { path: '/module/restaurant', icon: UtensilsCrossed, label: 'Restaurant', color: 'text-orange-600' },
    { path: '/module/pharmacy', icon: Stethoscope, label: 'Pharmacy', color: 'text-green-600' },
    { path: '/module/bar', icon: Wine, label: 'Bar', color: 'text-purple-600' },
    { path: '/module/retail', icon: ShoppingBag, label: 'Retail', color: 'text-indigo-600' },
  ]

  return (
    <div className="bg-pos-navy text-white w-64 flex flex-col">
      {/* Logo/Brand */}
      <div className="p-4 border-b border-pos-blue/20">
        <h1 className="text-xl font-bold">Modular POS</h1>
        <p className="text-sm text-pos-blue/60">Point of Sale System</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4">
        <div className="space-y-1">
          {navigationItems.map((item) => {
            const IconComponent = item.icon
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors duration-200 ${
                    isActive
                      ? 'bg-pos-blue text-white'
                      : 'text-gray-300 hover:bg-pos-blue/50 hover:text-white'
                  }`
                }
              >
                <IconComponent className={`w-5 h-5 ${item.color}`} />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </div>

        {/* Modules Section */}
        <div className="mt-8">
          <h3 className="text-xs uppercase tracking-wide text-gray-400 mb-3">
            Modules
          </h3>
          <div className="space-y-1">
            {moduleItems.map((item) => {
              const IconComponent = item.icon
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors duration-200 ${
                      isActive
                        ? 'bg-pos-blue text-white'
                        : 'text-gray-300 hover:bg-pos-blue/50 hover:text-white'
                    }`
                  }
                >
                  <IconComponent className={`w-5 h-5 ${item.color}`} />
                  <span>{item.label}</span>
                </NavLink>
              )
            })}
          </div>
        </div>
      </nav>
    </div>
  )
}

export default Sidebar