import mongoose from 'mongoose';
import crypto from 'crypto';

const passwordResetSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  token: {
    type: String,
    required: true,
    unique: true
  },
  expiresAt: {
    type: Date,
    required: true,
    default: () => new Date(Date.now() + 15 * 60 * 1000) // 15 minutes from now
  },
  used: {
    type: Boolean,
    default: false
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Index for efficient queries
passwordResetSchema.index({ token: 1 });
passwordResetSchema.index({ email: 1 });
passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 }); // Auto-delete expired tokens

// Static method to generate reset token
passwordResetSchema.statics.generateToken = function() {
  return crypto.randomBytes(32).toString('hex');
};

// Static method to create password reset request
passwordResetSchema.statics.createResetRequest = async function(email, userId) {
  // Delete any existing reset requests for this email
  await this.deleteMany({ email, used: false });
  
  // Generate new token
  const token = this.generateToken();
  
  // Create new reset request
  const resetRequest = new this({
    email,
    token,
    user: userId
  });
  
  await resetRequest.save();
  return resetRequest;
};

// Instance method to check if token is valid
passwordResetSchema.methods.isValid = function() {
  return !this.used && this.expiresAt > new Date();
};

// Instance method to mark as used
passwordResetSchema.methods.markAsUsed = function() {
  this.used = true;
  return this.save();
};

export default mongoose.model('PasswordReset', passwordResetSchema);
