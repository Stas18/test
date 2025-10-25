const meetingManager = require('../managers/meetingManager');
const votingManager = require('../managers/votingManager');
const filmsManager = require('../managers/filmsManager');
const sheetsService = require('../services/sheetsService');
const logger = require('../utils/logger');
const i18n = require('../locales');

const saveToHistoryHandler = {
  /**
   * Обрабатывает сохранение текущего фильма в историю и Google Sheets
   */
  handleSaveToHistory: async (bot, chatId) => {
    try {
      const meeting = meetingManager.getCurrent();
      const voting = votingManager.getCurrent();

      // Проверяем, что есть активный фильм
      if (!meeting || !meeting.film || meeting.film === 'Фильм ещё не выбран') {
        await bot.sendMessage(chatId, i18n.messages.film.noFilmToSave);
        return;
      }

      // Сохраняем в локальную историю
      const filmData = {
        ...meeting,
        average: parseFloat(voting.average) || 0,
        ratingsCount: voting.votersCount || 0,
        timestamp: new Date().toISOString()
      };

      const savedFilm = filmsManager.add(filmData);
      logger.info(`Film "${meeting.film}" saved to local history`);

      // Сохраняем в Google Sheets
      const sheetsResult = await sheetsService.addFilmToSheet({
        meeting,
        voting
      });

      // Сбрасываем голосование и встречу
      votingManager.reset();
      meetingManager.update({
        date: "Дата не указана",
        time: "Время не указано", 
        place: "Место не указано",
        film: "Фильм ещё не выбран",
        director: "Режиссёр не указан",
        genre: "Жанр уточняется",
        country: "Страна не указана", 
        year: "Год не указан",
        poster: "https://media.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3bXk0dDYwamltMmg4aGNsZGo1NDkwN3FmdnI5a3RjaGZ1aG54bHl2MyZlcD12MV9naWZzX3JlbGF0ZWQmY3Q9Zw/YAlhwn67KT76E/giphy.gif",
        cast: "Актерский состав не указан",
        discussionNumber: 0
      });

      // Отправляем подтверждение
      await bot.sendMessage(
        chatId,
        `✅ Фильм успешно сохранен в историю!\n\n` +
        `🎬 <b>${meeting.film}</b>\n` +
        `⭐ Средняя оценка: <b>${voting.average}</b>\n` +
        `👥 Участников голосования: <b>${voting.votersCount}</b>\n` +
        `📊 Данные добавлены в Google Sheets\n` +
        `🔢 Номер обсуждения: <b>${meeting.discussionNumber}</b>`,
        { parse_mode: 'HTML' }
      );

      logger.info(`Film "${meeting.film}" successfully processed and saved to Google Sheets`);

    } catch (error) {
      logger.error('Error saving film to history and Google Sheets:', error);
      
      let errorMessage = i18n.messages.errors.savingFilm;
      if (error.message.includes('Google Sheets')) {
        errorMessage += '\n\n⚠️ Ошибка при сохранении в Google Sheets. Проверьте настройки доступа.';
      }

      await bot.sendMessage(chatId, errorMessage);
    }
  },

  /**
   * Проверяет подключение к Google Sheets
   */
  testSheetsConnection: async (bot, chatId) => {
    try {
      await sheetsService.ensureHeaders();
      await bot.sendMessage(chatId, '✅ Подключение к Google Sheets успешно!');
    } catch (error) {
      logger.error('Google Sheets connection test failed:', error);
      await bot.sendMessage(
        chatId, 
        '❌ Ошибка подключения к Google Sheets:\n' + error.message
      );
    }
  }
};

module.exports = saveToHistoryHandler;