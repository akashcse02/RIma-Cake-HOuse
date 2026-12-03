import { Routes, Route, useLocation } from "react-router-dom";
import { lazy, Suspense, useEffect } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import ScrollProgress from "./components/ScrollProgress.jsx";
import FestivalTheme from "./components/FestivalTheme.jsx";
import GlobalFloatingElements from "./components/GlobalFloatingElements.jsx";
import MagneticEffects from "./components/MagneticEffects.jsx";
import FloatingContact from "./components/FloatingContact.jsx";

// Split each route into its own chunk so visitors only download the page they open.
const Home = lazy(() => import("./pages/Home.jsx"));
const Shop = lazy(() => import("./pages/Shop.jsx"));
const Wishlist = lazy(() => import("./pages/Wishlist.jsx"));
const Cart = lazy(() => import("./pages/Cart.jsx"));
const Checkout = lazy(() => import("./pages/Checkout.jsx"));
const Track = lazy(() => import("./pages/Track.jsx"));
const About = lazy(() => import("./pages/About.jsx"));
const AdminLogin = lazy(() => import("./pages/AdminLogin.jsx"));
const Admin = lazy(() => import("./pages/Admin.jsx"));
const CakeFinder = lazy(() => import("./pages/CakeFinder.jsx"));
const CustomCake = lazy(() => import("./pages/CustomCake.jsx"));
const Festivals = lazy(() => import("./pages/Festivals.jsx"));
const Gallery = lazy(() => import("./pages/Gallery.jsx"));
const GiftStudio = lazy(() => import("./pages/GiftStudio.jsx"));
const Memories = lazy(() => import("./pages/Memories.jsx"));
const Rewards = lazy(() => import("./pages/Rewards.jsx"));
const Subscriptions = lazy(() => import("./pages/Subscriptions.jsx"));
const CustomerLogin = lazy(() => import("./pages/CustomerLogin.jsx"));
const Register = lazy(() => import("./pages/Register.jsx"));
const Account = lazy(() => import("./pages/Account.jsx"));

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [pathname]);
  return null;
}

function PageLoader() {
  return <div className="route-loader" role="status" aria-label="Loading page"><span className="route-loader-cake">🍰</span><span>Preparing something sweet…</span></div>;
}

function PerformanceMode() {
  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia?.("(pointer: coarse)");
    const memory = Number(navigator.deviceMemory || 0);
    const cores = Number(navigator.hardwareConcurrency || 0);
    const saveData = Boolean(navigator.connection?.saveData);
    const apply = () => {
      const lite = Boolean(reduced?.matches || coarse?.matches || saveData || (memory && memory <= 4) || (cores && cores <= 4));
      root.classList.toggle("motion-lite", lite);
    };
    apply();
    reduced?.addEventListener?.("change", apply);
    coarse?.addEventListener?.("change", apply);
    return () => {
      reduced?.removeEventListener?.("change", apply);
      coarse?.removeEventListener?.("change", apply);
      root.classList.remove("motion-lite");
    };
  }, []);
  return null;
}

export default function App() {
  const location = useLocation();
  const reduceMotion = useReducedMotion();
  const isAdmin = location.pathname.startsWith("/admin");
  const transition = reduceMotion ? { duration: 0 } : { duration: 0.22, ease: "easeOut" };
  return <>
    <PerformanceMode />
    <ScrollProgress /><ScrollTop /><FestivalTheme /><GlobalFloatingElements /><MagneticEffects />
    {!isAdmin && <Header />}
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={location.pathname} className="page-transition"
        initial={reduceMotion ? false : { opacity: 0, y: 7 }}
        animate={{ opacity: 1, y: 0 }}
        exit={reduceMotion ? undefined : { opacity: 0, y: -4 }}
        transition={transition}>
        <Suspense fallback={<PageLoader />}>
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/track" element={<Track />} />
            <Route path="/about" element={<About />} />
            <Route path="/finder" element={<CakeFinder />} />
            <Route path="/customize" element={<CustomCake />} />
            <Route path="/festivals" element={<Festivals />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/gift/create" element={<GiftStudio />} />
            <Route path="/gift/:slug" element={<GiftStudio />} />
            <Route path="/memories" element={<Memories />} />
            <Route path="/rewards" element={<Rewards />} />
            <Route path="/subscriptions" element={<Subscriptions />} />
            <Route path="/login" element={<CustomerLogin />} />
            <Route path="/register" element={<Register />} />
            <Route path="/account" element={<Account />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<Admin />} />
            <Route path="*" element={<main className="page-shell empty-state"><h1>Page not found</h1><a className="btn btn-dark" href="/">Back home</a></main>} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
    {!isAdmin && <><FloatingContact /><Footer /></>}
  </>;
}
