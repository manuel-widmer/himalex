import { Link, createFileRoute } from '@tanstack/react-router'
import {
  Asterisk,
  BookOpen,
  CaseSensitive,
  CircleHelp,
  Languages,
} from 'lucide-react'

export const Route = createFileRoute('/')({ component: App })

function App() {
  const features = [
    {
      icon: <Languages className="w-12 h-12 text-sky-950" />,
      link: '/languages',
      title: 'Languages',
      description: 'Get an overview of the West Himalayish languages.',
    },
    {
      icon: <Asterisk className="w-12 h-12 text-sky-950" />,
      link: '/cognate-sets',
      title: 'Cognate sets',
      description: 'Explore related words across languages.',
    },
    {
      icon: <CaseSensitive className="w-12 h-12 text-sky-950" />,
      link: '/lexical-items',
      title: 'Lexical items',
      description: 'Search and browse words by form, meaning or language.',
    },
    {
      icon: <BookOpen className="w-12 h-12 text-sky-950" />,
      link: '/sources',
      title: 'Sources',
      description: 'See the sources and fieldwork data behind Himalex.',
    },
    {
      icon: (
        <CircleHelp className="w-12 h-12 text-sky-950" aria-hidden="true" />
      ),
      link: '/about',
      title: 'About',
      description:
        'Learn about the project and key concepts underlying this project.',
    },
  ]

  return (
    <div className="min-h-screen bg-white">
      <section className="relative pt-20 pb-10 px-6 text-center overflow-hidden">
        <div className="relative max-w-5xl mx-auto">
          <div className="flex items-center justify-center gap-6 mb-6">
            <h1 className="text-6xl md:text-7xl font-semibold">
              <span className="text-sky-950">HIMALEX</span>
            </h1>
          </div>
          <p className="text-2xl md:text-3xl text-gray-600 mb-4 font-light">
            The comparative lexical database of West Himalayish languages
          </p>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto mb-8">
            HIMALEX is a historical-comparative online dictionary of the West
            Himalayish languages, a group of fourteen Sino-Tibetan languages
            spoken in the North Indian Himalayas.
          </p>
        </div>
      </section>

      <section className="pb-16 px-6 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {features.map((feature) => (
            <Link key={feature.link} to={feature.link}>
              <div className="rounded-xl p-6 border border-gray-200 hover:border-gray-300 transition-all duration-300 hover:shadow-md hover:shadow-gray-400">
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-sky-950 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  )
}
