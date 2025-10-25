const subscriptionsManager = require('../managers/subscriptionsManager.js');
const menuCreator = require('../components/menuCreator.js');
const logger = require('../utils/logger.js');
const i18n = require('../locales/index.js');

const callbackHandlers = {
  handleToggleSubscription: async (bot, query) => {
    const chatId = query.message.chat.id;
    const isSubscribed = subscriptionsManager.isSubscribed(chatId);

    if (isSubscribed) {
      subscriptionsManager.remove(chatId);
      await bot.answerCallbackQuery(query.id, { 
        text: i18n.messages.subscription.unsubscribed 
      });
    } else {
      subscriptionsManager.add(chatId);
      await bot.answerCallbackQuery(query.id, { 
        text: i18n.messages.subscription.subscribed 
      });
    }

    const newStatus = !isSubscribed;
    await bot.editMessageText(
      `${i18n.messages.subscription.title}\n\n` +
      `Статус: ${newStatus ? i18n.messages.subscription.statusSubscribed : i18n.messages.subscription.statusUnsubscribed}\n\n` +
      i18n.messages.subscription.description,
      {
        chat_id: chatId,
        message_id: query.message.message_id,
        parse_mode: 'HTML',
        ...menuCreator.createSubscriptionKeyboard(newStatus)
      }
    );
  }
};

module.exports = callbackHandlers;