import { createFileRoute } from '@tanstack/react-router'
import { Asterisk, CaseSensitive, Languages, Quote } from 'lucide-react'
import { Link } from '@tanstack/react-router'

export const Route = createFileRoute('/')({ component: App })

function App() {
  const features = [
    {
      icon: <Languages className="w-12 h-12 text-cyan-400" />,
      link: '/languages',
      title: 'Languages',
      description: 'Take me to an overview of all West Himalayish languages.',
    },
    {
      icon: <Asterisk className="w-12 h-12 text-cyan-400" />,
      link: '/cognate-sets',
      title: 'Cognate sets',
      description: 'Take me to an overview of all cognate sets.',
    },
    {
      icon: <CaseSensitive className="w-12 h-12 text-cyan-400" />,
      link: '/etyma',
      title: 'Forms',
      description: 'Take me to an overview of all etyma.',
    },
    {
      icon: <Quote className="w-12 h-12 text-cyan-400" />,
      link: '/concepts',
      title: 'Concepts',
      description: 'Take me to an overview of all semantic concepts.',
    },
  ]

  return (
    <div className="min-h-screen bg-blue-900">
      <section className="relative py-20 px-6 text-center overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-cyan-500/10 via-blue-500/10 to-purple-500/10"></div>
        <div className="relative max-w-5xl mx-auto">
          <div className="flex items-center justify-center gap-6 mb-6">
            <h1 className="text-6xl md:text-7xl font-semibold text-white">
              <span className="text-gray-300">HIMALEX</span>
            </h1>
          </div>
          <p className="text-2xl md:text-3xl text-gray-300 mb-4 font-light">
            The comparative lexical database of West Himalayish languages
          </p>
          <p className="text-lg text-gray-300 max-w-3xl mx-auto mb-8">
            HIMALEX is a historical-comparative online dictionary of the West
            Himalayish languages, a group of fourteen Sino-Tibetan languages
            spoken in the North Indian Himalayas.
          </p>
        </div>
      </section>

      <section className="py-16 px-6 max-w-5xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
          {features.map((feature, index) => (
            <Link to={feature.link}>
              <div
                key={index}
                className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-xl p-6 hover:border-cyan-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-cyan-500/10"
              >
                <div className="mb-4">{feature.icon}</div>
                <h3 className="text-xl font-semibold text-white mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-400 leading-relaxed">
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
