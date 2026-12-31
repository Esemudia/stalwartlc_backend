"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BoardMeetingSchema = exports.BoardMeeting = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let BoardMeeting = class BoardMeeting extends mongoose_2.Document {
    entityId;
    clientId;
    title;
    meetingType;
    scheduledDate;
    noticeDate;
    quorumRequired;
    quorumMet;
    attendees;
    agendaItems;
    packItems;
    packDocUrl;
    minutesSummary;
    minutesComments;
    minutesStatus;
    executedMinutesUrl;
    eSignatureStatus;
    lockedAt;
    resolutions;
};
exports.BoardMeeting = BoardMeeting;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Entity', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], BoardMeeting.prototype, "entityId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Client' }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], BoardMeeting.prototype, "clientId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], BoardMeeting.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        default: 'Board Meeting',
        enum: ['Board Meeting', 'Committee Meeting', 'AGM', 'EGM', 'Written / Circular Resolution'],
    }),
    __metadata("design:type", String)
], BoardMeeting.prototype, "meetingType", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", Date)
], BoardMeeting.prototype, "scheduledDate", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], BoardMeeting.prototype, "noticeDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 2 }),
    __metadata("design:type", Number)
], BoardMeeting.prototype, "quorumRequired", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: false }),
    __metadata("design:type", Boolean)
], BoardMeeting.prototype, "quorumMet", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                name: String,
                role: String,
                present: { type: Boolean, default: false },
                apology: { type: Boolean, default: false },
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], BoardMeeting.prototype, "attendees", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                title: String,
                presenter: String,
                votesFor: { type: Number, default: 0 },
                votesAgainst: { type: Number, default: 0 },
                abstentions: { type: Number, default: 0 },
                outcome: { type: String, default: 'pending' },
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], BoardMeeting.prototype, "agendaItems", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [String], default: [] }),
    __metadata("design:type", Array)
], BoardMeeting.prototype, "packItems", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], BoardMeeting.prototype, "packDocUrl", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], BoardMeeting.prototype, "minutesSummary", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [{ author: String, comment: String, createdAt: Date }],
        default: [],
    }),
    __metadata("design:type", Array)
], BoardMeeting.prototype, "minutesComments", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'draft', enum: ['draft', 'approved', 'locked'] }),
    __metadata("design:type", String)
], BoardMeeting.prototype, "minutesStatus", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", String)
], BoardMeeting.prototype, "executedMinutesUrl", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 'pending', enum: ['pending', 'sent', 'signed'] }),
    __metadata("design:type", String)
], BoardMeeting.prototype, "eSignatureStatus", void 0);
__decorate([
    (0, mongoose_1.Prop)(),
    __metadata("design:type", Date)
], BoardMeeting.prototype, "lockedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: [
            {
                title: String,
                reference: String,
                approvingBody: String,
                status: { type: String, default: 'open' },
                assignedToId: String,
                dueDate: Date,
                generatedTaskId: String,
                generatedObligationId: String,
            },
        ],
        default: [],
    }),
    __metadata("design:type", Array)
], BoardMeeting.prototype, "resolutions", void 0);
exports.BoardMeeting = BoardMeeting = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'board_meetings' })
], BoardMeeting);
exports.BoardMeetingSchema = mongoose_1.SchemaFactory.createForClass(BoardMeeting);
//# sourceMappingURL=board-meeting.schema.js.map