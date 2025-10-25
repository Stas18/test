// components/menuCreator.js
const i18n = require('../locales');

const menuCreator = {
  createMainMenu: (isAdmin = false) => ({
    reply_markup: {
      keyboard: [
        [
          { text: i18n.buttons.meetingInfo }, 
          { text: i18n.buttons.subscription }
        ],
        [
          { text: i18n.buttons.filmHistory }, 
          { text: i18n.buttons.filmRating }
        ],
        ...(isAdmin ? [[{ text: i18n.buttons.adminPanel }]] : [])
      ],
      resize_keyboard: true
    }
  }),

  createAdminPanel: () => ({
    reply_markup: {
      keyboard: [
        [
          { text: i18n.buttons.addFilm }, 
          { text: i18n.buttons.statistics }
        ],
        [
          { text: i18n.buttons.broadcast }, 
          { text: i18n.buttons.votingManagement }
        ],
        [
          { text: i18n.buttons.saveToHistory }, 
          { text: i18n.buttons.mainMenu }
        ]
      ],
      resize_keyboard: true
    }
  }),

  createVotingManagementKeyboard: () => ({
    reply_markup: {
      keyboard: [
        [
          { text: '1⭐' }, { text: '2⭐' }, { text: '3⭐' }, 
          { text: '4⭐' }, { text: '5⭐' }
        ],
        [
          { text: '6⭐' }, { text: '7⭐' }, { text: '8⭐' }, 
          { text: '9⭐' }, { text: '10⭐' }
        ],
        [
          { text: i18n.buttons.votingStats }, 
          { text: i18n.buttons.deleteLastRating }
        ],
        [
          { text: i18n.buttons.resetVoting }, 
          { text: i18n.buttons.backToAdmin }
        ]
      ],
      resize_keyboard: true
    }
  }),

  createRatingKeyboard: () => ({
    reply_markup: {
      inline_keyboard: [
        [
          { text: '1⭐', callback_data: 'rate_1' },
          { text: '2⭐', callback_data: 'rate_2' },
          { text: '3⭐', callback_data: 'rate_3' },
          { text: '4⭐', callback_data: 'rate_4' },
          { text: '5⭐', callback_data: 'rate_5' }
        ],
        [
          { text: '6⭐', callback_data: 'rate_6' },
          { text: '7⭐', callback_data: 'rate_7' },
          { text: '8⭐', callback_data: 'rate_8' },
          { text: '9⭐', callback_data: 'rate_9' },
          { text: '10⭐', callback_data: 'rate_10' }
        ]
      ]
    }
  }),

  createSubscriptionKeyboard: (isSubscribed) => ({
    reply_markup: {
      inline_keyboard: [
        [
          { 
            text: isSubscribed ? i18n.buttons.unsubscribe : i18n.buttons.subscribe, 
            callback_data: 'toggle_subscription' 
          }
        ]
      ]
    }
  })
};

module.exports = menuCreator;