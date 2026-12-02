import Link from "next/link";
import {
  ArrowRight, Bike, ChevronRight, Clock, Dumbbell, FlaskConical, HeartPulse, Lock, Pill, ShieldCheck,
  Stethoscope, Activity, PersonStanding, Droplet, Flower2,
} from "lucide-react";
import { BodyFigure } from "@/components/BodyMap";

const SERVICES = [
  { href: "/physio", icon: Activity, tone: "", title: "Physiotherapy", sub: "Clinic, home visit or video session" },
  { href: "/shop", icon: Pill, tone: "coral", title: "Pain relief", sub: "Delivered by licensed pharmacies" },
  { href: "/doctor", icon: Stethoscope, tone: "lilac", title: "Talk to a doctor", sub: "Video or phone consult" },
  { href: "/doctor", icon: FlaskConical, tone: "sky", title: "Lab tests & scans", sub: "When your doctor or physio asks" },
];

const WHO = [
  { icon: Bike, tone: "", title: "Back & neck pain", sub: "Drivers, riders, traders, office" },
  { icon: PersonStanding, tone: "amber", title: "Knee & joint pain", sub: "Arthritis, older adults" },
  { icon: Droplet, tone: "coral", title: "Sickle cell", sub: "Crisis support, fast doctor" },
  { icon: Flower2, tone: "lilac", title: "Period pain", sub: "Cramps, endometriosis" },
  { icon: Dumbbell, tone: "sky", title: "Sports injuries", sub: "Sprains, strains" },
  { icon: HeartPulse, tone: "", title: "After surgery", sub: "Recovery support" },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="hero-figure">
          <BodyFigure sex="female" dots={["neck_front", "knee_l"]} />
          <div className="float-card" style={{ left: "6%", top: "16%" }}>
            Pain today
            <b>
              6 <span className="accent-txt">/ 10</span>
            </b>
          </div>
          <div className="float-card" style={{ right: "4%", top: "58%" }}>
            Suggested
            <b>Physiotherapy</b>
            <span className="accent-txt">Home visit</span>
          </div>
        </div>

        <h1>
          Where does it <span className="accent">hurt?</span>
        </h1>
        <p className="lead">Tell us about your pain. We&apos;ll point you to the right help in Lagos — in 2 minutes.</p>

        <div className="stack">
          <Link href="/check" className="btn">
            Start my pain check <ArrowRight size={20} />
          </Link>
          <Link href="/shop" className="btn secondary">
            Pain relief shop
          </Link>
        </div>

        <div className="trust">
          <span><Clock size={16} /> 2 minutes</span>
          <span><Lock size={16} /> Free, no sign-up</span>
          <span><ShieldCheck size={16} /> Safety-checked</span>
        </div>
      </section>

      <div className="list-card">
        {SERVICES.map(({ href, icon: Icon, tone, title, sub }) => (
          <Link key={title} href={href} className="list-row">
            <span className={`icon-tile ${tone}`}><Icon size={22} /></span>
            <span className="grow">
              <span className="title" style={{ display: "block" }}>{title}</span>
              <span className="sub" style={{ display: "block" }}>{sub}</span>
            </span>
            <ChevronRight className="chev" size={20} />
          </Link>
        ))}
      </div>

      <div className="section-title">
        <h2>Who we help</h2>
      </div>
      <div className="who-grid">
        {WHO.map(({ icon: Icon, tone, title, sub }) => (
          <div className="who" key={title}>
            <span className={`icon-tile sm ${tone}`}><Icon size={18} /></span>
            <b>{title}</b>
            <span>{sub}</span>
          </div>
        ))}
      </div>

      <div className="section-title">
        <h2>How it works</h2>
      </div>
      <div className="card">
        <div className="steps">
          <div className="step">
            <span className="step-num">1</span>
            <div><h3>Show us where it hurts</h3><span className="hint">Tap the body map and answer a few quick questions.</span></div>
          </div>
          <div className="step">
            <span className="step-num">2</span>
            <div><h3>We check for warning signs first</h3><span className="hint">If anything looks serious, we send you to a hospital straight away.</span></div>
          </div>
          <div className="step">
            <span className="step-num">3</span>
            <div><h3>Get the right next step</h3><span className="hint">Pain relief, a physiotherapist or a doctor — booked in minutes.</span></div>
          </div>
        </div>
      </div>

      <div className="banner danger">
        <ShieldCheck size={20} />
        <div>
          <strong>Emergency?</strong> Chest pain, sudden worst-ever headache, weakness on one side or a serious
          accident — don&apos;t use this app. Call <a href="tel:112">112</a> or go to the nearest hospital now.
        </div>
      </div>
    </>
  );
}
