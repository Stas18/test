const meetingManager = require('../managers/meetingManager.js');
const votingManager = require('../managers/votingManager.js');
const menuCreator = require('../components/menuCreator.js');
const formatter = require('../components/formatter.js');
const logger = require('../utils/logger.js');
const config = require('../config.js');
const i18n = require('../locales/index.js');

const votingStates = new Map();

const isAdmin = (chatId) => config.ADMIN_IDS.includes(chatId.toString());

const votingHandlers = {
  getVotingState: (chatId) => {
    if (!votingStates.has(chatId)) {
      votingStates.set(chatId, {
        activeMessageId: null,
        tempMessages: [],
        lastUpdated: Date.now()
      });
    }
    return votingStates.get(chatId);
  },

  createVotingManagementMessage: async (bot, chatId) => {
    const meeting = meetingManager.getCurrent();
    const voting = votingManager.getCurrent();
    const state = votingHandlers.getVotingState(chatId);
    
    try {
      if (state.activeMessageId) {
        try {
          await bot.deleteMessage(chatId, state.activeMessageId);
        } catch (error) {}
      }
      
      await votingHandlers.clearTempMessages(bot, chatId);
      
      const message = await bot.sendMessage(
        chatId,
        formatter.formatVotingManagement(meeting, voting),
        {
          parse_mode: 'HTML',
          ...menuCreator.createVotingManagementKeyboard()
        }
      );
      
      state.activeMessageId = message.message_id;
      state.lastUpdated = Date.now();
      logger.debug(`Создано новое сообщение голосования для чата ${chatId}`);
      return message;
    } catch (error) {
      logger.error(`Ошибка создания сообщения голосования для ${chatId}:`, error);
      throw error;
    }
  },

  refreshVotingManagementMessage: async (bot, chatId) => {
    try {
      await votingHandlers.createVotingManagementMessage(bot, chatId);
      return true;
    } catch (error) {
      logger.error(`Ошибка обновления сообщения голосования для ${chatId}:`, error);
      return false;
    }
  },

  clearTempMessages: async (bot, chatId) => {
    const state = votingHandlers.getVotingState(chatId);
    
    if (state.tempMessages && state.tempMessages.length > 0) {
      for (const messageId of state.tempMessages) {
        try {
          await bot.deleteMessage(chatId, messageId);
        } catch (error) {}
      }
      state.tempMessages = [];
    }
  },

  addTempMessage: async (bot, chatId, text, delay = 2000) => {
    const state = votingHandlers.getVotingState(chatId);
    
    try {
      const tempMessage = await bot.sendMessage(chatId, text, { 
        parse_mode: 'HTML' 
      });
      
      state.tempMessages.push(tempMessage.message_id);
      
      setTimeout(async () => {
        try {
          await bot.deleteMessage(chatId, tempMessage.message_id);
          state.tempMessages = state.tempMessages.filter(id => id !== tempMessage.message_id);
        } catch (error) {}
      }, delay);
      
      return tempMessage;
    } catch (error) {
      logger.error(`Ошибка создания временного сообщения для ${chatId}:`, error);
      return null;
    }
  },

  handleRatingInput: async (bot, rating, msg) => {
    const chatId = msg.chat.id;
    
    if (!isAdmin(chatId)) {
      logger.warn(`Пользователь ${chatId} попытался добавить оценку без прав`);
      return;
    }

    logger.info(`Админ ${chatId} добавляет оценку ${rating}`);

    try {
      const voting = votingManager.addRating('Участник', rating);
      const meeting = meetingManager.getCurrent();

      await votingHandlers.refreshVotingManagementMessage(bot, chatId);

      await votingHandlers.addTempMessage(
        bot, 
        chatId, 
        i18n.messages.voting.ratingAdded
          .replace('{rating}', rating)
          .replace('{average}', voting.average),
        2000
      );
      
      logger.info(`Админ ${chatId} добавил оценку ${rating}`);
    } catch (error) {
      logger.error(`Ошибка добавления оценки администратором ${chatId}:`, error);
      await votingHandlers.addTempMessage(
        bot,
        chatId,
        i18n.messages.voting.error,
        2000
      );
    }
  },

  handleRemoveLastRating: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;

    const voting = votingManager.removeLastRating();
    
    await votingHandlers.refreshVotingManagementMessage(bot, chatId);

    await votingHandlers.addTempMessage(
      bot,
      chatId,
      i18n.messages.voting.lastRatingRemoved.replace('{average}', voting.average),
      2000
    );
  },

  handleResetVoting: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;

    votingManager.reset();
    
    await votingHandlers.refreshVotingManagementMessage(bot, chatId);

    await votingHandlers.addTempMessage(
      bot,
      chatId,
      i18n.messages.voting.votingReset,
      2000
    );
  },

  initializeVotingManagement: async (bot, chatId) => {
    if (!isAdmin(chatId)) return;
    
    await votingHandlers.createVotingManagementMessage(bot, chatId);
  },

  clearVotingState: (chatId) => {
    votingStates.delete(chatId);
    logger.debug(`Состояние голосования очищено для чата ${chatId}`);
  }
};

module.exports = votingHandlers;