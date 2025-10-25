const meetingManager = require('../managers/meetingManager.js');
const votingManager = require('../managers/votingManager.js');
const subscriptionsManager = require('../managers/subscriptionsManager.js');
const formatter = require('../components/formatter.js');
const logger = require('../utils/logger.js');
const config = require('../config.js');
const i18n = require('../locales/index.js');

const broadcastHandlers = {
  sendBroadcast: async (bot, chatId, text, type = 'notification') => {
    const subscriptions = subscriptionsManager.getAll();
    let successCount = 0;

    logger.info(`Начало рассылки ${type} для ${subscriptions.size} подписчиков`);

    for (const subChatId of subscriptions) {
      try {
        if (type === 'notification') {
          const meeting = meetingManager.getCurrent();
          if (meeting.poster && meeting.poster !== config.DEFAULT_MEETING.poster) {
            await bot.sendPhoto(subChatId, meeting.poster, {
              caption: `${i18n.messages.broadcast.newFilm}\n\n${formatter.formatMeetingInfo(meeting, votingManager.getCurrent())}`,
              parse_mode: 'HTML'
            });
          } else {
            await bot.sendMessage(
              subChatId,
              `${i18n.messages.broadcast.newFilm}\n\n${formatter.formatMeetingInfo(meeting, votingManager.getCurrent())}`,
              { parse_mode: 'HTML' }
            );
          }
        } else {
          await bot.sendMessage(
            subChatId, 
            `${i18n.messages.broadcast.adminMessage}\n\n${text}`,
            { parse_mode: 'HTML' }
          );
        }
        successCount++;
      } catch (error) {
        logger.error(`Ошибка рассылки подписчику ${subChatId}:`, error.message);
        if (error.response?.statusCode === 403) {
          subscriptionsManager.remove(subChatId);
          logger.warn(`Подписчик ${subChatId} удален из-за неактивности`);
        }
      }
    }

    logger.info(`Рассылка ${type} завершена. Успешно: ${successCount}/${subscriptions.size}`);
    return successCount;
  }
};

module.exports = broadcastHandlers;