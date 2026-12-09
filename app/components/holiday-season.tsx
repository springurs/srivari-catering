"use client";

import { useState, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";

const snowflakes = Array.from({ length: 56 }, (_, index) => ({
  left: `${(index * 37 + 9) % 100}%`,
  duration: `${12 + index % 12}s`,
  delay: `${-(index * 7 % 23)}s`,
  drift: `${(index % 2 ? 1 : -1) * (22 + index % 45)}px`,
  size: `${index % 5 === 0 ? 16 : 4 + index % 4}px`,
  symbol: index % 5 === 0,
}));

export function HolidaySeason({ children }: { children: ReactNode }) {
  const [snowEnabled, setSnowEnabled] = useState(true);

  return <div className="holiday-theme">
    <div className="holiday-note">
      <span className="holiday-note-star" aria-hidden="true">✧</span>
      <Link className="holiday-top-offer" href="/contact"><strong>10% OFF</strong> all catering orders over $500 <span>· Holiday season</span></Link>
      <button className="holiday-snow-toggle" type="button" aria-pressed={snowEnabled} aria-controls="holiday-snow" onClick={() => setSnowEnabled((enabled) => !enabled)}>
        <span aria-hidden="true">❄</span> Snow {snowEnabled ? "on" : "off"}
      </button>
    </div>
    <div className="holiday-snow" id="holiday-snow" aria-hidden="true" hidden={!snowEnabled}>
      {snowflakes.map((flake, index) => <span key={index} className={`holiday-snowflake${flake.symbol ? " is-crystal" : ""}`} style={{
        left: flake.left, "--snow-duration": flake.duration, "--snow-delay": flake.delay,
        "--snow-drift": flake.drift, "--snow-size": flake.size,
      } as CSSProperties}>{flake.symbol ? "❄" : ""}</span>)}
    </div>
    {children}
  </div>;
}
