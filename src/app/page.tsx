import type { CSSProperties } from "react";
import { cacheLife } from "next/cache";
import Entrance from "@/components/Entrance";
import HalftoneBackground from "@/components/HalftoneBackground";
import Reveal from "@/components/Reveal";
import { achievements, education, experience, openSource, profile, skills, work } from "@/data/profile";

const pad = (n: number) => String(n).padStart(2, "0");
// Stagger helpers: --d is a delay in ms, --i an index the CSS multiplies.
const d = (ms: number) => ({ "--d": ms }) as CSSProperties;
const i = (n: number, ms = 0) => ({ "--i": n, "--d": ms }) as CSSProperties;

// Splits text into characters that rise one after another.
function Chars({ text }: { text: string }) {
  return (
    <>
      {Array.from(text).map((ch, n) => (
        <span className="ch" aria-hidden="true" style={i(n)} key={n}>
          {ch}
        </span>
      ))}
    </>
  );
}

// Cached so the page stays static, but refreshed daily so the year never goes stale.
async function Year() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

// A heading that rises out of its own mask, with a count on the right.
function SectionHead({ id, title, count }: { id: string; title: string; count: number }) {
  return (
    <div className="sec-head">
      <div className="mask" data-reveal="rise">
        <h2 id={id}>{title}</h2>
      </div>
      <div className="mask" data-reveal="rise" style={d(120)}>
        <div className="count">({pad(count)})</div>
      </div>
    </div>
  );
}

export default function Home() {
  return (
    <>
      <HalftoneBackground />
      <div className="page" id="page">
        <div className="wrap">
          <header>
            <div className="mask">
              <div className="top-in" id="hdr">
                <div className="top-name">
                  {profile.firstName} {profile.lastName}
                </div>
                <nav className="top-nav" aria-label="Sections">
                  <a className="ul" href="#work">Work</a>
                  <a className="ul" href="#experience">Experience</a>
                  <a className="ul" href="#open-source">Open source</a>
                  <a className="ul" href={profile.resumeUrl} target="_blank" rel="noreferrer">Résumé</a>
                  <a className="ul" href="#contact">Contact</a>
                </nav>
              </div>
            </div>
            <div className="rule" id="hrule" />
          </header>

          <main>
            <h1 className="hero" aria-label={`${profile.firstName} ${profile.lastName}.`}>
              <span className="lmask" aria-hidden="true">
                <span className="lin" id="l1">{profile.firstName}</span>
              </span>
              <span className="lmask" aria-hidden="true">
                <span className="lin" id="l2">
                  {profile.lastName}
                  <span className="slot" id="heroSlot" />
                </span>
              </span>
            </h1>

            <section className="intro" id="intro">
              <div className="rule thin" id="irule" />
              <div className="split">
                <div className="mask side">
                  <div className="facts" id="ilab">
                    <div>{profile.status}</div>
                    <div>{profile.location}</div>
                  </div>
                </div>
                <div className="mask grow">
                  <p id="ip">{profile.intro}</p>
                </div>
              </div>
            </section>

            <section className="work" id="work" aria-labelledby="work-title">
              <div className="mask">
                <div className="sec-head" id="whead">
                  <h2 id="work-title">Selected work</h2>
                  <div className="count">({pad(work.length)})</div>
                </div>
              </div>
              <div className="mask">
                <div className="cols" id="wcols" aria-hidden="true">
                  <div className="c-no">No.</div>
                  <div className="c-name">Project</div>
                  <div className="c-type">Type</div>
                  <div className="c-stack">Stack</div>
                  <div className="c-toggle" />
                </div>
              </div>
              <div className="rows">
                {work.map((p, n) => (
                  <div className="mask rmask" key={p.name}>
                    <details className="row-item">
                      <summary className="row">
                        <span className="c-no">{pad(n + 1)}</span>
                        <span className="c-name">{p.name}</span>
                        <span className="c-type">{p.kind}</span>
                        <span className="c-stack">{p.stack}</span>
                        <span className="c-toggle" aria-hidden="true" />
                      </summary>
                      <ul className="row-body">
                        {p.points.map((pt, k) => (
                          <li key={pt} style={i(k)}>{pt}</li>
                        ))}
                        {p.repo && (
                          <li style={i(p.points.length)}>
                            <a className="ul" href={p.repo} target="_blank" rel="noreferrer" aria-label={`${p.name} source on GitHub`}>
                              Source on GitHub ↗
                            </a>
                          </li>
                        )}
                      </ul>
                    </details>
                  </div>
                ))}
              </div>
            </section>

            <div data-later="">
              <section className="experience" id="experience" aria-labelledby="exp-title">
                <SectionHead id="exp-title" title="Experience" count={experience.length} />
                <div className="exp-list">
                  {experience.map((e) => (
                    <article className="exp" key={e.company}>
                      <div className="rule thin" data-reveal="rule" />
                      <div className="exp-in">
                        <div className="exp-dates" data-reveal="pop">
                          <span className="exp-mark" aria-hidden="true" />
                          <span className="mask"><span className="rv">{e.dates}</span></span>
                        </div>
                        <div className="exp-main">
                          <div className="mask" data-reveal="rise" style={d(80)}>
                            <h3>
                              {e.role} <span className="at">at {e.company}</span>
                            </h3>
                          </div>
                          <div className="mask" data-reveal="rise" style={d(160)}>
                            <div className="exp-place">{e.place}</div>
                          </div>
                          <ul data-reveal="stagger" style={d(240)}>
                            {e.points.map((pt, k) => (
                              <li key={pt} style={i(k, 240)}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </article>
                  ))}
                  <div className="rule thin" data-reveal="rule" />
                </div>
              </section>

              <section className="experience" id="open-source" aria-labelledby="oss-title">
                <SectionHead id="oss-title" title="Open source" count={openSource.length} />
                <div className="exp-list">
                  {openSource.map((o) => (
                    <article className="exp" key={o.project}>
                      <div className="rule thin" data-reveal="rule" />
                      <div className="exp-in">
                        <div className="exp-dates" data-reveal="pop">
                          <span className="exp-mark" aria-hidden="true" />
                          <span className="mask"><span className="rv">{o.dates}</span></span>
                        </div>
                        <div className="exp-main">
                          <div className="mask" data-reveal="rise" style={d(80)}>
                            <h3>
                              <a className="ul" href={o.url} target="_blank" rel="noreferrer">{o.project} ↗</a>{" "}
                              <span className="at">by {o.owner}</span>
                            </h3>
                          </div>
                          <div className="mask" data-reveal="rise" style={d(160)}>
                            <div className="exp-place">{o.about}</div>
                          </div>
                          <ul data-reveal="stagger" style={d(240)}>
                            {o.points.map((pt, k) => (
                              <li key={pt.text} style={i(k, 240)}>
                                {pt.text}
                                {pt.prs.map((pr) => (
                                  <a className="pr" key={pr} href={`${o.url}/pull/${pr}`} target="_blank" rel="noreferrer" aria-label={`Pull request ${pr} on GitHub`}>
                                    #{pr}
                                  </a>
                                ))}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </article>
                  ))}
                  <div className="rule thin" data-reveal="rule" />
                </div>
              </section>

              <section className="block" aria-labelledby="bg-title">
                <div className="mask side" data-reveal="rise">
                  <h2 className="label" id="bg-title">Background</h2>
                </div>
                <div className="grid2">
                  <div className="fact">
                    <div className="mask" data-reveal="rise"><h3 className="fact-title">Education</h3></div>
                    <div className="rule thin" data-reveal="rule" style={d(80)} />
                    <p data-reveal="stagger" style={d(160)}>
                      <strong style={i(0, 160)}>{education.degree}</strong>
                      <span style={i(1, 160)}>{education.school}, {education.place}</span>
                      <span className="muted" style={i(2, 160)}>{education.dates}</span>
                    </p>
                  </div>
                  <div className="fact">
                    <div className="mask" data-reveal="rise" style={d(100)}><h3 className="fact-title">Achievements</h3></div>
                    <div className="rule thin" data-reveal="rule" style={d(180)} />
                    {achievements.map((a) => (
                      <p key={a.title} data-reveal="stagger" style={d(260)}>
                        <strong style={i(0, 260)}>{a.title}</strong>
                        <span className="muted" style={i(1, 260)}>{a.year}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </section>

              <section className="block" aria-labelledby="tk-title">
                <div className="mask side" data-reveal="rise">
                  <h2 className="label" id="tk-title">Toolkit</h2>
                </div>
                <div className="grid-skills">
                  {skills.map((s, n) => (
                    <div className="fact" key={s.group}>
                      <div className="mask" data-reveal="rise" style={d(n * 90)}><h3 className="fact-title">{s.group}</h3></div>
                      <div className="rule thin" data-reveal="rule" style={d(n * 90 + 80)} />
                      <ul className="skill-list" data-reveal="stagger">
                        {s.items.map((it, k) => (
                          <li key={it} style={i(k, n * 90 + 160)}>{it}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <footer className="contact" id="contact">
                <div className="rule" data-reveal="rule" />
                <div className="mask" data-reveal="rise" style={d(100)}>
                  <h2 className="label">Contact</h2>
                </div>
                <div className="mask contact-mask" data-reveal="chars">
                  <a className="contact-mail" href={`mailto:${profile.email}`} aria-label={`Email ${profile.email}`}>
                    <Chars text={profile.email} />
                  </a>
                </div>
                <div className="contact-foot" data-reveal="stagger">
                  <a className="ul" style={i(0, 500)} href={profile.github.url} target="_blank" rel="noreferrer">
                    GitHub ↗
                  </a>
                  {profile.linkedin.url && (
                    <a className="ul" style={i(1, 500)} href={profile.linkedin.url} target="_blank" rel="noreferrer">
                      {profile.linkedin.label} ↗
                    </a>
                  )}
                  <a className="ul" style={i(2, 500)} href={profile.resumeUrl} target="_blank" rel="noreferrer">
                    Résumé (PDF) ↗
                  </a>
                  <a className="ul" style={i(3, 500)} href={profile.phone.href}>
                    {profile.phone.label}
                  </a>
                </div>
                {/* The entrance engine shows these once the intro has finished */}
                <div className="contact-end">
                  <div className="replay">
                    <button id="replay" type="button" hidden>
                      <span className="ico-play" aria-hidden="true" />
                      Replay intro
                    </button>
                    <button id="sound" type="button" aria-label="Replay intro with sound" hidden>
                      <span className="ico-sound" aria-hidden="true"><i /><i /><i /></span>
                      With sound
                    </button>
                  </div>
                  <div className="muted small">
                    © <Year /> {profile.firstName} {profile.lastName}
                  </div>
                </div>
              </footer>
            </div>
          </main>
        </div>
      </div>
      <Entrance words={profile.entranceWords} />
      <Reveal />
    </>
  );
}
