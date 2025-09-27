import nodemailer from 'nodemailer';

class EmailService {
  constructor() {
    this.transporter = null;
    this.initialized = false;
  }

  initialize() {
    if (this.initialized) {
      return;
    }

    try {
      // Check if email credentials are provided
      const hasEmailCredentials = process.env.EMAIL_USER && process.env.EMAIL_PASS;
      
      if (!hasEmailCredentials) {
        console.log('Email service disabled - no credentials found');
        this.transporter = null;
        this.initialized = true;
        return;
      }

      this.transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST || 'smtp.gmail.com',
        port: process.env.EMAIL_PORT || 587,
        secure: false, // true for 465, false for other ports
        auth: {
          user: process.env.EMAIL_USER,
          pass: process.env.EMAIL_PASS
        }
      });
      // Email service initialized successfully
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize email service:', error);
      this.initialized = true;
      throw error;
    }
  }

  async sendPasswordResetEmail(email, resetToken, userName) {
    this.initialize();
    
    if (!this.transporter) {
      return { success: true, messageId: 'disabled' };
    }

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/reset-password?token=${resetToken}`;
    
    const mailOptions = {
      from: `"Mr.Budget" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Password Reset Request - Mr.Budget',
      html: this.getPasswordResetTemplate(userName, resetUrl)
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Password reset email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Error sending password reset email:', error);
      throw new Error('Failed to send password reset email');
    }
  }

  getPasswordResetTemplate(userName, resetUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset - Mr.Budget</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            background-color: #3b82f6;
            color: white;
            width: 50px;
            height: 50px;
            border-radius: 10px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 15px;
          }
          .title {
            color: #1f2937;
            font-size: 24px;
            margin: 0;
          }
          .content {
            margin-bottom: 30px;
          }
          .button {
            display: inline-block;
            background-color: #3b82f6;
            color: white;
            padding: 12px 30px;
            text-decoration: none;
            border-radius: 6px;
            font-weight: 500;
            margin: 20px 0;
          }
          .button:hover {
            background-color: #2563eb;
          }
          .footer {
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #e5e7eb;
            font-size: 14px;
            color: #6b7280;
            text-align: center;
          }
          .warning {
            background-color: #fef3c7;
            border: 1px solid #f59e0b;
            border-radius: 6px;
            padding: 15px;
            margin: 20px 0;
            color: #92400e;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">M</div>
            <h1 class="title">Mr.Budget</h1>
          </div>
          
          <div class="content">
            <h2>Password Reset Request</h2>
            <p>Hello ${userName},</p>
            <p>We received a request to reset your password for your Mr.Budget account. If you made this request, click the button below to reset your password:</p>
            
            <div style="text-align: center;">
              <a href="${resetUrl}" class="button">Reset My Password</a>
            </div>
            
            <p>Or copy and paste this link into your browser:</p>
            <p style="word-break: break-all; background-color: #f3f4f6; padding: 10px; border-radius: 4px; font-family: monospace;">${resetUrl}</p>
            
            <div class="warning">
              <strong>Important:</strong>
              <ul>
                <li>This link will expire in 15 minutes</li>
                <li>If you didn't request this password reset, please ignore this email</li>
                <li>For security reasons, this link can only be used once</li>
              </ul>
            </div>
          </div>
          
          <div class="footer">
            <p>This email was sent from Mr.Budget. If you have any questions, please contact our support team.</p>
            <p>&copy; 2024 Mr.Budget. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  async sendPasswordResetConfirmation(email, userName) {
    this.initialize();
    
    if (!this.transporter) {
      return { success: true, messageId: 'disabled' };
    }

    const mailOptions = {
      from: `"Mr.Budget" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Password Successfully Reset - Mr.Budget',
      html: this.getPasswordResetConfirmationTemplate(userName)
    };

    try {
      const info = await this.transporter.sendMail(mailOptions);
      console.log('Password reset confirmation email sent:', info.messageId);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error('Error sending confirmation email:', error);
      throw new Error('Failed to send confirmation email');
    }
  }

  getPasswordResetConfirmationTemplate(userName) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Password Reset Confirmation - Mr.Budget</title>
        <style>
          body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f4f4f4;
          }
          .container {
            background-color: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 30px;
          }
          .logo {
            background-color: #10b981;
            color: white;
            width: 50px;
            height: 50px;
            border-radius: 10px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            font-size: 24px;
            font-weight: bold;
            margin-bottom: 15px;
          }
          .title {
            color: #1f2937;
            font-size: 24px;
            margin: 0;
          }
          .success {
            background-color: #d1fae5;
            border: 1px solid #10b981;
            border-radius: 6px;
            padding: 15px;
            margin: 20px 0;
            color: #065f46;
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <div class="logo">✓</div>
            <h1 class="title">Mr.Budget</h1>
          </div>
          
          <div class="content">
            <h2>Password Successfully Reset</h2>
            <p>Hello ${userName},</p>
            
            <div class="success">
              <strong>Your password has been successfully reset!</strong>
            </div>
            
            <p>Your Mr.Budget account password has been updated. You can now log in with your new password.</p>
            
            <p>If you made this change, no further action is required.</p>
            <p>If you did not make this change, please contact our support team immediately.</p>
          </div>
          
          <div class="footer">
            <p>This email was sent from Mr.Budget. If you have any questions, please contact our support team.</p>
            <p>&copy; 2024 Mr.Budget. All rights reserved.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}

export default new EmailService();
