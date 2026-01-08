'use client';

import Link from 'next/link';

export function Header() {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          <div className="flex items-center space-x-8">
            <Link href="/" className="text-blue-600 hover:text-blue-800 font-medium">
              Página inicial
            </Link>
            <Link href="/auth" className="text-blue-600 hover:text-blue-800 font-medium">
              Entrar
            </Link>
            <Link href="/auth/signup" className="text-blue-600 hover:text-blue-800 font-medium">
              Registre-se
            </Link>
            <Link href="/exercises" className="text-blue-600 hover:text-blue-800 font-medium">
              Exercícios
            </Link>
            <Link href="/apps" className="text-blue-600 hover:text-blue-800 font-medium">
              Aplicativos
            </Link>
            <Link href="/community" className="text-blue-600 hover:text-blue-800 font-medium">
              Comunidade
            </Link>
            <Link href="/blog" className="text-blue-600 hover:text-blue-800 font-medium">
              Blog
            </Link>
            <Link href="/premium" className="text-blue-600 hover:text-blue-800 font-medium">
              Premium
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}