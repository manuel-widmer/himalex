import { createFileRoute } from '@tanstack/react-router'

import { getLexicalItemCountsFn } from '@/server/functions/lexical-items/get-lexical-item-counts.function'

export const Route = createFileRoute('/about/')({
  loader: () => getLexicalItemCountsFn(),
  component: RouteComponent,
})

const numberFormatter = new Intl.NumberFormat('en')

function RouteComponent() {
  const { attested, protoWestHimalayish } = Route.useLoaderData()

  return (
    <main className="space-y-4 p-10">
      <h1 className="text-2xl font-bold">About</h1>

      <p className="pb-6">
        Himalex is a web application that grew out of an ongoing research
        project on the historical-comparative grammar of West Himalayish, a
        subgroup of fifteen Sino-Tibetan languages spoken in the North Indian
        Himalayas. The application allows you to browse lexical items from
        individual languages, compare them across the subgroup, and explore the
        cognate sets that trace them back to a common ancestor. The database
        contains {numberFormatter.format(attested)} lexical items from attested
        West Himalayish languages and{' '}
        {numberFormatter.format(protoWestHimalayish)} reconstructed Proto-West
        Himalayish lexical items.
      </p>

      <h1 className="text-2xl font-bold">Glossary</h1>

      <p>
        The following glossary explains important terms and concepts used in
        this application.
      </p>

      <h2 className="text-xl font-bold">Lexical items</h2>

      <p>
        A lexical item is a single entry in the vocabulary of a language, i.e. a
        particular word form paired with a particular meaning, e.g. Bunan{' '}
        <em>soti</em> "water". In Himalex, each lexical item records a form from
        one West Himalayish language together with its meaning and its source.
        Lexical items are the building blocks of the database: comparing them
        across languages lets us group them into cognate sets.
      </p>

      <h2 className="text-xl font-bold">Cognates and cognate sets</h2>

      <p>
        Cognates are words in related languages that go back to a common
        ancestral form. A cognate set is a group of such words. English{' '}
        <em>water</em> and German <em>Wasser</em> are a simple example. Cognate
        sets are the basic material for studying the history of related
        languages. A sufficiently large collection of cognates reveals
        systematic sound correspondences between languages. The English{' '}
        <em>t</em> in <em>water</em>, for example, regularly matches German{' '}
        <em>ss</em>, as also in <em>better</em> vs. <em>besser</em> or{' '}
        <em>eat</em> vs. <em>essen</em>. Such correspondences make it possible
        to reconstruct words of ancestral languages that were never written
        down. For Proto-Germanic, the common ancestor of English and German, we
        can reconstruct the word *<em>watōr</em> "water". The asterisk marks a
        reconstructed form. It is not attested in any written source, but has
        been inferred by systematically comparing its descendants in the
        Germanic languages.
      </p>

      <h2 className="text-xl font-bold">Sino-Tibetan</h2>

      <p>
        Sino-Tibetan is one of the largest language families in the world. Its
        several hundred languages are spoken by well over a billion people, from
        China across the Himalayas to Myanmar and northeastern India. The
        best-known members are Chinese, Tibetan and Burmese, but most
        Sino-Tibetan languages are spoken by small communities, and many of them
        are still poorly documented. Their common origin can be seen in cognates
        shared across the family. The word for "five", for example, is{' '}
        <em>lnga</em> in Written Tibetan, <em>ŋa</em> in Burmese and *
        <em>C.ŋˤaʔ</em> in Old Chinese, all going back to a Proto-Sino-Tibetan
        form reconstructed as *<em>l-ŋa</em> or *<em>b-ŋa</em>. When and where
        Proto-Sino-Tibetan was spoken and how the family divides into branches
        are questions still debated.
      </p>

      <h2 className="text-xl font-bold">West Himalayish</h2>

      <p>
        West Himalayish is a subgroup of Sino-Tibetan made up of fifteen
        languages, spoken mainly in the Indian states of Himachal Pradesh and
        Uttarakhand. Most West Himalayish languages are spoken by only a few
        thousand people or fewer, and almost all of them are severely
        endangered. The shared ancestor of the subgroup, Proto-West Himalayish,
        can be reconstructed by systematically comparing the modern languages,
        and Himalex is designed to support this work, both within the subgroup
        and as a contribution to Sino-Tibetan comparative research more broadly.
      </p>
    </main>
  )
}
