import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Guard from './components/Guard'
import AppLayout from './components/layout/AppLayout'
import { getDefaultRoute } from './config/navigation'
import { PERMISSIONS } from './config/permissions'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import { LoadingState } from './components/ui'
import AnalyticsPage from './pages/AnalyticsPage'
import CalendarPage from './pages/CalendarPage'
import ChatPage from './pages/ChatPage'
import CustomerDetailPage from './pages/CustomerDetailPage'
import CustomersPage from './pages/CustomersPage'
import DashboardPage from './pages/DashboardPage'
import FoodDetailPage from './pages/FoodDetailPage'
import FoodFormPage from './pages/FoodFormPage'
import FoodsPage from './pages/FoodsPage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import OrderDetailPage from './pages/OrderDetailPage'
import OrdersPage from './pages/OrdersPage'
import ReviewsPage from './pages/ReviewsPage'
import RolesPage from './pages/RolesPage'
import StaffPage from './pages/StaffPage'
import WalletPage from './pages/WalletPage'

function RootRedirect() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F3F2F7] dark:bg-slate-900">
        <LoadingState message="Yuklanmoqda..." />
      </div>
    )
  }
  return <Navigate to={getDefaultRoute(user)} replace />
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/" element={<RootRedirect />} />

            <Route
              element={
                <Guard>
                  <AppLayout />
                </Guard>
              }
            >
              <Route
                path="/dashboard"
                element={
                  <Guard permission={PERMISSIONS.ANALYTICS_READ}>
                    <DashboardPage />
                  </Guard>
                }
              />
              <Route
                path="/orders"
                element={
                  <Guard permission={PERMISSIONS.ORDERS_READ}>
                    <OrdersPage />
                  </Guard>
                }
              />
              <Route
                path="/orders/:id"
                element={
                  <Guard permission={PERMISSIONS.ORDERS_READ}>
                    <OrderDetailPage />
                  </Guard>
                }
              />
              <Route
                path="/customers"
                element={
                  <Guard permission={PERMISSIONS.CUSTOMERS_READ}>
                    <CustomersPage />
                  </Guard>
                }
              />
              <Route
                path="/customers/:id"
                element={
                  <Guard permission={PERMISSIONS.CUSTOMERS_READ}>
                    <CustomerDetailPage />
                  </Guard>
                }
              />
              <Route
                path="/analytics"
                element={
                  <Guard permission={PERMISSIONS.ANALYTICS_READ}>
                    <AnalyticsPage />
                  </Guard>
                }
              />
              <Route
                path="/reviews"
                element={
                  <Guard permission={PERMISSIONS.REVIEWS_REPLY}>
                    <ReviewsPage />
                  </Guard>
                }
              />
              <Route
                path="/foods"
                element={
                  <Guard permission={PERMISSIONS.FOODS_WRITE}>
                    <FoodsPage />
                  </Guard>
                }
              />
              <Route
                path="/foods/new"
                element={
                  <Guard permission={PERMISSIONS.FOODS_WRITE}>
                    <FoodFormPage />
                  </Guard>
                }
              />
              <Route
                path="/foods/:id/edit"
                element={
                  <Guard permission={PERMISSIONS.FOODS_WRITE}>
                    <FoodFormPage />
                  </Guard>
                }
              />
              <Route
                path="/foods/:id"
                element={
                  <Guard permission={PERMISSIONS.FOODS_WRITE}>
                    <FoodDetailPage />
                  </Guard>
                }
              />
              <Route
                path="/calendar"
                element={
                  <Guard permission={PERMISSIONS.CALENDAR_READ}>
                    <CalendarPage />
                  </Guard>
                }
              />
              <Route
                path="/chat"
                element={
                  <Guard permission={PERMISSIONS.CHAT_REPLY}>
                    <ChatPage />
                  </Guard>
                }
              />
              <Route
                path="/wallet"
                element={
                  <Guard permission={PERMISSIONS.WALLET_READ}>
                    <WalletPage />
                  </Guard>
                }
              />
              <Route
                path="/staff"
                element={
                  <Guard permission={PERMISSIONS.STAFF_READ}>
                    <StaffPage />
                  </Guard>
                }
              />
              <Route
                path="/roles"
                element={
                  <Guard permission={PERMISSIONS.ROLES_MANAGE}>
                    <RolesPage />
                  </Guard>
                }
              />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
