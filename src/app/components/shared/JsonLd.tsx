type JsonLdProps = {
  data: Record<string, unknown> | Record<string, unknown>[];
};

/** Server Component — JSON-LD skriptini səhifəyə əlavə edir. */
export default function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
