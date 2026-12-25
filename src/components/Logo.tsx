/** The brand mark: a play triangle built from panels, the 3D sculpture in miniature. */
export function Logo() {
  const rows = [1, 2, 3, 2, 1];
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" className="logo">
      {rows.flatMap((n, r) =>
        Array.from({ length: n }, (_, c) => (
          <rect key={`${r}${c}`} x={2.2 + c * 6.8} y={1.5 + r * 4.3} width="6" height="3.6" rx="0.6" data-col={c} />
        )),
      )}
    </svg>
  );
}
