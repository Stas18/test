const meetingManager = require('../managers/meetingManager.js');
const votingManager = require('../managers/votingManager.js');
const subscriptionsManager = require('../managers/subscriptionsManager.js');
const filmsManager = require('../managers/filmsManager.js');
const menuCreator = require('../components/menuCreator.js');
const formatter = require('../components/formatter.js');
const logger = require('../utils/logger.js');
const config = require('../config.js');
const votingHandlers = require('./votingHandlers.js');
const saveToHistoryHandler = require('./saveToHistoryHandler');
const { sendBroadcast } = require('./broadcastHandlers.js');
const i18n = require('../locales/index.js');

const isAdmin = (chatId) => config.ADMIN_IDS.includes(chatId.toString());

const messageHandlers = {
  handleMeetingInfo: async (bot, chatId) => {
    const meeting = meetingManager.getCurrent();
    const voting = votingManager.getCurrent();

    try {
      if (meeting.poster && meeting.poster !== config.DEFAULT_MEETING.poster) {
        await bot.sendPhoto(chatId, meeting.poster, {
          caption: formatter.formatMeetingInfo(meeting, voting),
          parse_mode: 'HTML'
        });
      } else {
        await bot.sendMessage(chatId, formatter.formatMeetingInfo(meeting, voting), {
          parse_mode: 'HTML'
        });
      }
    } catch (error) {
      logger.error(`Ошибка отправки информации о встрече:`, error);
      await bot.sendMessage(chatId, i18n.messages.errors.general);
    }
  },

  handleSubscription: async (bot, chatId) => {
    const isSubscribed = subscriptionsManager.isSubscribed(chatId);
    await bot.sendMessage(
      chatId,
      `${i18n.messages.subscription.title}\n\n` +
      `Статус: ${isSubscribed ? i18n.messages.subscription.statusSubscribed : i18n.messages.subscription.statusUnsubscribed}\n\n` +
      i18n.messages.subscription.description,
      {
        parse_mode: 'HTML',
        ...menuCreator.createSubscriptionKeyboard(isSubscribed)
      }
    );
  },

  handleFilmHistory: async (bot, chatId) => {
    const recentFilms = filmsManager.getRecent(10);
    await bot.sendMessage(chatId, formatter.formatFilmHistory(recentFilms), {
      parse_mode: 'HTML'
    });
  },

  handleFilmRating: async (bot, chatId) => {
    const meeting = meetingManager.getCurrent();
    const voting = votingManager.getCurrent();

    if (meeting.film === config.DEFAULT_MEETING.film) {
      await bot.sendMessage(chatId, i18n.messages.film.noActiveFilm);
      return;
    }

    await bot.sendMessage(
      chatId,
      i18n.messages.film.ratingInfo
        .replace('{film}', meeting.film)
        .replace('{average}', voting.average)
        .replace('{votersCount}', voting.votersCount),
      { parse_mode: 'HTML' }
    );
  },

  handleAdminPanel: async (bot, chatId) => {
    if (!isAdmin(chatId)) {
      await bot.sendMessage(chatId, i18n.messages.admin.accessDenied);
      return;
    }

    const subscriptions = subscriptionsManager.getAll();
    const voting = votingManager.getCurrent();

    await bot.sendMessage(
      chatId,
      i18n.messages.admin.panel
        .replace('{subscribersCount}', subscriptions.size)
        .replace('{votersCount}', voting.votersCount)
        .replace('{average}', voting.average),
      {
        parse_mode: 'HTML',
        ...menuCreator.createAdminPanel()
      }
    );
  },

  handleAddFilm: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;

    await bot.sendMessage(
      chatId,
      i18n.messages.addFilm.prompt,
      { parse_mode: 'HTML' }
    );
  },

  handleStatistics: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;
    const voting = votingManager.getCurrent();
    await bot.sendMessage(chatId, formatter.formatRatingStats(voting), {
      parse_mode: 'HTML'
    });
  },

  handleBroadcast: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;
    await bot.sendMessage(
      chatId,
      i18n.messages.broadcast.prompt,
      { parse_mode: 'HTML' }
    );
  },

  handleVotingManagement: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;
    await votingHandlers.initializeVotingManagement(bot, chatId);
  },

  handleVotingStatistics: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;
    const voting = votingManager.getCurrent();
    await bot.sendMessage(chatId, formatter.formatRatingStats(voting), {
      parse_mode: 'HTML'
    });
  },

  handleSaveToHistory: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;
    await saveToHistoryHandler.handleSaveToHistory(bot, chatId);
  },

  handleMainMenu: async (bot, chatId, admin) => {
    await bot.sendMessage(chatId, i18n.messages.navigation.mainMenu,
      menuCreator.createMainMenu(admin)
    );
  },

  handleBackToAdmin: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;
    const subscriptions = subscriptionsManager.getAll();
    const voting = votingManager.getCurrent();

    await bot.sendMessage(
      chatId,
      i18n.messages.admin.panel
        .replace('{subscribersCount}', subscriptions.size)
        .replace('{votersCount}', voting.votersCount)
        .replace('{average}', voting.average),
      {
        parse_mode: 'HTML',
        ...menuCreator.createAdminPanel()
      }
    );
  },

  handleRemoveLastRating: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;
    await votingHandlers.handleRemoveLastRating(bot, chatId);
  },

  handleResetVoting: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;
    await votingHandlers.handleResetVoting(bot, chatId);
  },

  handleTestSheets: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;
    await saveToHistoryHandler.testSheetsConnection(bot, chatId);
  },
};

module.exports = messageHandlers;