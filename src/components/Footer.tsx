'use client';

import Link from 'next/link';

export function Footer() {
  return (
    <footer className="bg-gray-50 border-t border-gray-200 mt-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Sobre</h3>
            <ul className="space-y-2">
              <li><Link href="/" className="text-blue-600 hover:text-blue-800">Contador de calorias</Link></li>
              <li><Link href="/blog" className="text-blue-600 hover:text-blue-800">Blog</Link></li>
              <li><Link href="/terms" className="text-blue-600 hover:text-blue-800">Termos</Link></li>
              <li><Link href="/privacy" className="text-blue-600 hover:text-blue-800">Privacidade</Link></li>
              <li><Link href="/contact" className="text-blue-600 hover:text-blue-800">Contato</Link></li>
              <li><Link href="/api" className="text-blue-600 hover:text-blue-800">API</Link></li>
              <li><Link href="/jobs" className="text-blue-600 hover:text-blue-800">Vagas</Link></li>
              <li><Link href="/feedback" className="text-blue-600 hover:text-blue-800">Feedback</Link></li>
              <li><Link href="/community-guidelines" className="text-blue-600 hover:text-blue-800">Regras da comunidade</Link></li>
              <li><Link href="/cookies" className="text-blue-600 hover:text-blue-800">Preferências de cookies</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 mb-4">Privacidade</h3>
            <ul className="space-y-2">
              <li><Link href="/california-privacy" className="text-blue-600 hover:text-blue-800">Opções de privacidade da Califórnia</Link></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-200 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex flex-wrap gap-4 mb-4 md:mb-0">
              <span className="text-gray-600">English</span>
              <span className="text-gray-600">Deutsch</span>
              <span className="text-gray-600">Español</span>
              <span className="text-gray-600">Français</span>
              <span className="text-gray-600">Português (Brasil)</span>
              <span className="text-gray-600">Italiano</span>
              <span className="text-gray-600">Norsk</span>
              <span className="text-gray-600">Nederlands</span>
              <span className="text-gray-600">Pусский</span>
              <span className="text-gray-600">Svensk</span>
              <span className="text-gray-600">Dansk</span>
              <span className="text-gray-600">한국어</span>
              <span className="text-gray-600">日本語</span>
              <span className="text-gray-600">中文(简体)</span>
              <span className="text-gray-600">中文(台灣)</span>
            </div>
            <div className="text-gray-600">
              © 2026 MyFitnessPal, Inc.
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}