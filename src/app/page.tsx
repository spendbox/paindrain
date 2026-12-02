import Link from "next/link";

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1>Living with pain? Let&apos;s find the right help.</h1>
        <p className="hint">
          Answer a few quick questions. Free, no sign-up. We&apos;ll point you to pain relief, a physiotherapist or a
          doctor in Lagos.
        </p>
        <Link href="/check" className="btn big" style={{ marginTop: 12 }}>
          Where does it hurt?
        </Link>
      </section>

      <div className="card" style={{ marginTop: 20 }}>
        <h3>We help with</h3>
        <ul className="list-plain">
          <li>Back and neck pain – drivers, okada riders, traders, office workers</li>
          <li>Knee and joint pain, arthritis</li>
          <li>Sickle cell pain – quick doctor access</li>
          <li>Period pain and endometriosis</li>
          <li>Sports injuries and pain after surgery</li>
        </ul>
      </div>

      <div className="card">
        <h3>How it works</h3>
        <ol className="list-plain">
          <li>Tell us where it hurts and how it feels.</li>
          <li>We check for warning signs first. If anything looks serious, we send you to a hospital.</li>
          <li>Otherwise, we suggest the right next step: pain relief, physio or a doctor.</li>
        </ol>
      </div>

      <div className="disclaimer">
        <strong>Emergency?</strong> Chest pain, sudden worst-ever headache, weakness on one side, or a serious accident:
        don&apos;t use this app. Call <a href="tel:112">112</a> or go to the nearest hospital now.
      </div>
    </>
  );
}
