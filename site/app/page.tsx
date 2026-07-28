"use client";

import { useState, type ReactNode } from "react";

type Device = "mac" | "android" | "others";

const deviceCopy: Record<
  Device,
  {
    number: string;
    title: string;
    description: string;
    href: string;
    download?: boolean;
    cta: string;
    instructions: ReactNode;
  }
> = {
  mac: {
    number: "SURFACE / 01",
    title: "Mac",
    description:
      "A single .command launcher contains the complete calculator and opens it in your default browser.",
    href: "/Calculator.command",
    download: true,
    cta: "DOWNLOAD CALCULATOR.COMMAND",
    instructions: (
      <>
        <h3>OPEN A .COMMAND ON A MAC — 101</h3>
        <ol>
          <li>Download Calculator.command to Downloads.</li>
          <li>Open Terminal and run these three lines exactly.</li>
          <li>
            If macOS asks, Control-click the file and choose Open, or approve
            it in Privacy &amp; Security.
          </li>
        </ol>
        <pre>{`cd ~/Downloads
chmod +x "Calculator.command"
./"Calculator.command"`}</pre>
        <p className="boundary">
          The launcher does not request administrator access or alter
          Gatekeeper settings.
        </p>
      </>
    ),
  },
  android: {
    number: "SURFACE / 02",
    title: "Android",
    description:
      "An offline Android package with the same self-contained calculation engine and local data model.",
    href: "/Calculator.apk",
    download: true,
    cta: "DOWNLOAD CALCULATOR.APK",
    instructions: (
      <>
        <h3>INSTALL ON ANDROID</h3>
        <ol>
          <li>Download Calculator.apk on the Android device.</li>
          <li>
            Open the file and allow installation from that browser or file
            manager if Android asks.
          </li>
          <li>
            Install, then disable the temporary “install unknown apps”
            permission if you no longer need it.
          </li>
        </ol>
        <p className="boundary">
          The app has no network permission. It does not install, clone, hide
          or remove other applications.
        </p>
      </>
    ),
  },
  others: {
    number: "SURFACE / 03",
    title: "Web / other",
    description:
      "Run the online copy or download the single HTML file. Once loaded, calculation stays in your browser.",
    href: "/Calculator.html",
    cta: "TRY ONLINE",
    instructions: (
      <>
        <h3>ONE FILE, NO BUILD STEP</h3>
        <ol>
          <li>Open Calculator.html online or download it.</li>
          <li>
            Use a modern browser with JavaScript, Web Workers, local storage
            and Web Crypto.
          </li>
          <li>
            Your preferences and encrypted workspace stay in that browser
            profile.
          </li>
        </ol>
        <a className="textLink" href="/Calculator.html" download>
          DOWNLOAD THE SINGLE HTML →
        </a>
      </>
    ),
  },
};

const features = [
  ["ARBITRARY PRECISION", "64 to 2,048 significant digits for BigNumber arithmetic."],
  ["SYMBOLIC TOOLS", "Simplification and direct symbolic derivatives."],
  ["LINEAR ALGEBRA", "Matrices, determinants, inverses, eigenvalues, rank and vectors."],
  ["STATISTICS", "Means, medians, variance, deviation, quantiles and correlation."],
  ["NUMBER THEORY", "BigInt Fibonacci, GCD/LCM, primality and factorization helpers."],
  ["COMPLEX PLANE", "Roots, powers and functions with complex values."],
  ["UNITS", "Length, mass, temperature, energy, pressure, speed and more."],
  ["GRAPHING", "Function plotting in a background calculation worker."],
];

export default function Home() {
  const [device, setDevice] = useState<Device>("mac");
  const [copied, setCopied] = useState(false);
  const selected = deviceCopy[device];
  const address = "1G3owA2kPUuYS45XGyj8p8M3kgdHQzePBs";

  async function copyAddress() {
    await navigator.clipboard.writeText(address);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="page">
      <nav>
        <a className="brand" href="#top">
          <span className="brandMark">SPC</span>
          <span>
            <strong>SUPER POWERFUL</strong>
            <small>CALCULATOR / RELEASE 1.0</small>
          </span>
        </a>
        <div className="navLinks">
          <a href="#engine">ENGINE</a>
          <a href="#privacy">PRIVACY</a>
          <a className="open" href="/Calculator.html">
            OPEN CALCULATOR ↗
          </a>
        </div>
      </nav>

      <main id="top">
        <section className="hero">
          <div className="heroCopy">
            <div>
              <p className="eyebrow">
                ARBITRARY-PRECISION / OFFLINE / MULTI-PLATFORM
              </p>
              <h1>
                Do the <span>math.</span>
              </h1>
              <p className="lede">
                A serious mathematical workbench in one self-contained HTML
                file: scientific calculation, symbolic algebra, derivatives,
                matrices, statistics, graphing, number theory and unit
                conversion.
              </p>
              <div className="actions">
                <a className="button primary" href="/Calculator.html">
                  TRY ONLINE — FREE
                </a>
                <a className="button" href="#download">
                  CHOOSE YOUR DEVICE ↓
                </a>
              </div>
            </div>
            <p className="eyebrow">
              NO ACCOUNT / NO TELEMETRY / NO CLOUD REQUIRED
            </p>
          </div>
          <div className="heroIndex">
            <article className="acid">
              <span>PRECISION</span>
              <strong>2,048</strong>
            </article>
            <article className="cyan">
              <span>CALCULATION THREAD</span>
              <strong>WORKER</strong>
            </article>
            <article className="orange">
              <span>PLATFORMS</span>
              <strong>03</strong>
            </article>
            <article>
              <span>PRICE</span>
              <strong>FREE</strong>
            </article>
          </div>
        </section>

        <div className="ticker">
          SCIENTIFIC ✦ ALGEBRA ✦ CALCULUS ✦ STATISTICS ✦ MATRICES ✦
          COMPLEX NUMBERS ✦ NUMBER THEORY ✦ UNITS ✦ GRAPHING
        </div>

        <section id="download">
          <header className="sectionHeader">
            <span>01 / DOWNLOAD</span>
            <h2>Choose your surface</h2>
          </header>
          <div className="deviceTabs" role="tablist" aria-label="Choose device">
            {(["mac", "android", "others"] as Device[]).map(item => (
              <button
                key={item}
                role="tab"
                aria-selected={device === item}
                onClick={() => setDevice(item)}
              >
                {item === "others" ? "OTHERS / WEB" : item.toUpperCase()}
              </button>
            ))}
          </div>
          <div className="devicePanel">
            <div className="deviceSummary">
              <span>{selected.number}</span>
              <h2>{selected.title}</h2>
              <p>{selected.description}</p>
              <a
                className="button primary"
                href={selected.href}
                download={selected.download}
              >
                {selected.cta}
              </a>
            </div>
            <div className="instructions">{selected.instructions}</div>
          </div>
        </section>

        <section id="engine">
          <header className="sectionHeader">
            <span>02 / ENGINE</span>
            <h2>Broad mathematics, one keyboard</h2>
          </header>
          <div className="featureGrid">
            {features.map(([title, description], index) => (
              <article key={title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="privacy" className="privacy">
          <div className="privacyDark">
            <p className="eyebrow">OPTIONAL LOCAL WORKSPACE</p>
            <h2>Your six digits. Your device.</h2>
            <p>
              Create a six-digit PIN or keep calculating without one. Enter
              the PIN as the complete expression and press = to unlock
              AES-GCM encrypted notes and formulas.
            </p>
          </div>
          <div className="privacyTruth">
            <p className="eyebrow">CLEAR SECURITY BOUNDARY</p>
            <h2>Private, not covert.</h2>
            <p>
              The disclosed workspace stays inside the normal browser or app
              sandbox. It does not install or hide other apps or bypass
              operating-system security.
            </p>
          </div>
        </section>

        <section className="support">
          <div>
            <p className="eyebrow">03 / SUPPORT</p>
            <h2>Fuel the next calculation.</h2>
            <p>Support future improvements with Bitcoin.</p>
            <div className="address">
              <code>{address}</code>
              <button onClick={copyAddress}>{copied ? "COPIED" : "COPY"}</button>
            </div>
          </div>
          <figure>
            <img
              src="/assets/bitcoin-qr.jpg"
              width="329"
              height="327"
              alt={`Bitcoin support QR code for ${address}`}
            />
            <figcaption>SCAN WITH A BITCOIN WALLET</figcaption>
          </figure>
        </section>
      </main>

      <footer>
        <p>
          A broad general-purpose mathematical workbench, not literally every
          theorem or specialized computer-algebra system. Verify high-stakes
          results independently.
        </p>
        <a href="https://github.com/richardjiangs/Super-Powerful-Calculator">
          VIEW SOURCE ON GITHUB ↗
        </a>
      </footer>
    </div>
  );
}
