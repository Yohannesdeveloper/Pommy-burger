import Link from "next/link";

export default function NotFound() {
  return <main className="not-found"><p className="section-kicker">WRONG TURN. GOOD APPETITE.</p><h1>THIS PAGE<br/><span>ISN’T ON</span><br/>THE MENU.</h1><p>Let’s get you back to the burgers.</p><Link className="button button-red" href="/">Back to Pomi <span aria-hidden="true">→</span></Link></main>;
}
