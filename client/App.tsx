import "./global.css";

import { useState } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

import { TooltipProvider } from "@/components/ui/tooltip";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";

import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";

import { AnimatePresence } from "framer-motion";

import SplashScreen from "./components/SplashScreen";

import Dashboard from "./pages/Dashboard";
import MapView from "./pages/MapView";
import Nodes from "./pages/Nodes";
import Alerts from "./pages/Alerts";
import Analytics from "./pages/Analytics";
import Maintenance from "./pages/Maintenance";
import Settings from "./pages/Settings";
import Profile from "./pages/Profile";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import NotFound from "./pages/NotFound";

import ProtectedRoute from "@/components/ProtectedRoute";

const queryClient = new QueryClient();

function App() {

  const [loading, setLoading] = useState(true);

  return (

    <div
      style={{
        minHeight: "100vh",
        background:
          "radial-gradient(circle at center,#0b1f3a 0%,#05142a 35%,#020617 70%,#01040a 100%)"
      }}
    >

      <AnimatePresence mode="wait">

        {loading && (
          <SplashScreen
            key="splash"
            onFinish={() => setLoading(false)}
          />
        )}

      </AnimatePresence>


      {/* APP ALWAYS PRESENT */}
      {!loading && (

        <ThemeProvider>

          <AuthProvider>

            <QueryClientProvider client={queryClient}>

              <TooltipProvider>

                <Toaster />
                <Sonner />

                <BrowserRouter>

                  <Routes>

                    <Route path="/login" element={<Login />} />

                    <Route path="/register" element={<Register />} />

                    <Route
                      path="/forgot-password"
                      element={<ForgotPassword />}
                    />

                    <Route
                      path="/"
                      element={
                        <ProtectedRoute>
                          <Dashboard />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/map"
                      element={
                        <ProtectedRoute>
                          <MapView />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/nodes"
                      element={
                        <ProtectedRoute>
                          <Nodes />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/alerts"
                      element={
                        <ProtectedRoute>
                          <Alerts />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/analytics"
                      element={
                        <ProtectedRoute>
                          <Analytics />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/maintenance"
                      element={
                        <ProtectedRoute>
                          <Maintenance />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/settings"
                      element={
                        <ProtectedRoute>
                          <Settings />
                        </ProtectedRoute>
                      }
                    />

                    <Route
                      path="/profile"
                      element={
                        <ProtectedRoute>
                          <Profile />
                        </ProtectedRoute>
                      }
                    />

                    <Route path="*" element={<NotFound />} />

                  </Routes>

                </BrowserRouter>

              </TooltipProvider>

            </QueryClientProvider>

          </AuthProvider>

        </ThemeProvider>

      )}

    </div>

  );

}

createRoot(
  document.getElementById("root")!
).render(<App />);