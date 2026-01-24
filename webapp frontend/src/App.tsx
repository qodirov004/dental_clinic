import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Index from "./pages/Index";
import HomePage from "./pages/HomePage";
import ProductsPage from "./pages/ProductsPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import CartPage from "./pages/CartPage";
import OrderPage from "./pages/OrderPage";
import PaymentPage from "./pages/PaymentPage";
import CardPaymentPage from "./pages/CardPaymentPage";
import SuccessPage from "./pages/SuccessPage";
import NotFound from "./pages/NotFound";
import TimelinePage from "./pages/TimelinePage";
import LuckyTowerPage from "./pages/games/LuckyTowerPage";
import LeaderboardPage from "./pages/games/LeaderboardPage";
import LeadersboardPage from "./pages/games/LeaderboardPage";
import FriendsPage from "./pages/games/FriendsPage";
import MyPrizesPage from "./pages/games/MyPrizesPage";

const queryClient = new QueryClient();

const App = () => (
  // Main Application Router
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster position="top-center" richColors />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/products" element={<ProductsPage />} />
          <Route path="/product/:id" element={<ProductDetailPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/order" element={<OrderPage />} />
          <Route path="/payment" element={<PaymentPage />} />
          <Route path="/card-payment" element={<CardPaymentPage />} />
          <Route path="/success" element={<SuccessPage />} />
          <Route path="/timeline/:uuid" element={<TimelinePage />} />
          <Route path="/games/lucky-tower" element={<LuckyTowerPage />} />
          <Route path="/games/leaderboard" element={<LeaderboardPage />} />
          <Route path="/games/friends" element={<FriendsPage />} />
          <Route path="/games/my-prizes" element={<MyPrizesPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
