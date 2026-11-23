/** The lab's 24-px stroke icons. Each is decorative; its button carries the name. */
const PATHS: Record<string, React.ReactNode> = {
  chat: <><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.2 3.2c-.5.4-1.3 0-1.3-.6V17h0A1.5 1.5 0 0 1 4 15.5z" /><path d="M8.5 10.5h7M8.5 13.5h4" /></>,
  play: <path d="M7 5l12 7-12 7z" fill="currentColor" />,
  pause: <path d="M8 5v14M16 5v14" />,
  back: <path d="M15 6l-6 6 6 6" />,
  fwd: <path d="M9 6l6 6-6 6" />,
  route: <path d="M5 5h9a4 4 0 0 1 0 8H10a4 4 0 0 0 0 8h9" />,
  bolt: <path d="M13 3L5 13h6l-1 8 8-10h-6z" />,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  pin: <><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  pen: <path d="M4 20l4-1 11-11-3-3L5 16z" />,
  cut: <><circle cx="6" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M8.5 7.5L20 19M8.5 16.5L20 5" /></>,
  down: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  send: <path d="M4 12l16-8-6 16-2-7z" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  chev: <path d="M6 9l6 6 6-6" />,
  wave: <path d="M3 12h2M7 8v8M11 5v14M15 9v6M19 11v2" />,
  more: <><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></>,
  cursor: <path d="M5 3l14 7.5-6 1.8-2.6 6.2z" />,
  comment: <><path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v8a2.5 2.5 0 0 1-2.5 2.5H11l-4.2 3.2c-.5.4-1.3 0-1.3-.6V17h0A1.5 1.5 0 0 1 4 15.5z" /><path d="M12 7.5v6M9 10.5h6" /></>,
  folder: <path d="M3 6.5A1.5 1.5 0 0 1 4.5 5H9l2 2.5h8.5A1.5 1.5 0 0 1 21 9v9.5a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 18.5z" />,
  file: <><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /></>,
  image: <><rect x="3.5" y="4.5" width="17" height="15" rx="1.5" /><circle cx="9" cy="10" r="1.8" /><path d="M4 18l5.5-5.5 4 4 2.5-2.5 4 4" /></>,
  film: <><rect x="3.5" y="5" width="17" height="14" rx="1.5" /><path d="M7.5 5v14M16.5 5v14M3.5 9.5h4M3.5 14.5h4M16.5 9.5h4M16.5 14.5h4" /></>,
  music: <><path d="M9 17.5V5.5l10-2v12" /><circle cx="6.5" cy="17.5" r="2.5" /><circle cx="16.5" cy="15.5" r="2.5" /></>,
  font: <path d="M5 19l5.5-14h3L19 19M7.5 13.5h9" />,
  search: <><circle cx="11" cy="11" r="6" /><path d="M20 20l-4.5-4.5" /></>,
  trash: <path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13" />,
  minus: <path d="M5 12h14" />,
  safe: <><rect x="3" y="5" width="18" height="14" rx="1.5" strokeDasharray="2.5 2" /><rect x="7" y="8.5" width="10" height="7" rx="1" /></>,
}

export type IconName = keyof typeof PATHS

export function Icon({ name }: { name: IconName }) {
  return (
    <svg className="i" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {PATHS[name]}
    </svg>
  )
}
