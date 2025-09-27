import { Link } from 'react-router-dom';

export const TermsAndConditions = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white shadow-lg rounded-lg p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">Terms and Conditions</h1>
            <p className="text-gray-600">Last updated: {new Date().toLocaleDateString()}</p>
          </div>

          <div className="prose prose-lg max-w-none">
            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">1. Acceptance of Terms</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  By accessing and using Mr.Budget ("the Service"), you accept and agree to be bound by the terms and provision of this agreement. If you do not agree to abide by the above, please do not use this service.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">2. Description of Service</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  Mr.Budget is a personal finance management application that provides:
                </p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Expense tracking and categorization</li>
                  <li>Budget creation and monitoring</li>
                  <li>Financial insights and predictions</li>
                  <li>Goal setting and progress tracking</li>
                  <li>Data visualization and reporting</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">3. User Accounts</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  <strong>Account Creation:</strong> You must provide accurate and complete information when creating an account. You are responsible for maintaining the confidentiality of your account credentials.
                </p>
                <p>
                  <strong>Account Security:</strong> You are responsible for all activities that occur under your account. You must notify us immediately of any unauthorized use of your account.
                </p>
                <p>
                  <strong>Account Termination:</strong> We reserve the right to terminate or suspend your account at any time for violation of these terms or for any other reason at our discretion.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">4. Acceptable Use</h2>
              <div className="text-gray-700 space-y-4">
                <p>You agree to use the Service only for lawful purposes and in accordance with these Terms. You agree not to:</p>
                <ul className="list-disc pl-6 space-y-2">
                  <li>Use the Service for any illegal or unauthorized purpose</li>
                  <li>Attempt to gain unauthorized access to any part of the Service</li>
                  <li>Interfere with or disrupt the Service or servers connected to the Service</li>
                  <li>Transmit any viruses, malware, or other harmful code</li>
                  <li>Use automated systems to access the Service without permission</li>
                  <li>Share your account credentials with others</li>
                  <li>Use the Service to violate any applicable laws or regulations</li>
                </ul>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">5. Financial Information</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  <strong>Data Accuracy:</strong> You are responsible for the accuracy of all financial information you enter into the Service. We are not responsible for any decisions made based on inaccurate data.
                </p>
                <p>
                  <strong>Financial Advice:</strong> The Service provides tools and insights but does not constitute financial advice. You should consult with qualified financial professionals for important financial decisions.
                </p>
                <p>
                  <strong>Data Backup:</strong> While we strive to maintain your data, you are responsible for backing up important financial information.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">6. Privacy and Data Protection</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  Your privacy is important to us. Please review our Privacy Policy, which also governs your use of the Service, to understand our practices.
                </p>
                <p>
                  <strong>Data Ownership:</strong> You retain ownership of your personal and financial data. We process this data only to provide our services.
                </p>
                <p>
                  <strong>Data Security:</strong> We implement appropriate security measures to protect your data, but no system is 100% secure.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">7. Intellectual Property</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  <strong>Service Content:</strong> The Service and its original content, features, and functionality are owned by Mr.Budget and are protected by international copyright, trademark, patent, trade secret, and other intellectual property laws.
                </p>
                <p>
                  <strong>User Content:</strong> You retain ownership of any content you submit to the Service, but you grant us a license to use, modify, and display such content in connection with the Service.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">8. Disclaimers</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  <strong>Service Availability:</strong> The Service is provided "as is" and "as available." We do not guarantee that the Service will be uninterrupted or error-free.
                </p>
                <p>
                  <strong>Financial Predictions:</strong> Any financial predictions or insights provided by the Service are for informational purposes only and should not be considered as financial advice.
                </p>
                <p>
                  <strong>Third-Party Services:</strong> The Service may integrate with third-party services. We are not responsible for the availability or functionality of these services.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">9. Limitation of Liability</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  To the maximum extent permitted by law, Mr.Budget shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, use, goodwill, or other intangible losses, resulting from your use of the Service.
                </p>
                <p>
                  Our total liability to you for any damages arising from or related to these Terms or the Service shall not exceed the amount you paid us for the Service in the 12 months preceding the claim.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">10. Indemnification</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  You agree to defend, indemnify, and hold harmless Mr.Budget and its officers, directors, employees, and agents from and against any claims, damages, obligations, losses, liabilities, costs, or debt, and expenses (including attorney's fees) arising from your use of the Service or violation of these Terms.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">11. Termination</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  <strong>Termination by You:</strong> You may terminate your account at any time by contacting us or using the account deletion feature in the Service.
                </p>
                <p>
                  <strong>Termination by Us:</strong> We may terminate or suspend your account immediately, without prior notice, for conduct that we believe violates these Terms or is harmful to other users, us, or third parties.
                </p>
                <p>
                  <strong>Effect of Termination:</strong> Upon termination, your right to use the Service will cease immediately, and we may delete your account and data.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">12. Governing Law</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  These Terms shall be governed by and construed in accordance with the laws of the jurisdiction in which Mr.Budget operates, without regard to its conflict of law provisions.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">13. Changes to Terms</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  We reserve the right to modify these Terms at any time. We will notify users of any material changes by posting the new Terms on this page and updating the "Last updated" date. Your continued use of the Service after such changes constitutes acceptance of the updated Terms.
                </p>
              </div>
            </section>

            <section className="mb-8">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">14. Contact Information</h2>
              <div className="text-gray-700 space-y-4">
                <p>
                  If you have any questions about these Terms and Conditions, please contact us at:
                </p>
                <div className="bg-gray-100 p-4 rounded-lg">
                  <p><strong>Email:</strong> legal@mr-budget.com</p>
                  <p><strong>Address:</strong> Mr.Budget Legal Team</p>
                </div>
              </div>
            </section>
          </div>

          <div className="mt-8 pt-8 border-t border-gray-200">
            <Link 
              to="/" 
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500"
            >
              ← Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
