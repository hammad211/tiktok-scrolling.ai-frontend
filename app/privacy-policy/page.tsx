import Link from "next/link";

export default function PrivacyPolicy() {
    return (
      <div className="p-8 max-w-7xl mx-auto">
        <Link href="/" className="text-blue-600 hover:underline mb-4 inline-block">
            ← Back to Home
        </Link>
        <h1 className="text-3xl font-bold mb-4">Privacy Policy</h1>
        <p className="text-sm text-gray-500 mb-8">Effective Date: May 23rd, 2025</p>
  
        <p className="mb-4">
          Welcome to <strong>Scrolling AI</strong>! We are committed to protecting your privacy and ensuring that your personal
          information is handled in a safe and responsible manner. This Privacy Policy outlines how we collect, use,
          disclose, and safeguard your information when you use our software-as-a-service (SaaS) platform, Scrolling AI.
        </p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">1. Information We Collect</h2>
        <h3 className="font-semibold mb-1">1.1 Personal Information</h3>
        <p className="mb-2">We may collect personal information that you provide to us directly, including but not limited to:</p>
        <ul className="list-disc list-inside mb-4 text-gray-700">
          <li>Name</li>
          <li>Email address</li>
          <li>Phone number</li>
          <li>Billing information</li>
          <li>Account credentials</li>
        </ul>
  
        <h3 className="font-semibold mb-1">1.2 Usage Data</h3>
        <p className="mb-2">We collect information automatically when you use Scrolling AI, such as:</p>
        <ul className="list-disc list-inside mb-4 text-gray-700">
          <li>IP address</li>
          <li>Browser type</li>
          <li>Device information</li>
          <li>Pages visited and time spent on our platform</li>
          <li>Referring URLs</li>
        </ul>
  
        <h3 className="font-semibold mb-1">1.3 Cookies and Tracking Technologies</h3>
        <p className="mb-4">We use cookies and similar tracking technologies to enhance your experience, gather usage data, and understand user preferences.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">2. How We Use Your Information</h2>
        <h3 className="font-semibold mb-1">2.1 To Provide and Improve Our Services</h3>
        <ul className="list-disc list-inside mb-4 text-gray-700">
          <li>Operate and maintain Scrolling AI</li>
          <li>Process transactions and manage your account</li>
          <li>Provide customer support</li>
          <li>Improve and personalize your experience</li>
        </ul>
  
        <h3 className="font-semibold mb-1">2.2 Communication</h3>
        <ul className="list-disc list-inside mb-4 text-gray-700">
          <li>Send you updates, newsletters, and marketing communications (you can opt out at any time)</li>
          <li>Respond to your inquiries and requests</li>
        </ul>
  
        <h3 className="font-semibold mb-1">2.3 Compliance and Protection</h3>
        <ul className="list-disc list-inside mb-4 text-gray-700">
          <li>Comply with legal obligations</li>
          <li>Protect our rights, privacy, safety, or property and that of our users</li>
        </ul>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">3. How We Share Your Information</h2>
        <h3 className="font-semibold mb-1">3.1 Service Providers</h3>
        <p className="mb-4">We may share your information with third-party service providers who assist us in operating our platform and conducting our business. These providers are bound by confidentiality agreements and are not permitted to use your information for any other purpose.</p>
  
        <h3 className="font-semibold mb-1">3.2 Legal Requirements</h3>
        <p className="mb-4">We may disclose your information if required by law or in response to valid requests by public authorities.</p>
  
        <h3 className="font-semibold mb-1">3.3 Business Transfers</h3>
        <p className="mb-4">In the event of a merger, acquisition, or sale of assets, your information may be transferred as part of the transaction. We will notify you of any such change and outline your options.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">4. Data Security</h2>
        <p className="mb-4">We implement industry-standard security measures to protect your information from unauthorized access, alteration, disclosure, or destruction. However, no security system is impenetrable, and we cannot guarantee the absolute security of your data.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">5. Your Choices</h2>
        <h3 className="font-semibold mb-1">5.1 Access and Correction</h3>
        <p className="mb-4">You have the right to access and correct your personal information. You can update your account information by logging into your account or contacting us.</p>
  
        <h3 className="font-semibold mb-1">5.2 Data Retention</h3>
        <p className="mb-4">We retain your personal information only as long as necessary to fulfill the purposes outlined in this Privacy Policy, comply with legal obligations, and resolve disputes.</p>
  
        <h3 className="font-semibold mb-1">5.3 Opt-Out</h3>
        <p className="mb-4">You can opt out of receiving marketing communications from us by following the unsubscribe instructions provided in our emails.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">6. Children's Privacy</h2>
        <p className="mb-4">Scrolling AI is not intended for children under the age of 13. We do not knowingly collect personal information from children under 13. If we become aware that we have inadvertently received personal information from a child under 13, we will delete such information from our records.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">7. International Data Transfers</h2>
        <p className="mb-4">Your information may be transferred to and processed in countries other than your own. We ensure that appropriate safeguards are in place to protect your information when it is transferred internationally.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">8. Changes to This Privacy Policy</h2>
        <p className="mb-4">We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on our platform and updating the effective date. Your continued use of Scrolling AI after the effective date constitutes your acceptance of the revised policy.</p>
  
        <h2 className="text-xl font-semibold mt-6 mb-2">9. Contact Us</h2>
        <p className="mb-4">If you have any questions or concerns about this Privacy Policy, please contact us at:</p>
        <p className="mb-4"><strong>Email:</strong> support@scrolling.ai</p>
  
        <p>Thank you for choosing Scrolling AI. Your privacy is important to us, and we are committed to protecting your personal information with the highest standards of ethics and security.</p>
      </div>
    );
  }
  