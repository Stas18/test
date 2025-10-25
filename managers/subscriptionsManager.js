const fileManager = require('../utils/fileManager.js');
const config = require('../config.js');
const logger = require('../utils/logger.js');

const subscriptionsManager = {
  getAll: () => {
    logger.debug('Получение всех подписок');
    const subscriptionsArray = fileManager.load(config.FILE_PATHS.SUBSCRIPTIONS, []);
    // Убедимся, что это массив
    if (!Array.isArray(subscriptionsArray)) {
      logger.warn('Подписки не являются массивом, преобразуем');
      return new Set([]);
    }
    return new Set(subscriptionsArray);
  },
  
  save: (subscriptions) => {
    logger.debug('Сохранение подписок');
    return fileManager.save(config.FILE_PATHS.SUBSCRIPTIONS, Array.from(subscriptions));
  },
  
  add: (chatId) => {
    logger.info(`Добавление подписки для ${chatId}`);
    const subscriptions = subscriptionsManager.getAll();
    subscriptions.add(chatId);
    subscriptionsManager.save(subscriptions);
    logger.info(`Подписка добавлена. Всего подписчиков: ${subscriptions.size}`);
    return subscriptions;
  },
  
  remove: (chatId) => {
    logger.info(`Удаление подписки для ${chatId}`);
    const subscriptions = subscriptionsManager.getAll();
    subscriptions.delete(chatId);
    subscriptionsManager.save(subscriptions);
    logger.info(`Подписка удалена. Всего подписчиков: ${subscriptions.size}`);
    return subscriptions;
  },
  
  isSubscribed: (chatId) => {
    const isSubscribed = subscriptionsManager.getAll().has(chatId);
    logger.debug(`Проверка подписки ${chatId}: ${isSubscribed}`);
    return isSubscribed;
  }
};

module.exports = subscriptionsManager;