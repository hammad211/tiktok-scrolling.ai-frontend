import Link from "next/link";

export default function TermsOfService() {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <Link href="/" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back to Home
        </Link>
        <h1 className="text-3xl font-bold mb-4">Terms of Service</h1>
        <p className="text-sm text-gray-500 mb-8">Effective Date: May 23rd, 2025</p>
  
        <p className="mb-4">
          Welcome to <strong>Scrolling AI</strong>! These Terms of Service ("Terms") govern your access to and use of our
          software-as-a-service (SaaS) platform, Scrolling AI ("Service"). By using the Service, you agree to be bound by
          these Terms. If you do not agree to these Terms, please do not use the Service.
        </p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">1. Use of the Service</h2>
        <p className="mb-2 font-semibold">1.1 Eligibility</p>
        <p className="mb-4">You must be at least 18 years old to use the Service. By using the Service, you represent and warrant that you meet this requirement.</p>
  
        <p className="mb-2 font-semibold">1.2 Account Registration</p>
        <p className="mb-4">To access certain features of the Service, you may need to register for an account. You agree to provide accurate, current, and complete information and are responsible for safeguarding your credentials.</p>
  
        <p className="mb-2 font-semibold">1.3 Acceptable Use</p>
        <ul className="list-disc list-inside mb-4 text-gray-700">
          <li>Do not use the Service in ways that could harm or impair it.</li>
          <li>No scraping or unauthorized data monitoring.</li>
          <li>No introduction of harmful code or attempts to gain unauthorized access.</li>
          <li>No actions that damage or falsify our reputation.</li>
        </ul>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">2. Intellectual Property</h2>
        <p className="mb-2 font-semibold">2.1 Ownership</p>
        <p className="mb-4">All content and functionality of the Service are owned by Scrolling AI or its licensors and are protected under intellectual property laws.</p>
  
        <p className="mb-2 font-semibold">2.2 Limited License</p>
        <p className="mb-4">We grant you a limited, non-exclusive license to use the Service for personal or internal business use.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">3. Fees and Payment</h2>
        <p className="mb-2 font-semibold">3.1 Subscription Fees</p>
        <p className="mb-4">Certain features may require payment. Fees are billed in advance and are non-refundable unless otherwise stated.</p>
  
        <p className="mb-2 font-semibold">3.2 Changes to Fees</p>
        <p className="mb-4">We may change fees with notice before the next billing period. Continued use implies agreement.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">4. Term and Termination</h2>
        <p className="mb-2 font-semibold">4.1 Term</p>
        <p className="mb-4">These Terms remain in effect until terminated by either party.</p>
  
        <p className="mb-2 font-semibold">4.2 Termination by You</p>
        <p className="mb-4">You may terminate your account anytime by contacting us. Stop using the Service and delete all materials in your possession.</p>
  
        <p className="mb-2 font-semibold">4.3 Termination by Us</p>
        <p className="mb-4">We may suspend or terminate your access at any time without notice if you breach these Terms.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">5. Disclaimers and Limitation of Liability</h2>
        <p className="mb-2 font-semibold">5.1 Disclaimer of Warranties</p>
        <p className="mb-4">The Service is provided “as is” without warranties. We disclaim all liability for implied warranties.</p>
  
        <p className="mb-2 font-semibold">5.2 Limitation of Liability</p>
        <p className="mb-4">We are not liable for indirect damages, including lost profits, data loss, or unauthorized access issues.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">6. Indemnification</h2>
        <p className="mb-4">You agree to defend and indemnify Scrolling AI from any claims or liabilities arising from your violation of these Terms or misuse of the Service.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">7. Governing Law and Dispute Resolution</h2>
        <p className="mb-2 font-semibold">7.1 Governing Law</p>
        <p className="mb-4">These Terms are governed by the laws of the jurisdiction where Scrolling AI is headquartered.</p>
  
        <p className="mb-2 font-semibold">7.2 Dispute Resolution</p>
        <p className="mb-4">Disputes will be resolved via binding arbitration in our jurisdiction. Both parties share arbitration costs equally.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">8. Changes to These Terms</h2>
        <p className="mb-4">We may update these Terms from time to time. Continued use after changes indicates acceptance of the new Terms.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">9. Miscellaneous</h2>
        <p className="mb-2 font-semibold">9.1 Entire Agreement</p>
        <p className="mb-4">These Terms are the complete agreement between you and Scrolling AI regarding the Service.</p>
  
        <p className="mb-2 font-semibold">9.2 Waiver and Severability</p>
        <p className="mb-4">No waiver will be binding unless in writing. If any term is invalid, the rest remain enforceable.</p>
  
        <p className="mb-2 font-semibold">9.3 Assignment</p>
        <p className="mb-4">You may not assign your rights under these Terms without our written consent. We may assign freely.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">10. Contact Information</h2>
        <p className="mb-4">If you have questions about these Terms, contact us at:</p>
        <p className="mb-8"><strong>Email:</strong> support@scrolling.ai</p>
  
        <p>Thank you for using Scrolling AI. We are committed to providing you with an ethical and transparent service that respects your rights and privacy.</p>
      </div>
    );
  }
  