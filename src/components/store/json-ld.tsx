/**
 * Renders a JSON-LD document in a script tag. Server component — the markup
 * is in the initial HTML, which is what crawlers read.
 */
export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
