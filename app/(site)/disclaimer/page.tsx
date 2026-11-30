import type { Metadata } from "next";
import Link from "next/link";
import Legal from "@/components/site/Legal";

export const metadata: Metadata = { title: "Project disclaimer" };

export default function Disclaimer() {
  return (
    <Legal
      title="Project disclaimer"
      intro="SymptoSphere is a student project. It is not a real medical service, and nothing it shows should be used to make a real health decision."
      updated="November 30, 2026"
      callout={
        <div className="callout red" role="note">
          <h2>If this is an emergency</h2>
          <p><strong>Call 112</strong> (India, general) or <strong>108</strong> (ambulance) now, or your local emergency number if you are elsewhere. Do not wait for a result from this website.</p>
        </div>
      }
      sections={[
        { id: "project", title: "This is a project, not a product", body: (<>
          <p>SymptoSphere was created by a computer science student to learn and to demonstrate how symptom matching, language parsing and image-assisted input can work together. It is <strong>not</strong> a clinic, a telehealth service, a medical device or a commercial product.</p>
          <p>It has not been reviewed, tested, certified or approved by any doctor, hospital, medical body or government regulator.</p>
        </>) },
        { id: "not-advice", title: "No medical advice or diagnosis", body: (<>
          <ul>
            <li>Everything shown is <strong>general information for education only</strong>. It is not medical advice, diagnosis, or treatment.</li>
            <li>A list of &ldquo;possible conditions&rdquo; is a statistical guess from the symptoms you entered. It is not a diagnosis and may be completely wrong.</li>
            <li>Home care tips are general. They are not a treatment plan and are not tailored to you.</li>
            <li>No doctor&ndash;patient relationship is created by using this website.</li>
          </ul>
          <p>Always speak to a qualified healthcare professional about any health concern. Never ignore professional advice, or delay seeking it, because of something you read here.</p>
        </>) },
        { id: "accuracy", title: "Accuracy and known limits", body: (<>
          <ul>
            <li>The matching engine is rule-based and uses a small, hand-built disease list. It has <strong>not</strong> been validated against real patient data by clinicians.</li>
            <li>Many serious conditions are missing. A condition not appearing in the results does not mean you do not have it.</li>
            <li>The urgent-warning checks cover only a few patterns. The absence of a warning does not mean a situation is safe.</li>
            <li>The photo scan can only describe what is visible in a picture. It can miss things, and it can be wrong.</li>
            <li>Nearby hospital and clinic listings come from third-party map data and may be out of date or incomplete.</li>
          </ul>
        </>) },
        { id: "no-reliance", title: "Do not rely on it", body: (<>
          <p>You agree not to rely on SymptoSphere for any real medical, health, safety, legal or financial decision. Use it only to explore how the project works.</p>
          <p>Do not use it to decide whether to take or stop any medicine, to treat a child, an older person or a pregnant person, or to judge how urgent a situation is.</p>
        </>) },
        { id: "liability", title: "Limitation of liability", body: (<>
          <p>The website is provided <strong>&ldquo;as is&rdquo; and &ldquo;as available&rdquo;</strong>, with no promise of any kind, express or implied, including accuracy, reliability, availability, or fitness for a particular purpose.</p>
          <p>To the fullest extent allowed by law, the author and anyone who contributed to this project are <strong>not liable</strong> for any loss, injury, illness, damage, cost or claim of any kind that arises from using, or being unable to use, this website or anything it shows. This includes direct, indirect, incidental and consequential harm, whether in contract, tort or otherwise.</p>
          <p>By using SymptoSphere you accept that you do so at your own risk, and you agree not to bring a claim against the author for outcomes that result from your use of it.</p>
          <p>Nothing in this page limits any right or liability that cannot be excluded under the law that applies to you.</p>
        </>) },
        { id: "third-party", title: "Third-party services", body: (<>
          <p>Some optional features rely on outside services, which have their own terms and privacy practices. The author does not control them.</p>
          <ul>
            <li><strong>Photo scan:</strong> an image you choose is sent to an AI service (Anthropic) to list visible signs.</li>
            <li><strong>Nearby care:</strong> your approximate location is sent to OpenStreetMap (Overpass) or Google Places, only when you tap the button.</li>
          </ul>
        </>) },
        { id: "children", title: "Children and vulnerable people", body: (<>
          <p>This website is not designed for children. If you are under 18, use it only with a parent or guardian, and never use it to make decisions about a child&rsquo;s health.</p>
        </>) },
        { id: "contact", title: "Questions", body: (<>
          <p>For questions about this project, open an issue on the <a href="https://github.com/404avinotfound/SymptoSphere" target="_blank" rel="noopener noreferrer">GitHub repository</a>. This is not an emergency or medical contact, and no one there can give health advice.</p>
          <p>Please also read the <Link href="/terms">Terms and conditions</Link>.</p>
        </>) },
      ]}
    />
  );
}
