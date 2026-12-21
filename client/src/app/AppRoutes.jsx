import { lazy } from 'react';
import { Route, Routes } from 'react-router-dom';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { MainLayout } from '@/components/layout/MainLayout';
import { GuestOnly, RequireAdmin, RequireAuth } from '@/features/auth/components/RouteGuards';

/**
 * Every page is loaded on demand (React.lazy), so the first visit downloads
 * only the code for the page being opened. <MainLayout> and <AdminLayout>
 * show a loader (Suspense) while a page's code is on its way.
 */
const HomePage = lazy(() => import('@/features/home/pages/HomePage'));
const ProductListPage = lazy(() => import('@/features/products/pages/ProductListPage'));
const ProductDetailPage = lazy(() => import('@/features/products/pages/ProductDetailPage'));
const CartPage = lazy(() => import('@/features/cart/pages/CartPage'));

const LoginPage = lazy(() => import('@/features/auth/pages/LoginPage'));
const RegisterPage = lazy(() => import('@/features/auth/pages/RegisterPage'));
const ProfilePage = lazy(() => import('@/features/auth/pages/ProfilePage'));

const CheckoutPage = lazy(() => import('@/features/checkout/pages/CheckoutPage'));
const PaymentPage = lazy(() => import('@/features/checkout/pages/PaymentPage'));
const OrderResultPage = lazy(() => import('@/features/checkout/pages/OrderResultPage'));
const OrdersPage = lazy(() => import('@/features/orders/pages/OrdersPage'));
const OrderDetailPage = lazy(() => import('@/features/orders/pages/OrderDetailPage'));

const AdminDashboardPage = lazy(() => import('@/features/admin/pages/AdminDashboardPage'));
const AdminProductsPage = lazy(() => import('@/features/admin/pages/AdminProductsPage'));
const AdminProductFormPage = lazy(() => import('@/features/admin/pages/AdminProductFormPage'));
const AdminOrdersPage = lazy(() => import('@/features/admin/pages/AdminOrdersPage'));
const AdminUsersPage = lazy(() => import('@/features/admin/pages/AdminUsersPage'));

const NotFoundPage = lazy(() => import('@/app/NotFoundPage'));

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<MainLayout />}>
        {/* Open to everyone */}
        <Route index element={<HomePage />} />
        <Route path="products" element={<ProductListPage />} />
        <Route path="products/:slug" element={<ProductDetailPage />} />
        <Route path="cart" element={<CartPage />} />

        {/* Only while signed out */}
        <Route element={<GuestOnly />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
        </Route>

        {/* Signed-in users */}
        <Route element={<RequireAuth />}>
          <Route path="profile" element={<ProfilePage />} />
          <Route path="checkout" element={<CheckoutPage />} />
          <Route path="checkout/:orderId/payment" element={<PaymentPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:orderId" element={<OrderDetailPage />} />
          <Route path="orders/:orderId/result" element={<OrderResultPage />} />

          {/* Admins only: a customer who opens one of these is sent back to the store */}
          <Route element={<RequireAdmin />}>
            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="products" element={<AdminProductsPage />} />
              <Route path="products/new" element={<AdminProductFormPage />} />
              <Route path="products/:slug/edit" element={<AdminProductFormPage />} />
              <Route path="orders" element={<AdminOrdersPage />} />
              <Route path="users" element={<AdminUsersPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
