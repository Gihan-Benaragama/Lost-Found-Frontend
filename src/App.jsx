import { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import Register from "./pages/Register";
import Login from "./pages/Login";
import VerifyEmail from "./pages/VerifyEmail";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Profile from "./pages/Profile";
import AdminUsers from "./pages/AdminUsers";
import ItemFeed from "./pages/ItemFeed";
import ItemDetail from "./pages/ItemDetail";
import ReportItem from "./pages/ReportItem";
import EditItem from "./pages/EditItem";
import MyPosts from "./pages/MyPosts";
import ClaimItem from "./pages/ClaimItem";
import ClaimDetail from "./pages/ClaimDetail";
import Claims from "./pages/Claims";
import Notifications from "./pages/Notifications";
const MapPage = lazy(() => import("./components/MapPage"));
export default function App() {
  return (
      <Routes>
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute adminOnly><AdminUsers /></ProtectedRoute>} />

        <Route path="/items" element={<ProtectedRoute><ItemFeed /></ProtectedRoute>} />
        <Route path="/items/:id" element={<ProtectedRoute><ItemDetail /></ProtectedRoute>} />
        <Route path="/items/:id/edit" element={<ProtectedRoute><EditItem /></ProtectedRoute>} />
        <Route path="/items/:id/claim" element={<ProtectedRoute><ClaimItem /></ProtectedRoute>} />
        <Route path="/report" element={<ProtectedRoute><ReportItem /></ProtectedRoute>} />
        <Route path="/my-posts" element={<ProtectedRoute><MyPosts /></ProtectedRoute>} />
        <Route path="/claims" element={<ProtectedRoute><Claims /></ProtectedRoute>} />
        <Route path="/claims/:id" element={<ProtectedRoute><ClaimDetail /></ProtectedRoute>} />
        <Route
          path="/map"
          element={
            <ProtectedRoute>
              <Suspense fallback={<div role="status" className="grid min-h-screen place-items-center">Loading map…</div>}>
                <MapPage />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/items" replace />} />
          <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
      </Routes>
  );
}