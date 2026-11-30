const socials = [
  {
    name: "GitHub",
    href: "https://github.com/jdh4601",
    path: "M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.09c-3.14.68-3.8-1.33-3.8-1.33-.52-1.3-1.26-1.65-1.26-1.65-1.03-.7.08-.69.08-.69 1.14.08 1.73 1.17 1.73 1.17 1.01 1.73 2.65 1.23 3.3.94.1-.73.4-1.23.72-1.51-2.5-.29-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.99 0 0 .95-.3 3.1 1.16a10.7 10.7 0 0 1 5.64 0c2.15-1.46 3.1-1.16 3.1-1.16.61 1.56.23 2.71.11 2.99.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.26-5.14 5.54.4.35.76 1.04.76 2.09v3.1c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z",
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/donghyun10/",
    path: "M20.45 2H3.55C2.69 2 2 2.68 2 3.52v16.96c0 .84.69 1.52 1.55 1.52h16.9c.86 0 1.55-.68 1.55-1.52V3.52c0-.84-.69-1.52-1.55-1.52ZM7.93 18.75H4.98V9.2h2.95v9.55ZM6.45 7.9a1.71 1.71 0 1 1 0-3.42 1.71 1.71 0 0 1 0 3.42Zm12.3 10.85H15.8V14.1c0-1.11-.02-2.54-1.55-2.54-1.55 0-1.79 1.21-1.79 2.46v4.73H9.51V9.2h2.83v1.3h.04c.39-.74 1.36-1.52 2.79-1.52 2.99 0 3.58 1.97 3.58 4.53v5.24Z",
  },
  {
    name: "Substack",
    href: "https://hynfinity.substack.com/",
    path: "M3 3h18v2H3V3Zm0 4h18v2H3V7Zm0 4h18v11l-9-5-9 5V11Z",
  },
];
export function Socials() {
  return (
    <div className="social-links">
      {socials.map((s) => (
        <a key={s.name} href={s.href} target="_blank" rel="noreferrer">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d={s.path} />
          </svg>
          <span>{s.name}</span>
        </a>
      ))}
      <a className="contact-email" href="mailto:donghyun.jeong.main@gmail.com">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 4h18a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm1 2 8 6 8-6H4Zm16 2.5-8 6-8-6V18h16V8.5Z" />
        </svg>
        <span>donghyun.jeong.main@gmail.com</span>
      </a>
    </div>
  );
}
