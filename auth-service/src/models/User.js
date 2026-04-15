const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    email: { type: String, required: true, unique: true, index: true },
    username: { type: String },
    passwordHash: { type: String },
    profilePhotoUrl: { type: String },
    signupProvider: { type: String },
    isActive: { type: Boolean, default: true },
    createdAt: { type: Number },
    lastLoginAt: { type: Number },
    version: { type: Number, default: 0 },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} }
}, {
    collection: 'users',
    timestamps: false
});

// For optimistic locking equivalent
userSchema.plugin(require('mongoose').model('User', userSchema).schema ? () => {} : function(schema) {
    schema.pre('save', function(next) {
        if (!this.isNew) {
            this.version++;
        }
        next();
    });
});

module.exports = mongoose.models.User || mongoose.model('User', userSchema);
