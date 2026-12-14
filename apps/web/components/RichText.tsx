import Link from 'next/link';

/**
 * Post body with linked #hashtags and @mentions.
 * Hashtags → /hashtag/<tag> (brand-colored), mentions → /<username>.
 */

// Single capture group so String.split keeps the tokens at odd indices.
const TOKEN_RE = /(#[A-Za-z0-9_]+|@[A-Za-z0-9_]{3,20})/;
const LINK_CLASS = 'link-underline font-semibold';

export function RichText({ content }: { content: string }) {
  const parts = content.split(TOKEN_RE);

  return (
    <p className="whitespace-pre-wrap break-words">
      {parts.map((part, i) => {
        if (i % 2 === 0) return <span key={i}>{part}</span>;
        if (part.startsWith('#')) {
          return (
            <Link
              key={i}
              href={`/hashtag/${encodeURIComponent(part.slice(1).toLowerCase())}`}
              className={LINK_CLASS}
            >
              {part}
            </Link>
          );
        }
        return (
          <Link
            key={i}
            href={`/${encodeURIComponent(part.slice(1))}`}
            className={LINK_CLASS}
          >
            {part}
          </Link>
        );
      })}
    </p>
  );
}
