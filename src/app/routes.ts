import { createBrowserRouter } from "react-router";
import Home from "./pages/Home";
import Services from "./pages/Services";
import Market from "./pages/Market";
import Rentals from "./pages/services/Rentals";
import LifestyleServices from "./pages/services/LifestyleServices";
import Tutoring from "./pages/services/Tutoring";
import Businesses from "./pages/market/Businesses";
import Lands from "./pages/market/Lands";
import Vehicles from "./pages/market/Vehicles";
import Blogs from "./pages/Blogs";
import FAQs from "./pages/FAQs";
import Support from "./pages/Support";
import Login from "./pages/Login";
import Messages from "./pages/Messages";
import ViewProfile from "./pages/profile/ViewProfile";
import Payments from "./pages/profile/Payments";
import ManageAds from "./pages/profile/ManageAds";
import CreateAd from "./pages/profile/CreateAd";
import HostedByMe from "./pages/profile/HostedByMe";
import EditProfile from "./pages/profile/EditProfile";
import LikedPosts from "./pages/profile/LikedPosts";
import TutoringSubscription from "./pages/profile/TutoringSubscription";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import ForgotPassword from "./pages/ForgotPassword";
import AdPricing from "./pages/AdPricing";
import AdPayment from "./pages/AdPayment";
import CreateRental from "./pages/create-listing/CreateRental";
import CreateLifestyle from "./pages/create-listing/CreateLifestyle";
import CreateTutoring from "./pages/create-listing/CreateTutoring";
import CreateBusiness from "./pages/create-listing/CreateBusiness";
import CreateLand from "./pages/create-listing/CreateLand";
import CreateVehicle from "./pages/create-listing/CreateVehicle";
import ErrorPage from "./pages/ErrorPage";
import NotFound from "./pages/NotFound";
import EditListing from "./pages/EditListing";

export const router = createBrowserRouter([
  { path: "/", Component: Home, ErrorBoundary: ErrorPage },
  { path: "/services", Component: Services, ErrorBoundary: ErrorPage },
  { path: "/market", Component: Market, ErrorBoundary: ErrorPage },
  { path: "/services/rentals", Component: Rentals, ErrorBoundary: ErrorPage },
  { path: "/services/lifestyle", Component: LifestyleServices, ErrorBoundary: ErrorPage },
  { path: "/services/tutoring", Component: Tutoring, ErrorBoundary: ErrorPage },
  { path: "/market/businesses", Component: Businesses, ErrorBoundary: ErrorPage },
  { path: "/market/lands", Component: Lands, ErrorBoundary: ErrorPage },
  { path: "/market/vehicles", Component: Vehicles, ErrorBoundary: ErrorPage },
  { path: "/blogs", Component: Blogs, ErrorBoundary: ErrorPage },
  { path: "/faqs", Component: FAQs, ErrorBoundary: ErrorPage },
  { path: "/support", Component: Support, ErrorBoundary: ErrorPage },
  { path: "/login", Component: Login, ErrorBoundary: ErrorPage },
  { path: "/forgot-password", Component: ForgotPassword, ErrorBoundary: ErrorPage },
  { path: "/ad-pricing", Component: AdPricing, ErrorBoundary: ErrorPage },
  { path: "/ad-payment", Component: AdPayment, ErrorBoundary: ErrorPage },
  { path: "/messages", Component: Messages, ErrorBoundary: ErrorPage },
  { path: "/profile", Component: ViewProfile, ErrorBoundary: ErrorPage },
  { path: "/profile/payments", Component: Payments, ErrorBoundary: ErrorPage },
  { path: "/profile/liked-posts", Component: LikedPosts, ErrorBoundary: ErrorPage },
  { path: "/profile/manage-ads", Component: ManageAds, ErrorBoundary: ErrorPage },
  { path: "/profile/create-ad", Component: CreateAd, ErrorBoundary: ErrorPage },
  { path: "/profile/hosted-by-me", Component: HostedByMe, ErrorBoundary: ErrorPage },
  { path: "/profile/edit", Component: EditProfile, ErrorBoundary: ErrorPage },
  { path: "/profile/tutoring-subscription", Component: TutoringSubscription, ErrorBoundary: ErrorPage },
  { path: "/admin", Component: AdminLogin, ErrorBoundary: ErrorPage },
  { path: "/admin/dashboard", Component: AdminDashboard, ErrorBoundary: ErrorPage },
  { path: "/create-listing/rental", Component: CreateRental, ErrorBoundary: ErrorPage },
  { path: "/create-listing/lifestyle", Component: CreateLifestyle, ErrorBoundary: ErrorPage },
  { path: "/create-listing/tutoring", Component: CreateTutoring, ErrorBoundary: ErrorPage },
  { path: "/create-listing/business", Component: CreateBusiness, ErrorBoundary: ErrorPage },
  { path: "/create-listing/land", Component: CreateLand, ErrorBoundary: ErrorPage },
  { path: "/create-listing/vehicle", Component: CreateVehicle, ErrorBoundary: ErrorPage },
  { path: "/edit-listing/:type/:id", Component: EditListing, ErrorBoundary: ErrorPage },
  { path: "*", Component: NotFound },
]);