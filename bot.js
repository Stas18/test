require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');

// Конфигурация
const config = require('./config.js');

// Менеджеры
const meetingManager = require('./managers/meetingManager.js');
const votingManager = require('./managers/votingManager.js');
const subscriptionsManager = require('./managers/subscriptionsManager.js');
const filmsManager = require('./managers/filmsManager.js');

// Компоненты
const menuCreator = require('./components/menuCreator.js');
const logger = require('./utils/logger.js');
const initData = require('./utils/initData.js');

// Обработчики
const commandHandlers = require('./handlers/commandHandlers.js');
const messageHandlers = require('./handlers/messageHandlers.js');
const callbackHandlers = require('./handlers/callbackHandlers.js');
const votingHandlers = require('./handlers/votingHandlers.js');
const broadcastHandlers = require('./handlers/broadcastHandlers.js');

// Инициализация данных
initData.initializeAll();

// Инициализация бота
const bot = new TelegramBot(config.BOT_TOKEN, { polling: true });

logger.info('🎬 Бот кино-клуба "Одиссея" запущен!');

// Вспомогательные функции
const isAdmin = (chatId) => config.ADMIN_IDS.includes(chatId.toString());

// Обработчики команд
bot.onText(/\/start/, async (msg) => {
  await commandHandlers.handleStart(bot, msg);
});

// Обработка текстовых сообщений
bot.on('message', async (msg) => {
  if (!msg.text || msg.text.startsWith('/')) return;

  const chatId = msg.chat.id;
  const text = msg.text;
  const admin = isAdmin(chatId);

  logger.info(`Сообщение от ${chatId}: "${text}" (админ: ${admin})`);

  // Проверяем, находится ли пользователь в режиме управления голосованием
  const isInVotingMode = admin && (
    text === '1⭐' || text === '2⭐' || text === '3⭐' || text === '4⭐' || text === '5⭐' ||
    text === '6⭐' || text === '7⭐' || text === '8⭐' || text === '9⭐' || text === '10⭐' ||
    text === '📊 Статистика голосования' || text === '❌ Удалить последнюю оценку' ||
    text === '🔄 Сбросить голосование' || text === '🔙 Назад в админ-панель'
  );

  const handlers = {
    '🎬 Информация о встрече': () => messageHandlers.handleMeetingInfo(bot, chatId),
    '📅 Моя подписка': () => messageHandlers.handleSubscription(bot, chatId),
    '📜 История фильмов': () => messageHandlers.handleFilmHistory(bot, chatId),
    '⭐ Рейтинг фильма': () => messageHandlers.handleFilmRating(bot, chatId),
    '👑 Админ-панель': () => messageHandlers.handleAdminPanel(bot, chatId),
    '🎬 Добавить фильм': () => messageHandlers.handleAddFilm(bot, chatId),
    '📊 Статистика': () => messageHandlers.handleStatistics(bot, chatId),
    '📢 Сделать рассылку': () => messageHandlers.handleBroadcast(bot, chatId),
    '🗳️ Управление голосованием': () => messageHandlers.handleVotingManagement(bot, chatId),
    '📊 Статистика голосования': () => messageHandlers.handleVotingStatistics(bot, chatId),
    '❌ Удалить последнюю оценку': () => messageHandlers.handleRemoveLastRating(bot, chatId),
    '🔄 Сбросить голосование': () => messageHandlers.handleResetVoting(bot, chatId),
    '💾 Сохранить в историю': () => messageHandlers.handleSaveToHistory(bot, chatId),
    '🔙 Главное меню': () => messageHandlers.handleMainMenu(bot, chatId, admin),
    '🔙 Назад в админ-панель': () => messageHandlers.handleBackToAdmin(bot, chatId),

  // Обработка оценок
  '1⭐': () => isAdmin(chatId) ? require('./handlers/votingHandlers.js').handleRatingInput(bot, 1, msg) : Promise.resolve(),
  '2⭐': () => isAdmin(chatId) ? require('./handlers/votingHandlers.js').handleRatingInput(bot, 2, msg) : Promise.resolve(),
  '3⭐': () => isAdmin(chatId) ? require('./handlers/votingHandlers.js').handleRatingInput(bot, 3, msg) : Promise.resolve(),
  '4⭐': () => isAdmin(chatId) ? require('./handlers/votingHandlers.js').handleRatingInput(bot, 4, msg) : Promise.resolve(),
  '5⭐': () => isAdmin(chatId) ? require('./handlers/votingHandlers.js').handleRatingInput(bot, 5, msg) : Promise.resolve(),
  '6⭐': () => isAdmin(chatId) ? require('./handlers/votingHandlers.js').handleRatingInput(bot, 6, msg) : Promise.resolve(),
  '7⭐': () => isAdmin(chatId) ? require('./handlers/votingHandlers.js').handleRatingInput(bot, 7, msg) : Promise.resolve(),
  '8⭐': () => isAdmin(chatId) ? require('./handlers/votingHandlers.js').handleRatingInput(bot, 8, msg) : Promise.resolve(),
  '9⭐': () => isAdmin(chatId) ? require('./handlers/votingHandlers.js').handleRatingInput(bot, 9, msg) : Promise.resolve(),
  '10⭐': () => isAdmin(chatId) ? require('./handlers/votingHandlers.js').handleRatingInput(bot, 10, msg) : Promise.resolve()
};

  if (handlers[text]) {
    await handlers[text]();
} else if (admin && text.includes('|')) {
    // Обработка добавления фильма
    const parts = text.split('|').map(part => part.trim());
    if (parts.length >= 10) {
      try {
        const currentMeeting = meetingManager.getCurrent();
        const nextDiscussionNumber = currentMeeting.discussionNumber &&
          currentMeeting.discussionNumber !== config.DEFAULT_MEETING.discussionNumber ?
          currentMeeting.discussionNumber + 1 : 1;

        // Убрали неиспользуемую переменную meeting
        meetingManager.update({
          date: parts[0],
          time: parts[1],
          place: parts[2],
          film: parts[3],
          director: parts[4],
          genre: parts[5],
          country: parts[6],
          year: parts[7],
          poster: parts[8],
          cast: parts[9],
          discussionNumber: nextDiscussionNumber
        });

        votingManager.reset();
        await bot.sendMessage(chatId, '✅ Фильм успешно добавлен!');

        // Рассылка подписчикам
        const successCount = await broadcastHandlers.sendBroadcast(bot, chatId, null, 'notification');
        await bot.sendMessage(chatId, `✅ Уведомления отправлены! Успешно: ${successCount}`);

      } catch (error) {
        logger.error(`Ошибка добавления фильма:`, error);
        await bot.sendMessage(chatId, '❌ Произошла ошибка при добавлении фильма');
      }
    } else {
      await bot.sendMessage(chatId, '❌ Неверный формат данных. Проверьте количество полей.');
    }
  } else if (admin && msg.reply_to_message?.text?.includes('Рассылка сообщений')) {
    // Рассылка сообщений
    const successCount = await broadcastHandlers.sendBroadcast(bot, chatId, text, 'message');
    await bot.sendMessage(chatId, `✅ Рассылка завершена! Успешно отправлено: ${successCount}`);
  } else if (!isInVotingMode) {
    await bot.sendMessage(chatId, 'Используйте меню для навигации 😊',
      menuCreator.createMainMenu(admin)
    );
  }
});

// Обработка callback запросов
bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const data = query.data;

  logger.info(`Callback от пользователя ${chatId}: ${data}`);

  if (data === 'toggle_subscription') {
    await callbackHandlers.handleToggleSubscription(bot, query);
  }
});

// Еженедельная рассылка по расписанию
const schedule = require('node-schedule');
schedule.scheduleJob('0 14 * * 5', async () => {
  logger.info('🔄 Запуск еженедельной рассылки');
  await broadcastHandlers.sendBroadcast(bot, null, null, 'weekly');
});

// Обработка ошибок
bot.on('error', (error) => logger.error('Ошибка Telegram Bot API:', error));
bot.on('polling_error', (error) => logger.error('Ошибка polling:', error));
process.on('uncaughtException', (error) => logger.error('Необработанное исключение:', error));
process.on('unhandledRejection', (reason) => logger.error('Необработанный промис:', reason));