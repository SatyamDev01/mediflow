'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function GlobalNav() {
  const pathname = usePathname();

  const isActive = (href) => {
    if (href === '/') {
      return pathname === '/';
    }
    return pathname.startsWith(href);
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/patient', label: 'Patient Timeline' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/provider', label: 'Provider View' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-[#0A1628] text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo/Brand */}
          <Link href="/" className="text-2xl font-bold flex-shrink-0">
            MediFlow
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center space-x-1">
            {navLinks.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  isActive(href)
                    ? 'bg-[#2563EB] text-white'
                    : 'text-gray-300 hover:bg-gray-800'
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          {/* Register Button */}
          <Link href="/patient" className="ml-4 bg-[#2563EB] hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition flex-shrink-0">
            + Register
          </Link>
        </div>
      </div>
    </nav>
  );
}
