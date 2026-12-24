import { ExtLink, PageHead } from '../components/ui';
import { REFS } from '../data/refs';

const GROUPS: [string, string[]][] = [
  ['Dietary Reference Intakes', ['driMacro', 'driCaD', 'dri1997', 'dri1998', 'dri2000', 'dri2001', 'driWater', 'driNaK', 'driEnergy']],
  ['Nutrient fact sheets (NIH Office of Dietary Supplements)', ['vitA', 'vitC', 'vitD', 'vitE', 'vitK', 'thiamin', 'riboflavin', 'niacin', 'pantothenic', 'vitB6', 'biotin', 'folate', 'vitB12', 'choline', 'calcium', 'phosphorus', 'magnesium', 'potassium', 'iron', 'zinc', 'copper', 'manganese', 'selenium', 'iodine', 'chromium', 'molybdenum', 'fluoride', 'omega3']],
  ['Food data & guidelines', ['fdc', 'dga', 'whoSugar', 'icmr', 'efsa', 'andVeg', 'veganB12', 'fdaBiotin']],
  ['Packaged food & labels', ['ukFop', 'fdaLabel', 'eu1924', 'nutriGrade', 'icmrDgi', 'whoSalt', 'whoTrans', 'fssaiTrans', 'whoNss', 'aspartame', 'mozaffarian', 'malikSsb', 'hallUpf', 'laneUpf', 'heSalt', 'reynoldsFibre', 'mccannColours', 'chassaingEmul', 'sellemEmul', 'efsaTio2', 'tuckerCola', 'hollandsPortion']],
  ['Sports nutrition & energy', ['issnProtein', 'issnCreatine', 'ironAlt', 'mifflin', 'compendium']],
  ['Movement, breath & sleep', ['whoPA', 'hict', 'sigh', 'sleepAdult', 'sleepKids', 'caffeine']],
  ['The 10 S’s: light, squats, people, skill, gratitude & stillness', ['daylight', 'whoUv', 'squatBreaks', 'socialTies', 'newSkill', 'blessings', 'gratitudeBrain', 'meditation']],
  ['Artwork', ['fluent']],
];

export default function About() {
  return (
    <div className="page narrow">
      <PageHead
        eyebrow="About Mojo"
        emoji="heart"
        title={
          <>
            Built to be <em>trusted.</em>
          </>
        }
        lede="Mojo is that get-up-and-go feeling: the energy that comes from good food, movement, breath and rest. This site is a free, private companion for all four."
      />
      <div className="prose stack">
        <div className="card pad">
          <h2 className="h3">How it works</h2>
          <ul>
            <li>
              <b>The 3D coach</b> is drawn live in your browser. Every exercise is a hand-keyed animation with real joint angles, ground contact and inverse kinematics — so you can watch from any angle, at any speed, mirrored or not.
            </li>
            <li>
              <b>Follow-along sessions</b> are built to the minute: a warm-up that raises your pulse and mobilises the joints you’ll use, interval rounds, and a cool-down that stretches what you worked.
            </li>
            <li>
              <b>Nutrition numbers</b> are the official Dietary Reference Intakes; food values are from the USDA’s Standard Reference database (SR28). Every nutrient page links its sources so you can check them yourself.
            </li>
            <li>
              <b>Your data stays here.</b> No account, no tracking, no server. Everything you log is stored in this browser; export a backup from the Studio. The one outside request: when you search or scan a product in Label check, the search words or barcode go to Open Food Facts — nothing about you.
            </li>
          </ul>
        </div>
        <div className="card pad">
          <h2 className="h3">How much movement?</h2>
          <p>
            The WHO recommends adults get 150–300 minutes of moderate activity (or 75–150 vigorous) a week, plus muscle-strengthening on two or more days. Two or three 20-minute sessions here, plus daily walking, gets most people there. <ExtLink href={REFS.whoPA.url}>WHO 2020</ExtLink>
          </p>
        </div>
        <div className="card pad">
          <h2 className="h3">Please read</h2>
          <p>
            Mojo is for education and general fitness. It is not medical advice and does not diagnose or treat anything. Check with a doctor before starting a new exercise program — especially if you are pregnant, have a heart, joint or other condition, or take medication — and stop any exercise that causes pain, dizziness or breathlessness beyond normal effort. Nutrient needs differ in pregnancy, breastfeeding, illness and for athletes; supplements can interact with medicines. Calorie figures are estimates.
          </p>
        </div>
        <div className="card pad">
          <h2 className="h2">References</h2>
          {GROUPS.map(([title, ids]) => (
            <div key={title} style={{ marginBottom: 18 }}>
              <p className="label">{title}</p>
              <ol className="refs">
                {ids.map((id) =>
                  REFS[id] ? (
                    <li key={id}>
                      <ExtLink href={REFS[id].url}>{REFS[id].title}</ExtLink>
                      <small className="muted">
                        {' '}
                        — {REFS[id].who}, {REFS[id].year}
                      </small>
                    </li>
                  ) : null,
                )}
              </ol>
            </div>
          ))}
        </div>
        <div className="card pad">
          <h2 className="h3">Credits & licences</h2>
          <ul>
            <li>Food and interface pictures: Fluent Emoji 3D by Microsoft (MIT licence). Foods without an emoji are drawn procedurally.</li>
            <li>Food composition: USDA National Nutrient Database for Standard Reference, Release 28 (public domain).</li>
            <li>Packaged-food data in Label check: Open Food Facts contributors (Open Database License); product photos CC BY-SA.</li>
            <li>Barcode reading: barcode-detector and zxing-wasm (MIT), a WebAssembly port of ZXing-C++ (Apache 2.0).</li>
            <li>Typefaces: Fraunces, Instrument Serif, Syne, Unbounded, Space Grotesk, Outfit, Manrope, Inter, DM Sans, Atkinson Hyperlegible, JetBrains Mono — SIL Open Font License, via Fontsource.</li>
            <li>3D rendering: three.js (MIT). Interface: React (MIT).</li>
            <li>All sound is synthesised in your browser.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
