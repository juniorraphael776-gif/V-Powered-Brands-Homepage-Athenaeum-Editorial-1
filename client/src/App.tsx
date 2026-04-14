import { Switch, Route, useLocation } from "wouter";
import { useEffect } from "react";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { HelmetProvider } from "react-helmet-async";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { usePageTracking } from "@/hooks/useAnalytics";
import Home from "@/pages/Home";
import Vision from "@/pages/Vision";
import Services from "@/pages/Services";
import Events from "@/pages/Events";
import Projects from "@/pages/Projects";
import Blog from "@/pages/Blog";
import Testimonials from "@/pages/Testimonials";
import Portfolio from "@/pages/Portfolio";
import Tickets from "@/pages/Tickets";
import TicketSuccess from "@/pages/TicketSuccess";
import Ebooks from "@/pages/Ebooks";
import Contact from "@/pages/Contact";
import BookACall from "@/pages/BookACall";
import Admin from "@/pages/Admin";
import AdminLogin from "@/pages/AdminLogin";
import ValidateTicket from "@/pages/ValidateTicket";
import TicketWallet from "@/pages/TicketWallet";
import Launch from "@/pages/Launch";
import { PrivacyPolicy, TermsOfUse, DataCompliance, IPPolicy } from "@/pages/Legal";

function ScrollToTop() {
  const [location] = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location]);
  return null;
}

function Router() {
  usePageTracking();
  return (
    <>
      <ScrollToTop />
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/vision" component={Vision} />
        <Route path="/services" component={Services} />
        <Route path="/events" component={Events} />
        <Route path="/projects" component={Projects} />
        <Route path="/blog" component={Blog} />
        <Route path="/testimonials" component={Testimonials} />
        <Route path="/portfolio" component={Portfolio} />
        <Route path="/tickets" component={Tickets} />
        <Route path="/tickets/success" component={TicketSuccess} />
        <Route path="/ebooks" component={Ebooks} />
        <Route path="/contact" component={Contact} />
        <Route path="/book-a-call" component={BookACall} />
        <Route path="/admin/login" component={AdminLogin} />
        <Route path="/admin" component={Admin} />
        <Route path="/validate" component={ValidateTicket} />
        <Route path="/ticket" component={TicketWallet} />
        <Route path="/launch" component={Launch} />
        <Route path="/privacy" component={PrivacyPolicy} />
        <Route path="/terms" component={TermsOfUse} />
        <Route path="/data-compliance" component={DataCompliance} />
        <Route path="/ip-policy" component={IPPolicy} />
        <Route component={NotFound} />
      </Switch>
    </>
  );
}

function App() {
  return (
    <HelmetProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </QueryClientProvider>
    </HelmetProvider>
  );
}

export default App;
