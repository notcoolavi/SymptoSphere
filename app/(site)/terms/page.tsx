import type { Metadata } from "next";
import Link from "next/link";
import Legal from "@/components/site/Legal";

export const metadata: Metadata = { title: "Terms and conditions" };

export default function Terms() {
  return (
    <Legal
      title="Terms and conditions"
      intro="The rules for using SymptoSphere, a free student project. By starting a symptom check you agree to them."
      updated="November 30, 2026"
      callout={
        <div className="callout" role="note">
          <h2>In short</h2>
          <p>This is a learning project, not medical advice. Use it at your own risk, do not upload other people&rsquo;s photos, and see a real doctor for any real concern. Read the full <Link href="/disclaimer">Project disclaimer</Link> too.</p>
        </div>
      }
      sections={[
        { id: "acceptance", title: "Accepting these terms", body: (<>
          <p>By ticking the confirmation box on the start page, or by otherwise using SymptoSphere, you agree to these terms and to the <Link href="/disclaimer">Project disclaimer</Link>. If you do not agree, please do not use the website.</p>
          <p>These terms may change as the project changes. The date at the top shows the latest version.</p>
        </>) },
        { id: "purpose", title: "What the website is", body: (<>
          <p>SymptoSphere is a free, non-commercial student project for education and demonstration. It is not a medical service and offers no diagnosis, treatment, or professional advice of any kind.</p>
        </>) },
        { id: "eligibility", title: "Who can use it", body: (<>
          <p>You must be at least 18, or use it with a parent or guardian who accepts these terms for you. You are responsible for how you use it.</p>
        </>) },
        { id: "use", title: "Acceptable use", body: (<>
          <p>You agree that you will not:</p>
          <ul>
            <li>use the results for real medical, emergency or treatment decisions;</li>
            <li>upload photos of other people, of private areas of the body, or of anyone under 18;</li>
            <li>upload unlawful, abusive or harmful content;</li>
            <li>try to break, overload, scrape, reverse engineer or bypass the limits of the website or its photo scan;</li>
            <li>present the website as a real medical service to anyone else.</li>
          </ul>
        </>) },
        { id: "photos", title: "Photo scan", body: (<>
          <p>Photo scan is optional. Your photo is resized and stripped of location data in your browser, then sent over an encrypted connection to an AI service, which returns a list of visible signs. SymptoSphere does not save the photo. The AI provider may handle data under its own terms.</p>
          <p>You confirm that the photo is of your own body, and that you are entitled to upload it.</p>
        </>) },
        { id: "privacy", title: "Privacy", body: (<>
          <ul>
            <li>There are no accounts, and symptoms are processed in your browser.</li>
            <li>Your age and sex choices and your acceptance of these terms are kept in your browser&rsquo;s session storage, and disappear when you close the tab.</li>
            <li>Your location is used only when you tap the nearby-care button.</li>
            <li>The website host may keep standard technical logs, such as IP address and time of request, as most hosts do.</li>
          </ul>
          <p>Do not enter your name, address, ID numbers or other personal details into the chat.</p>
        </>) },
        { id: "warranty", title: "No warranty", body: (<>
          <p>The website is provided <strong>&ldquo;as is&rdquo;</strong>. It may be inaccurate, incomplete, unavailable or change without notice. Features such as the photo scan may be switched off at any time.</p>
        </>) },
        { id: "liability", title: "Limitation of liability", body: (<>
          <p>To the fullest extent permitted by law, the author is not liable for any loss, injury, damage or claim arising from the use of, or inability to use, the website. You use it at your own risk. See the <Link href="/disclaimer">Project disclaimer</Link> for details.</p>
        </>) },
        { id: "ip", title: "Ownership", body: (<>
          <p>The source code is published on <a href="https://github.com/404avinotfound/SymptoSphere" target="_blank" rel="noopener noreferrer">GitHub</a>. Names, logos and illustrations belong to their respective owners. Third-party services remain the property of their providers.</p>
        </>) },
        { id: "law", title: "Governing law", body: (<>
          <p>These terms are governed by the laws of India. If any part of them is found unenforceable, the rest stays in effect.</p>
        </>) },
        { id: "contact", title: "Contact", body: (<>
          <p>Questions about the project can be raised on the <a href="https://github.com/404avinotfound/SymptoSphere" target="_blank" rel="noopener noreferrer">GitHub repository</a>. No one there can give medical advice.</p>
        </>) },
      ]}
    />
  );
}
