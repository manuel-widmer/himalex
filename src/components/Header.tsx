import { Link } from '@tanstack/react-router'
import { Menu, X } from 'lucide-react'
import { useState } from 'react'

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <>
      <header className="p-4 flex items-center bg-sky-950 text-white shadow-lg">
        <button
          onClick={() => setIsOpen((v) => !v)}
          className="p-2 hover:bg-sky-900 rounded-lg transition-colors cursor-pointer"
          aria-label="Open menu"
        >
          <Menu size={24} />
        </button>
        <h1 className="ml-4 text-2xl font-semibold">
          <Link to="/">HIMALEX</Link>
        </h1>
      </header>

      <aside
        className={`fixed top-0 left-0 h-full w-80 bg-sky-950 text-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-4">
          <h2 className="text-xl font-bold">Navigation</h2>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 hover:bg-sky-900 rounded-lg transition-colors cursor-pointer"
            aria-label="Close menu"
          >
            <X size={24} />
          </button>
        </div>

        <nav className="flex-1 p-4 overflow-y-auto">
          <Link
            to="/"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-sky-900 transition-colors mb-2"
            activeProps={{
              className:
                'flex items-center gap-3 p-3 rounded-lg bg-sky-700 hover:bg-sky-800 transition-colors mb-2',
            }}
          >
            <span className="font-medium">Home</span>
          </Link>

          {/* Demo Links Start */}

          <Link
            to="/languages"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-sky-900 transition-colors mb-2"
            activeProps={{
              className:
                'flex items-center gap-3 p-3 rounded-lg bg-sky-700 hover:bg-sky-800 transition-colors mb-2',
            }}
          >
            <span className="font-medium">Languages</span>
          </Link>

          <Link
            to="/cognate-sets"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-sky-900 transition-colors mb-2"
            activeProps={{
              className:
                'flex items-center gap-3 p-3 rounded-lg bg-sky-700 hover:bg-sky-800 transition-colors mb-2',
            }}
          >
            <span className="font-medium">Cognate Sets</span>
          </Link>

          <Link
            to="/lexical-items"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-sky-900 transition-colors mb-2"
            activeProps={{
              className:
                'flex items-center gap-3 p-3 rounded-lg bg-sky-700 hover:bg-sky-800 transition-colors mb-2',
            }}
          >
            <span className="font-medium">Lexical items</span>
          </Link>

          <Link
            to="/sources"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-sky-900 transition-colors mb-2"
            activeProps={{
              className:
                'flex items-center gap-3 p-3 rounded-lg bg-sky-700 hover:bg-sky-800 transition-colors mb-2',
            }}
          >
            <span className="font-medium">Sources</span>
          </Link>

          <Link
            to="/about"
            onClick={() => setIsOpen(false)}
            className="flex items-center gap-3 p-3 rounded-lg hover:bg-sky-900 transition-colors mb-2"
            activeProps={{
              className:
                'flex items-center gap-3 p-3 rounded-lg bg-sky-700 hover:bg-sky-800 transition-colors mb-2',
            }}
          >
            <span className="font-medium">About</span>
          </Link>
        </nav>
        <nav
          aria-label="Legal"
          className="flex flex-wrap gap-4 border-t border-sky-800 p-4 text-sm"
        >
          <Link
            to="/impressum"
            onClick={() => setIsOpen(false)}
            className="hover:underline"
          >
            Impressum
          </Link>
          <Link
            to="/privacy"
            onClick={() => setIsOpen(false)}
            className="hover:underline"
          >
            Privacy statement
          </Link>
        </nav>
      </aside>
    </>
  )
}
