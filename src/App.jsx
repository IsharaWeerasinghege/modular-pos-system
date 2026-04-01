import React, { Suspense } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import LicenseGate from './license/LicenseGate'
import Layout from './shared/components/Layout'
import LoadingSpinner from './shared/components/LoadingSpinner'

// Lazy load screens for better performance
const BillingScreen = React.lazy(() => import('./core/billing/BillingScreen'))
const InventoryScreen = React.lazy(() => import('./core/inventory/InventoryScreen'))
const CustomersScreen = React.lazy(() => import('./core/customers/CustomersScreen'))
const SuppliersScreen = React.lazy(() => import('./core/suppliers/SuppliersScreen'))
const ReportsScreen = React.lazy(() => import('./core/reports/ReportsScreen'))
const SettingsScreen = React.lazy(() => import('./core/settings/SettingsScreen'))
const BackupScreen = React.lazy(() => import('./core/backup/BackupScreen'))

// Module screens
const RestaurantModule = React.lazy(() => import('./modules/restaurant/FloorPlanScreen'))
const PharmacyModule = React.lazy(() => import('./modules/pharmacy/PharmacyBillingScreen'))
const BarModule = React.lazy(() => import('./modules/bar/FastSaleScreen'))
const RetailModule = React.lazy(() => import('./modules/retail/RetailBillingScreen'))

function App() {
  return (
    <div className="App">
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            theme: {
              primary: '#166534',
              secondary: '#fff',
            },
          },
          error: {
            duration: 5000,
            theme: {
              primary: '#991B1B',
              secondary: '#fff',
            },
          },
        }}
      />

      <LicenseGate>
        <Layout>
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
              {/* Default redirect to billing */}
              <Route path="/" element={<Navigate to="/billing" replace />} />

              {/* Core screens */}
              <Route path="/billing" element={<BillingScreen />} />
              <Route path="/inventory" element={<InventoryScreen />} />
              <Route path="/customers" element={<CustomersScreen />} />
              <Route path="/suppliers" element={<SuppliersScreen />} />
              <Route path="/reports" element={<ReportsScreen />} />
              <Route path="/settings" element={<SettingsScreen />} />
              <Route path="/backup" element={<BackupScreen />} />

              {/* Module screens - these will be conditionally rendered based on license */}
              <Route path="/module/restaurant" element={<RestaurantModule />} />
              <Route path="/module/pharmacy" element={<PharmacyModule />} />
              <Route path="/module/bar" element={<BarModule />} />
              <Route path="/module/retail" element={<RetailModule />} />

              {/* Catch-all redirect */}
              <Route path="*" element={<Navigate to="/billing" replace />} />
            </Routes>
          </Suspense>
        </Layout>
      </LicenseGate>
    </div>
  )
}

export default App