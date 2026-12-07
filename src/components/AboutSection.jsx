import NameToLogo from './NameToLogo.jsx'
import './AboutSection.css'

// About, at the bottom of the home page under the playground: my name
// playing out into the candy logo (over and over, in a grey box) on the
// left, and a few lines about me on the right - placeholder words for now.
// Lines written before, to draw on:
//   design engineer who loves building end-to-end, from the first messy idea
//   all the way to the shipped thing.
//   currently design technologist @ carta & product designer @ uw blueprint,
//   studying systems design engineering @ waterloo.
//   open to summer 2027 internships & part-time roles anytime :)
//   I'm a designer and builder, taking ideas from early exploration all the
//   way to production, across visuals, product, and systems.
export default function AboutSection() {
  return (
    <section id="about" className="about-section" aria-label="About">
      <div className="about-section__stage">
        <NameToLogo label="Jennifer Yi" loop={2000} />
      </div>
      <div className="about-section__text">
        <h2 className="about-section__heading">About</h2>
        <p>
          A few lines about who I am and what I care about as a designer and builder - placeholder text for
          now, to be written.
        </p>
        <p>
          Something about how I like to work: taking ideas from the first messy sketch all the way through to
          the shipped thing, across visuals, product and code.
        </p>
        <p>
          And a little about life outside work - what I do for fun, what I'm into lately, and the best way to
          get in touch.
        </p>
      </div>
    </section>
  )
}
