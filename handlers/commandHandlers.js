const menuCreator = require('../components/menuCreator.js');
const logger = require('../utils/logger.js');
const config = require('../config.js');
const i18n = require('../locales/index.js');

const isAdmin = (chatId) => config.ADMIN_IDS.includes(chatId.toString());

const commandHandlers = {
  handleStart: async (bot, msg) => {
    const chatId = msg.chat.id;
    const admin = isAdmin(chatId);

    logger.info(`Команда /start от пользователя ${chatId} (админ: ${admin})`);

    await bot.sendMessage(
      chatId,
      i18n.messages.welcome,
      menuCreator.createMainMenu(admin)
    );
  }
};

module.exports = commandHandlers;