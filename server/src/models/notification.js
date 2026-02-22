const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    type: {
        type: String,
        enum: ['info', 'success', 'warning', 'error'],
        default: 'info',
    },
    read: {
        type: Boolean,
        default: false,
    },
    relatedItem: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'itemModel',
    },
    itemModel: {
        type: String,
        enum: ['LostItem', 'FoundItem'],
    },
}, { timestamps: true });

module.exports = mongoose.model('Notification', notificationSchema);
