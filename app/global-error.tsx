'use client';

export default function GlobalError({reset}: {error: Error & {digest?: string}; reset: () => void}) {
  return (
    <html lang="en">
      <body style={{margin: 0, background: '#061e18', color: '#f4f1e8', fontFamily: 'Arial, sans-serif'}}>
        <main style={{minHeight: '100svh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start', gap: '1.25rem', padding: '3rem clamp(1.5rem, 5vw, 6rem)'}}>
          <p style={{margin: 0, color: '#cfbd7c', fontSize: '0.75rem', letterSpacing: '0.2em'}}>ERROR</p>
          <h1 style={{margin: 0, fontFamily: 'Georgia, serif', fontWeight: 400, fontSize: 'clamp(2rem, 5vw, 4rem)'}}>Something went wrong</h1>
          <button
            type="button"
            onClick={reset}
            style={{padding: '0.875rem 1.5rem', background: '#efbf04', color: '#061e18', border: 0, cursor: 'pointer', fontSize: '1rem'}}
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  );
}
