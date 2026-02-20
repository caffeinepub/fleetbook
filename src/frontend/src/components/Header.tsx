import { Link } from '@tanstack/react-router';
import { Menu, X, Phone, Mail } from 'lucide-react';
import { useState } from 'react';
import LoginButton from './LoginButton';
import ContactDialog from './ContactDialog';
import AdminLoginDialog from './AdminLoginDialog';
import { Button } from '@/components/ui/button';
import { useIsCallerAdmin } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useAdminAuth } from '../hooks/useAdminAuth';

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [adminLoginOpen, setAdminLoginOpen] = useState(false);
  const { identity } = useInternetIdentity();
  const { data: isAdmin } = useIsCallerAdmin();
  const { isAdminAuthenticated } = useAdminAuth();
  const isAuthenticated = !!identity;

  // Show admin dashboard if either Internet Identity admin OR admin login authenticated
  const showAdminDashboard = (isAuthenticated && isAdmin) || isAdminAuthenticated;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Support Contact Banner - Desktop Only */}
      <div className="hidden border-b border-border/40 bg-muted/30 py-2 lg:block">
        <div className="container mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex-1" />
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <span className="font-medium">For Support Call or Email us:</span>
            <div className="flex items-center gap-2">
              <Phone className="h-3 w-3" />
              <span>+91-0821-7961693, 91-9742274731</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="h-3 w-3" />
              <a
                href="mailto:info@interaxetech.com"
                className="hover:text-foreground hover:underline"
              >
                info@interaxetech.com
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2">
          <img
            src="/assets/generated/fleetbook-digital-logo-spaced.dim_400x100.png"
            alt="Fleetbook Digital™"
            className="h-14 w-auto sm:h-16"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-4 md:flex">
          <Link
            to="/"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Home
          </Link>
          <Link
            to="/subscriptions"
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Subscriptions
          </Link>
          <button
            onClick={() => setAdminLoginOpen(true)}
            className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            Admin Login
          </button>
          {showAdminDashboard && (
            <Link
              to="/admin"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Admin Dashboard
            </Link>
          )}
          <ContactDialog />
          <Button
            asChild
            variant="secondary"
            size="sm"
            className="bg-primary/10 hover:bg-primary/20"
          >
            <a
              href="https://www.Fleetbook.co.in"
              target="_blank"
              rel="noopener noreferrer"
            >
              Login for existing users
            </a>
          </Button>
          <LoginButton />
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {mobileMenuOpen && (
        <div className="border-t border-border/40 bg-background md:hidden">
          <nav className="container mx-auto flex flex-col gap-4 px-4 py-4">
            {/* Mobile Support Contact */}
            <div className="rounded-lg bg-muted/50 p-3 text-xs">
              <p className="mb-2 font-medium text-foreground">For Support:</p>
              <div className="space-y-1 text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Phone className="h-3 w-3" />
                  <span>+91-0821-7961693, 91-9742274731</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="h-3 w-3" />
                  <a
                    href="mailto:info@interaxetech.com"
                    className="hover:text-foreground hover:underline"
                  >
                    info@interaxetech.com
                  </a>
                </div>
              </div>
            </div>

            <Link
              to="/"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              onClick={() => setMobileMenuOpen(false)}
            >
              Home
            </Link>
            <Link
              to="/subscriptions"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              onClick={() => setMobileMenuOpen(false)}
            >
              Subscriptions
            </Link>
            <button
              onClick={() => {
                setAdminLoginOpen(true);
                setMobileMenuOpen(false);
              }}
              className="text-left text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Admin Login
            </button>
            {showAdminDashboard && (
              <Link
                to="/admin"
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                onClick={() => setMobileMenuOpen(false)}
              >
                Admin Dashboard
              </Link>
            )}
            <ContactDialog />
            <Button
              asChild
              variant="secondary"
              size="sm"
              className="bg-primary/10 hover:bg-primary/20"
            >
              <a
                href="https://www.Fleetbook.co.in"
                target="_blank"
                rel="noopener noreferrer"
              >
                Login for existing users
              </a>
            </Button>
            <LoginButton />
          </nav>
        </div>
      )}

      <AdminLoginDialog isOpen={adminLoginOpen} onOpenChange={setAdminLoginOpen} />
    </header>
  );
}
