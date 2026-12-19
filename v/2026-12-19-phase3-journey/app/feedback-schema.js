
















(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else Object.assign(root, factory());
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const FEEDBACK_STATUSES = ['new', 'awaiting_admin', 'awaiting_player', 'closed'];

  const FEEDBACK_TRANSITIONS = {
    new:             ['awaiting_player', 'closed'],
    awaiting_admin:  ['awaiting_player', 'closed'],
    awaiting_player: ['awaiting_admin', 'closed'],
    closed:          [],
  };


  const FEEDBACK_EVENTS = {

    player_reply:    { by: 'player', to: 'awaiting_admin',  fields: ['lastMessageAt', 'unreadByAdmin', 'messageCount', 'status'] },

    player_mark_read:{ by: 'player', to: null,              fields: ['unreadByPlayer'] },

    admin_reply:     { by: 'admin',  to: 'awaiting_player', fields: ['status', 'unreadByPlayer', 'unreadByAdmin', 'lastMessageAt', 'messageCount'] },

    admin_close:     { by: 'admin',  to: 'closed',          fields: ['status', 'closedAt', 'closedBy'] },

    auto_close_30d:  { by: 'system', to: 'closed',          from: ['awaiting_player'], fields: ['status', 'closedAt', 'closedBy'], closedBy: 'system:auto_30d' },
  };

  const PLAYER_UPDATE_PATHS = {
    markRead:      FEEDBACK_EVENTS.player_mark_read.fields,
    appendMessage: FEEDBACK_EVENTS.player_reply.fields,
  };

  function canTransition(from, to) {
    return Array.isArray(FEEDBACK_TRANSITIONS[from]) && FEEDBACK_TRANSITIONS[from].includes(to);
  }



  function normalizeFeedbackStatus(d) {
    if (d.status) return d.status;
    if (d.wantReply === true) return 'awaiting_admin';
    return 'closed';
  }
  function normalizeUnread(d, side) {

    const key = side === 'player' ? 'unreadByPlayer' : 'unreadByAdmin';
    return d[key] === true;
  }
  function normalizeMessageCount(d) {
    return typeof d.messageCount === 'number' ? d.messageCount : 0;
  }
  function normalizeLastMessageAt(d) {

    return d.lastMessageAt || d.createdAt || null;
  }


  function playerReplyUpdate({ serverTimestamp, increment }) {
    return { lastMessageAt: serverTimestamp, unreadByAdmin: true, messageCount: increment(1), status: FEEDBACK_EVENTS.player_reply.to };
  }
  function playerMarkReadUpdate() {
    return { unreadByPlayer: false };
  }
  function adminReplyUpdate({ serverTimestamp, increment }) {
    return { status: FEEDBACK_EVENTS.admin_reply.to, unreadByPlayer: true, unreadByAdmin: false, lastMessageAt: serverTimestamp, messageCount: increment(1) };
  }
  function adminCloseUpdate({ serverTimestamp, closedBy }) {
    return { status: 'closed', closedAt: serverTimestamp, closedBy };
  }
  function autoCloseUpdate({ serverTimestamp }) {
    return { status: 'closed', closedAt: serverTimestamp, closedBy: FEEDBACK_EVENTS.auto_close_30d.closedBy };
  }

  return {
    FEEDBACK_STATUSES, FEEDBACK_TRANSITIONS, FEEDBACK_EVENTS, PLAYER_UPDATE_PATHS, canTransition,
    normalizeFeedbackStatus, normalizeUnread, normalizeMessageCount, normalizeLastMessageAt,
    playerReplyUpdate, playerMarkReadUpdate, adminReplyUpdate, adminCloseUpdate, autoCloseUpdate,
  };
});
