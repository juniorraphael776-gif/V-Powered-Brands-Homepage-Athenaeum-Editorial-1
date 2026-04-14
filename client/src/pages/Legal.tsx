import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { PageMeta } from "@/components/PageMeta";

const PINK   = "#ff4ecd";
const VIOLET = "#d066ff";
const CREAM  = "rgba(255,255,255,0.85)";
const MUTED  = "rgba(255,255,255,0.5)";
const DIM    = "rgba(255,255,255,0.25)";
const BG     = "#080514";
const CARD   = "rgba(255,255,255,0.03)";
const BORDER = "rgba(255,78,205,0.12)";

function LegalShell({ title, subtitle, updated, children }: {
  title: string; subtitle: string; updated: string; children: React.ReactNode;
}) {
  return (
    <div style={{ minHeight: "100vh", background: BG }}>
      <Navigation />
      <section style={{ paddingTop: 140, paddingBottom: 60, paddingLeft: 24, paddingRight: 24, textAlign: "center" }}>
        <p style={{ fontSize: 10, letterSpacing: "0.45em", textTransform: "uppercase", color: PINK, marginBottom: 16 }}>
          Legal
        </p>
        <h1 style={{ fontFamily: "Cormorant Garamond, serif", fontSize: "clamp(36px,5vw,56px)", fontWeight: 300, color: "#f5f0e8", margin: 0, marginBottom: 16 }}>
          {title}
        </h1>
        <p style={{ fontSize: 14, color: MUTED, marginBottom: 8 }}>{subtitle}</p>
        <p style={{ fontSize: 11, color: DIM, letterSpacing: "0.1em" }}>Last updated: {updated}</p>
      </section>

      <article style={{ maxWidth: 780, margin: "0 auto", padding: "0 24px 100px" }}>
        {children}
      </article>

      <Footer />
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section style={{ marginBottom: 40, background: CARD, border: `1px solid ${BORDER}`, padding: "32px 36px" }}>
      <h2 style={{ fontSize: 11, letterSpacing: "0.3em", textTransform: "uppercase", color: PINK, marginBottom: 16, fontWeight: 700 }}>
        {title}
      </h2>
      <div style={{ fontSize: 14, color: MUTED, lineHeight: 1.8 }}>
        {children}
      </div>
    </section>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return <p style={{ margin: "0 0 12px" }}>{children}</p>;
}

function UL({ items }: { items: string[] }) {
  return (
    <ul style={{ margin: "8px 0 12px 0", paddingLeft: 20, display: "flex", flexDirection: "column", gap: 6 }}>
      {items.map((item, i) => (
        <li key={i} style={{ color: MUTED, fontSize: 14, lineHeight: 1.7 }}>
          <span style={{ color: PINK, marginRight: 8 }}>›</span>{item}
        </li>
      ))}
    </ul>
  );
}

function Strong({ children }: { children: React.ReactNode }) {
  return <strong style={{ color: CREAM, fontWeight: 600 }}>{children}</strong>;
}

function ContactBox({ email, subject }: { email: string; subject?: string }) {
  return (
    <div style={{ marginTop: 16, padding: "16px 20px", background: `rgba(255,78,205,0.06)`, border: `1px solid rgba(255,78,205,0.2)`, fontSize: 13, color: MUTED }}>
      <span style={{ color: PINK, marginRight: 8 }}>✉</span>
      <a href={`mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`} style={{ color: VIOLET, textDecoration: "underline" }}>{email}</a>
    </div>
  );
}

/* ── PRIVACY POLICY ────────────────────────────────────────────── */
export function PrivacyPolicy() {
  return (
    <LegalShell
      title="Privacy Policy"
      subtitle="How V Powered Brands collects, uses, and protects your information."
      updated="April 14, 2026"
    >
      <PageMeta title="Privacy Policy" description="V Powered Brands Privacy Policy — how we collect, use, and protect your data." path="/privacy" />

      <Section title="1. Who We Are">
        <P><Strong>V Powered Brands</Strong> ("we," "us," or "our") is an economic development consulting firm based in Boston, Massachusetts. We operate digital services including event ticketing, SaaS platforms, and AI-assisted tools at <a href="https://vpoweredbrands.com" style={{ color: VIOLET }}>vpoweredbrands.com</a>.</P>
        <P>This Privacy Policy explains how we collect, use, share, and protect your personal information when you use our website, purchase event tickets, or engage with our services.</P>
      </Section>

      <Section title="2. Information We Collect">
        <P><Strong>Information you provide directly:</Strong></P>
        <UL items={[
          "Name, email address, phone number when you register or contact us",
          "Payment information (processed securely by Stripe — we never store raw card data)",
          "Event registration details (ticket tier, quantity, organization affiliation)",
          "Messages submitted through our contact form",
          "Account credentials if you create an admin or staff account",
        ]} />
        <P><Strong>Information collected automatically:</Strong></P>
        <UL items={[
          "IP address, browser type, operating system, and device type",
          "Pages visited, time spent, referral URLs, and click behavior",
          "Session identifiers and analytics data",
          "Cookies and similar tracking technologies (see Section 5)",
        ]} />
        <P><Strong>Information from third parties:</Strong></P>
        <UL items={[
          "Payment confirmation and fraud signals from Stripe",
          "Aggregated usage analytics from our analytics provider",
        ]} />
      </Section>

      <Section title="3. How We Use Your Information">
        <UL items={[
          "To process ticket purchases and confirm your registration",
          "To send transactional emails (ticket confirmation, QR codes, event reminders)",
          "To operate, maintain, and improve our website and services",
          "To respond to your inquiries and provide customer support",
          "To send marketing communications where you have opted in (you may opt out at any time)",
          "To analyze usage patterns and improve the user experience",
          "To detect and prevent fraud, abuse, or security incidents",
          "To comply with applicable legal obligations",
        ]} />
      </Section>

      <Section title="4. Legal Basis for Processing (GDPR)">
        <P>For users in the European Union or UK, we process your data under the following legal bases:</P>
        <UL items={[
          "Contract performance — processing necessary to fulfill ticket purchases and service delivery",
          "Legitimate interests — analytics, security, fraud prevention",
          "Consent — marketing emails and non-essential cookies",
          "Legal obligation — tax, financial, and compliance records",
        ]} />
      </Section>

      <Section title="5. Cookies & Tracking Technologies">
        <P>We use cookies and similar technologies to operate our services and understand how visitors use our site.</P>
        <UL items={[
          "Essential cookies — required for session management and checkout functionality",
          "Analytics cookies — help us understand traffic and usage patterns (e.g., page views, referrals)",
          "Preference cookies — remember your settings across visits",
          "Third-party cookies — Stripe may set cookies to prevent fraud during checkout",
        ]} />
        <P>You can control cookies through your browser settings. Disabling certain cookies may limit functionality.</P>
      </Section>

      <Section title="6. Data Sharing & Third Parties">
        <P>We do not sell your personal data. We share information only in these circumstances:</P>
        <UL items={[
          "Stripe (payment processing) — your payment data is transmitted directly to Stripe under their Privacy Policy",
          "Email service providers — to send transactional and marketing emails on our behalf",
          "Analytics providers — aggregated, non-identifiable usage data",
          "Hosting and infrastructure providers — who process data solely on our instructions",
          "Law enforcement or regulatory authorities — when required by law or court order",
          "Business transfers — in the event of a merger, acquisition, or asset sale",
        ]} />
      </Section>

      <Section title="7. Data Retention">
        <P>We retain your personal data only as long as necessary for the purposes described in this Policy:</P>
        <UL items={[
          "Ticket purchase records: 5 years (for financial and legal compliance)",
          "Contact form submissions: 12 months",
          "Analytics data: 24 months in aggregated form",
          "Marketing email preferences: until you unsubscribe or request deletion",
          "Account data: until account deletion is requested",
        ]} />
      </Section>

      <Section title="8. Your Rights">
        <P>Depending on your location, you may have the following rights:</P>
        <UL items={[
          "Access — request a copy of the personal data we hold about you",
          "Correction — request correction of inaccurate or incomplete data",
          "Deletion — request erasure of your personal data ('right to be forgotten')",
          "Portability — receive your data in a structured, machine-readable format",
          "Objection — object to processing based on legitimate interests or for direct marketing",
          "Restriction — request that we limit how we process your data",
          "Withdrawal of consent — opt out of marketing at any time",
        ]} />
        <P>To exercise any of these rights, contact us at:</P>
        <ContactBox email="vanessa@vpoweredbrands.com" subject="Privacy Rights Request" />
        <P style={{ marginTop: 12 }}>We will respond within 30 days. CCPA residents may also designate an authorized agent to submit requests on their behalf.</P>
      </Section>

      <Section title="9. CCPA — California Residents">
        <P>If you are a California resident, you have the right to:</P>
        <UL items={[
          "Know what personal information we collect, use, disclose, and sell",
          "Delete your personal information",
          "Opt out of the sale of personal information (we do not sell personal data)",
          "Non-discrimination for exercising your CCPA rights",
        ]} />
        <P>To submit a CCPA request, contact us at the address below. We do not discriminate against users who exercise these rights.</P>
      </Section>

      <Section title="10. Security">
        <P>We implement industry-standard security measures to protect your data, including:</P>
        <UL items={[
          "HTTPS/TLS encryption for all data in transit",
          "Payment data handled exclusively through Stripe's PCI-DSS compliant infrastructure",
          "Access controls limiting data access to authorized personnel only",
          "Regular security reviews and dependency auditing",
          "HTTP security headers (HSTS, CSP, X-Frame-Options, etc.)",
        ]} />
        <P>No method of transmission over the internet is 100% secure. In the event of a data breach affecting your rights, we will notify you as required by applicable law.</P>
      </Section>

      <Section title="11. Children's Privacy">
        <P>Our services are not directed to individuals under the age of 13. We do not knowingly collect personal information from children under 13. If we become aware that we have inadvertently collected such data, we will delete it promptly. If you believe a child has provided us with personal information, please contact us immediately.</P>
      </Section>

      <Section title="12. International Data Transfers">
        <P>V Powered Brands is based in the United States. If you access our services from outside the US, your information may be transferred to and processed in the United States, which may have different data protection laws than your country. For EEA/UK users, such transfers are subject to appropriate safeguards including Standard Contractual Clauses where required.</P>
      </Section>

      <Section title="13. Changes to This Policy">
        <P>We may update this Privacy Policy from time to time. We will notify you of material changes by posting the updated policy on our website with a new "Last Updated" date. Your continued use of our services after such changes constitutes acceptance of the updated policy.</P>
      </Section>

      <Section title="14. Contact Us">
        <P>For any questions, requests, or concerns regarding this Privacy Policy:</P>
        <P><Strong>V Powered Brands</Strong><br />Boston, Massachusetts, United States</P>
        <ContactBox email="vanessa@vpoweredbrands.com" subject="Privacy Policy Inquiry" />
      </Section>
    </LegalShell>
  );
}

/* ── TERMS OF USE ──────────────────────────────────────────────── */
export function TermsOfUse() {
  return (
    <LegalShell
      title="Terms of Use"
      subtitle="Please read these terms carefully before using our services."
      updated="April 14, 2026"
    >
      <PageMeta title="Terms of Use" description="V Powered Brands Terms of Use — the rules governing access to our platform, events, and services." path="/terms" />

      <Section title="1. Acceptance of Terms">
        <P>By accessing or using the V Powered Brands website, purchasing event tickets, or using any of our digital services, you agree to be bound by these Terms of Use ("Terms"). If you do not agree, please do not use our services.</P>
        <P>These Terms apply to all visitors, users, and customers of <a href="https://vpoweredbrands.com" style={{ color: VIOLET }}>vpoweredbrands.com</a> and any associated platforms operated by V Powered Brands.</P>
      </Section>

      <Section title="2. Description of Services">
        <P>V Powered Brands provides the following services:</P>
        <UL items={[
          "Event access and ticketing (in-person and digital events)",
          "Economic development consulting and advisory services",
          "Digital resources, e-books, and educational content",
          "SaaS platforms and AI-assisted business tools (current and forthcoming)",
          "Community programs and workshops",
        ]} />
        <P>We reserve the right to modify, suspend, or discontinue any service at any time with or without notice.</P>
      </Section>

      <Section title="3. User Responsibilities">
        <P>By using our services, you represent and warrant that:</P>
        <UL items={[
          "You are at least 18 years of age or have parental/guardian consent",
          "All information you provide is accurate, complete, and current",
          "You will not use our services for any unlawful or prohibited purpose",
          "You will not attempt to gain unauthorized access to any part of our platform",
          "You will not disrupt or interfere with the security or integrity of our services",
          "You are responsible for maintaining the confidentiality of your account credentials",
        ]} />
      </Section>

      <Section title="4. Payment Terms">
        <P><Strong>Pricing:</Strong> All prices are listed in US Dollars (USD) and are subject to change. Applicable taxes may apply.</P>
        <P><Strong>Payment processing:</Strong> Payments are processed securely by Stripe. By completing a purchase, you agree to Stripe's terms of service. V Powered Brands does not store your credit card information.</P>
        <P><Strong>Refund policy:</Strong></P>
        <UL items={[
          "All ticket sales are final. We do not offer refunds for purchased event tickets unless the event is cancelled by V Powered Brands.",
          "If an event is cancelled by us, registered attendees will receive a full refund within 10 business days.",
          "In the event of a rescheduled event, tickets remain valid for the new date. Refund requests for reschedules will be evaluated on a case-by-case basis.",
          "Digital products (e-books, downloadable resources) are non-refundable once accessed.",
          "Consulting services are subject to the specific terms outlined in your service agreement.",
        ]} />
        <P><Strong>Chargebacks:</Strong> Initiating a chargeback without first contacting us may result in account suspension. Please reach out to <a href="mailto:vanessa@vpoweredbrands.com" style={{ color: VIOLET }}>vanessa@vpoweredbrands.com</a> before disputing any charge.</P>
      </Section>

      <Section title="5. Intellectual Property">
        <P>All content on the V Powered Brands platform — including text, graphics, logos, images, audio, video, and software — is owned by V Powered Brands or its licensors and is protected by applicable intellectual property laws.</P>
        <UL items={[
          "You may not reproduce, distribute, or create derivative works without our express written permission",
          "The 'V Powered Brands' name, logo, and associated marks are trademarks of V Powered Brands",
          "User-submitted content (e.g., contact form messages) does not transfer ownership to V Powered Brands",
        ]} />
      </Section>

      <Section title="6. Prohibited Uses">
        <P>You agree not to use our services to:</P>
        <UL items={[
          "Violate any applicable local, state, national, or international law or regulation",
          "Transmit spam, unsolicited communications, or harmful content",
          "Attempt to reverse engineer, decompile, or disassemble any platform software",
          "Impersonate V Powered Brands, its staff, or other users",
          "Scrape, harvest, or collect data from our platform without authorization",
          "Engage in ticket scalping, resale, or fraudulent ticket transfers",
          "Upload or transmit viruses, malware, or any malicious code",
        ]} />
      </Section>

      <Section title="7. Account Suspension & Termination">
        <P>V Powered Brands reserves the right to suspend or terminate your access to our services at our sole discretion, without prior notice, for conduct that we determine violates these Terms or is harmful to other users, us, or third parties.</P>
        <P>Upon termination, your right to use our services ceases immediately. Provisions that by their nature should survive termination (including payment obligations, IP ownership, and limitation of liability) will continue to apply.</P>
      </Section>

      <Section title="8. Disclaimer of Warranties">
        <P>Our services are provided <Strong>"as is"</Strong> and <Strong>"as available"</Strong> without warranties of any kind, either express or implied, including but not limited to implied warranties of merchantability, fitness for a particular purpose, or non-infringement.</P>
        <P>We do not warrant that our services will be uninterrupted, error-free, or free of viruses or other harmful components. We do not warrant the accuracy or completeness of any content on our platform.</P>
      </Section>

      <Section title="9. Limitation of Liability">
        <P>To the fullest extent permitted by applicable law, V Powered Brands, its officers, directors, employees, and agents shall not be liable for any indirect, incidental, special, consequential, or punitive damages — including lost profits, lost data, or business interruption — arising out of or related to your use of our services, even if advised of the possibility of such damages.</P>
        <P>Our total liability to you for any claims arising under these Terms shall not exceed the amount you paid to us in the 90 days preceding the claim.</P>
      </Section>

      <Section title="10. Governing Law & Dispute Resolution">
        <P>These Terms are governed by and construed in accordance with the laws of the <Strong>Commonwealth of Massachusetts, United States</Strong>, without regard to conflict of law principles.</P>
        <P><Strong>Dispute resolution:</Strong> Before initiating formal proceedings, you agree to contact us at <a href="mailto:vanessa@vpoweredbrands.com" style={{ color: VIOLET }}>vanessa@vpoweredbrands.com</a> and attempt to resolve the dispute informally. If not resolved within 30 days, disputes shall be resolved by binding arbitration administered under the rules of the American Arbitration Association (AAA), except that either party may seek injunctive relief in a court of competent jurisdiction.</P>
        <P>You agree to resolve disputes individually and waive any right to participate in a class action or representative proceeding.</P>
      </Section>

      <Section title="11. Modifications to Terms">
        <P>We reserve the right to update or modify these Terms at any time. Material changes will be communicated via a notice on our website. Your continued use of our services after such changes constitutes your acceptance of the revised Terms.</P>
        <P>We encourage you to review these Terms periodically to stay informed of any updates.</P>
      </Section>

      <Section title="12. Contact">
        <P>For questions about these Terms of Use:</P>
        <P><Strong>V Powered Brands</Strong><br />Boston, Massachusetts, United States</P>
        <ContactBox email="vanessa@vpoweredbrands.com" subject="Terms of Use Inquiry" />
      </Section>
    </LegalShell>
  );
}

/* ── DATA & COMPLIANCE POLICY ──────────────────────────────────── */
export function DataCompliance() {
  return (
    <LegalShell
      title="Data & Compliance Policy"
      subtitle="Our commitment to responsible data handling, security, and regulatory compliance."
      updated="April 14, 2026"
    >
      <PageMeta title="Data & Compliance Policy" description="V Powered Brands Data & Compliance Policy — GDPR, CCPA, secure payment processing, and data protection practices." path="/data-compliance" />

      <Section title="1. Overview">
        <P>V Powered Brands is committed to responsible data stewardship. This Data & Compliance Policy outlines how we collect, store, process, and protect data in accordance with applicable laws — including the <Strong>General Data Protection Regulation (GDPR)</Strong>, the <Strong>California Consumer Privacy Act (CCPA)</Strong>, and other applicable US privacy regulations.</P>
        <P>This policy applies to all data we process in connection with our website, event ticketing platform, digital tools, and consulting services.</P>
      </Section>

      <Section title="2. Data Protection Principles">
        <P>We adhere to the following core principles in all data processing activities:</P>
        <UL items={[
          "Lawfulness, fairness, and transparency — we process data only on a valid legal basis and are open about how we use it",
          "Purpose limitation — data is collected for specified, explicit, and legitimate purposes and not processed beyond those purposes",
          "Data minimization — we collect only the data we need",
          "Accuracy — we take reasonable steps to keep data accurate and up to date",
          "Storage limitation — data is retained only as long as necessary",
          "Integrity and confidentiality — we implement appropriate technical and organizational security measures",
          "Accountability — we take responsibility for demonstrating compliance with these principles",
        ]} />
      </Section>

      <Section title="3. GDPR Compliance">
        <P>For users located in the European Economic Area (EEA) or United Kingdom, we comply with GDPR requirements including:</P>
        <UL items={[
          "Identifying and documenting legal bases for all processing activities",
          "Honoring data subject rights: access, rectification, erasure, restriction, portability, and objection",
          "Obtaining valid consent for marketing communications and non-essential cookies",
          "Implementing appropriate safeguards for international data transfers",
          "Maintaining records of processing activities (Article 30 compliance)",
          "Responding to data subject requests within 30 days",
        ]} />
      </Section>

      <Section title="4. CCPA Compliance">
        <P>For California residents, we comply with CCPA requirements:</P>
        <UL items={[
          "We disclose the categories of personal information we collect and the purposes for which we use it",
          "We do not sell personal information to third parties",
          "We honor requests to know, delete, and opt-out from California consumers within 45 days",
          "We do not discriminate against users who exercise their CCPA rights",
          "Authorized agents may submit CCPA requests on behalf of consumers with proper verification",
        ]} />
      </Section>

      <Section title="5. Secure Payment Processing">
        <P>All payment processing is handled by <Strong>Stripe, Inc.</Strong>, a PCI-DSS Level 1 certified payment processor. Our payment security practices include:</P>
        <UL items={[
          "V Powered Brands never stores, processes, or transmits raw payment card data",
          "All payment pages use HTTPS/TLS encryption",
          "Stripe tokenizes payment methods before they reach our servers",
          "We use Stripe's webhook system with signature verification for payment event notifications",
          "Fraud detection signals are monitored via Stripe Radar",
        ]} />
      </Section>

      <Section title="6. Data Encryption & Storage">
        <UL items={[
          "All data in transit is encrypted using TLS 1.2 or higher",
          "Data at rest is encrypted at the infrastructure level by our hosting provider",
          "Sensitive fields such as passwords are hashed using bcrypt (never stored in plaintext)",
          "Database access is restricted to application-level service accounts with minimal required permissions",
          "Backups are encrypted and retained for a limited period consistent with our retention schedule",
        ]} />
      </Section>

      <Section title="7. Access Control & Internal Data Handling">
        <UL items={[
          "Access to production systems is limited to authorized personnel only",
          "Admin accounts are protected with strong passwords and session-based authentication",
          "Staff access to attendee data is restricted to what is necessary for event operations",
          "All internal access to personal data is logged for audit purposes",
          "Departing team members have access revoked immediately",
        ]} />
      </Section>

      <Section title="8. Third-Party Compliance">
        <P>We work only with third-party providers that demonstrate appropriate data protection standards:</P>
        <UL items={[
          "Stripe (Payments) — PCI-DSS Level 1; processes payment data under its own Privacy Policy",
          "Hosting infrastructure — data processed within facilities subject to SOC 2 controls",
          "Email delivery — GDPR-compliant transactional and marketing email providers",
          "Analytics — we use privacy-respecting analytics with IP anonymization where possible",
        ]} />
        <P>We maintain Data Processing Agreements (DPAs) with all third-party processors handling personal data on our behalf.</P>
      </Section>

      <Section title="9. Incident Response — Data Breach Handling">
        <P>In the event of a data security incident, V Powered Brands will:</P>
        <UL items={[
          "Identify and contain the breach as quickly as possible",
          "Assess the nature and scope of the incident and the data involved",
          "Notify affected users without undue delay where required by law (within 72 hours for GDPR reportable breaches)",
          "Notify relevant supervisory authorities where legally required",
          "Document the incident, response actions, and any corrective measures taken",
          "Conduct a post-incident review to prevent recurrence",
        ]} />
      </Section>

      <Section title="10. User Data Rights & Requests">
        <P>Users may submit requests to exercise their data rights at any time. We will:</P>
        <UL items={[
          "Acknowledge requests within 5 business days",
          "Verify the requestor's identity before processing the request",
          "Fulfill valid requests within 30 days (or 45 days for CCPA requests)",
          "Provide responses at no charge, unless requests are manifestly unfounded or excessive",
        ]} />
        <ContactBox email="vanessa@vpoweredbrands.com" subject="Data Rights Request" />
      </Section>

      <Section title="11. International Data Transfers">
        <P>Our primary operations are based in the United States. Data transferred internationally (e.g., from EEA/UK users) is subject to appropriate safeguards:</P>
        <UL items={[
          "Transfers to Stripe are covered by Stripe's Standard Contractual Clauses",
          "Hosting infrastructure transfers rely on adequacy decisions or SCCs as applicable",
          "We assess international transfer risks and implement supplementary measures where necessary",
        ]} />
      </Section>

      <Section title="12. Policy Review">
        <P>This policy is reviewed and updated at minimum annually, or when significant changes to our data processing activities, applicable law, or technology occur. Questions or compliance inquiries may be directed to:</P>
        <ContactBox email="vanessa@vpoweredbrands.com" subject="Compliance Inquiry" />
      </Section>
    </LegalShell>
  );
}

/* ── IP & COPYRIGHT POLICY ─────────────────────────────────────── */
export function IPPolicy() {
  return (
    <LegalShell
      title="Intellectual Property & Copyright Policy"
      subtitle="Protecting our work, respecting yours, and keeping our community creative and fair."
      updated="April 14, 2026"
    >
      <PageMeta title="IP & Copyright Policy" description="V Powered Brands Intellectual Property & Copyright Policy — ownership, DMCA, and trademark guidelines." path="/ip-policy" />

      <Section title="1. Ownership of Platform & Content">
        <P>All content, materials, and functionality available on the V Powered Brands platform are protected by copyright, trademark, trade dress, patent, and other intellectual property laws of the United States and applicable international treaties.</P>
        <P>This includes, without limitation:</P>
        <UL items={[
          "Website design, layout, and user interface",
          "Written content, articles, blog posts, and educational materials",
          "Graphics, illustrations, photography, and video content",
          "Software code, databases, and platform architecture",
          "Branding elements, logos, and visual identity",
          "E-books, guides, frameworks, and digital downloads",
          "Event materials including decks, signage, and programs",
        ]} />
        <P>Except as expressly permitted in these Terms, no content may be copied, reproduced, distributed, modified, or transmitted in any form without our prior written consent.</P>
      </Section>

      <Section title="2. Limited License to Users">
        <P>V Powered Brands grants you a limited, non-exclusive, non-transferable, revocable license to access and use our platform for personal, non-commercial purposes in accordance with these Terms. This license does not include:</P>
        <UL items={[
          "Reselling or commercial use of any platform content or service",
          "Downloading or copying content for use outside our platform (except as explicitly permitted)",
          "Systematic retrieval of content to create a database or directory",
          "Using our branding, logos, or trademarks without prior written approval",
        ]} />
      </Section>

      <Section title="3. User-Generated Content">
        <P>When you submit content to V Powered Brands (e.g., contact form messages, event feedback, testimonials with your consent), you:</P>
        <UL items={[
          "Retain full ownership of your original content",
          "Grant V Powered Brands a non-exclusive, royalty-free license to use, display, and reproduce your content in connection with our services",
          "Represent that you own or have all necessary rights to submit the content",
          "Represent that the content does not infringe any third-party intellectual property rights",
        ]} />
        <P>We reserve the right to remove any user-submitted content that we determine, in our sole discretion, violates these policies or applicable law.</P>
      </Section>

      <Section title="4. Copyright Infringement — DMCA Policy">
        <P>V Powered Brands respects the intellectual property rights of others and expects users of our platform to do the same. If you believe that content on our platform infringes your copyright, please submit a DMCA takedown notice containing the following:</P>
        <UL items={[
          "Your full legal name and contact information (email, address, phone)",
          "A description of the copyrighted work you believe has been infringed",
          "The specific URL or location of the allegedly infringing content on our platform",
          "A statement that you have a good faith belief that the use is not authorized by the copyright owner, its agent, or the law",
          "A statement that the information in your notice is accurate and, under penalty of perjury, that you are authorized to act on behalf of the copyright owner",
          "Your physical or electronic signature",
        ]} />
        <P>Submit DMCA notices to our designated Copyright Agent:</P>
        <ContactBox email="vanessa@vpoweredbrands.com" subject="DMCA Copyright Takedown Notice" />
      </Section>

      <Section title="5. How We Handle Infringement Claims">
        <P>Upon receiving a valid DMCA notice, we will:</P>
        <UL items={[
          "Acknowledge receipt of the notice within 5 business days",
          "Promptly investigate the claim and review the content in question",
          "Remove or disable access to the allegedly infringing content if the claim appears valid",
          "Notify the user who posted the content, where applicable",
          "Provide the user an opportunity to submit a counter-notification if they believe the content is not infringing",
        ]} />
        <P>If we receive a valid counter-notification, we may restore the content after 10 business days unless the original complainant initiates court action.</P>
      </Section>

      <Section title="6. Repeat Infringer Policy">
        <P>V Powered Brands maintains a strict repeat infringer policy. Accounts found to have repeatedly infringed third-party intellectual property rights will be:</P>
        <UL items={[
          "Issued a formal warning upon a first confirmed violation",
          "Temporarily suspended upon a second violation",
          "Permanently terminated upon a third violation, without refund of any amounts paid",
        ]} />
        <P>We reserve the right to terminate accounts immediately in cases of egregious or willful infringement.</P>
      </Section>

      <Section title="7. Trademark Usage">
        <P>The following are registered or common law trademarks of V Powered Brands:</P>
        <UL items={[
          "V Powered Brands™",
          "V Powered™",
          "The V Powered Brands logo and visual identity",
          "'Empower People. Build Futures.'™",
          "'Powered by Purpose'™ (event series name)",
        ]} />
        <P>You may not use our trademarks:</P>
        <UL items={[
          "In a way that implies sponsorship, endorsement, or affiliation without written permission",
          "As part of your company name, product name, or domain name",
          "In a manner likely to cause confusion or dilute our brand",
          "In any disparaging or misleading context",
        ]} />
        <P>Requests for trademark licensing or co-branding partnerships should be directed to:</P>
        <ContactBox email="vanessa@vpoweredbrands.com" subject="Trademark / Brand Partnership Request" />
      </Section>

      <Section title="8. Contact for Legal Notices">
        <P>All intellectual property-related inquiries, infringement reports, and legal notices should be directed to:</P>
        <P><Strong>V Powered Brands — Legal</Strong><br />Boston, Massachusetts, United States</P>
        <ContactBox email="vanessa@vpoweredbrands.com" subject="Legal Notice — IP/Copyright" />
        <P style={{ marginTop: 12, fontSize: 12, color: DIM }}>We aim to respond to all legal inquiries within 5 business days. For urgent matters involving imminent harm or active infringement, please indicate "URGENT" in your subject line.</P>
      </Section>
    </LegalShell>
  );
}
