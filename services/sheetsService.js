const { google } = require('googleapis');
const path = require('path');
const logger = require('../utils/logger');

class SheetsService {
  constructor() {
    this.auth = null;
    this.sheets = null;
    this.SPREADSHEET_ID = '1a6EWO5ECaI1OveO4Gy7y9zH5LjFtlm8Alg9iSRP2heE';
    this.SHEET_NAME = 'Films';
    this.CREDENTIALS_PATH = path.join(__dirname, '../credentials.json');
    
    this.initializeAuth();
  }

  initializeAuth() {
    try {
      this.auth = new google.auth.GoogleAuth({
        keyFile: this.CREDENTIALS_PATH,
        scopes: ['https://www.googleapis.com/auth/spreadsheets'],
      });
      this.sheets = google.sheets({ version: 'v4', auth: this.auth });
      logger.info('Google Sheets auth initialized');
    } catch (error) {
      logger.error('Error initializing Google Sheets auth:', error);
    }
  }

  /**
   * Добавляет фильм в Google Sheets
   */
  async addFilmToSheet(filmData) {
    try {
      if (!this.sheets) {
        throw new Error('Google Sheets not initialized');
      }

      // Подготавливаем данные для таблицы
      const values = this.prepareFilmData(filmData);

      // Проверяем и создаем заголовки если нужно
      await this.ensureHeaders();

      // Добавляем данные
      const response = await this.sheets.spreadsheets.values.append({
        spreadsheetId: this.SPREADSHEET_ID,
        range: `${this.SHEET_NAME}!A:K`,
        valueInputOption: 'RAW',
        resource: {
          values: [values],
        },
      });

      logger.info(`Film "${filmData.film}" successfully added to Google Sheets`);
      return {
        success: true,
        updatedRange: response.data.updates.updatedRange,
        updatedRows: response.data.updates.updatedRows
      };
    } catch (error) {
      logger.error('Error adding film to Google Sheets:', error);
      throw error;
    }
  }

  /**
   * Подготавливает данные фильма для таблицы
   */
  prepareFilmData(filmData) {
    const meeting = filmData.meeting || {};
    const voting = filmData.voting || {};

    return [
      meeting.film || 'Не указано',           // Фильм
      meeting.director || 'Не указано',       // Режиссер
      meeting.genre || 'Не указано',          // Жанр
      meeting.country || 'Не указано',        // Страна
      meeting.year || 'Не указано',           // Год
      voting.average || '0',                  // Оценка
      meeting.discussionNumber || '0',        // Номер обсуждения
      meeting.date || new Date().toLocaleDateString('ru-RU'), // Дата
      meeting.poster || '',                   // Постер URL
      meeting.cast || '',                     // В ролях
      voting.votersCount || '0'               // Участников
    ];
  }

  /**
   * Проверяет и создает заголовки если их нет
   */
  async ensureHeaders() {
    try {
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.SPREADSHEET_ID,
        range: `${this.SHEET_NAME}!A1:K1`,
      });

      // Если нет данных или первая строка пустая, добавляем заголовки
      if (!response.data.values || response.data.values.length === 0) {
        await this.sheets.spreadsheets.values.update({
          spreadsheetId: this.SPREADSHEET_ID,
          range: `${this.SHEET_NAME}!A1:K1`,
          valueInputOption: 'RAW',
          resource: {
            values: [[
              'Фильм',
              'Режиссер', 
              'Жанр',
              'Страна',
              'Год',
              'Оценка',
              'Номер обсуждения',
              'Дата',
              'Постер URL',
              'В ролях',
              'Участников'
            ]],
          },
        });
        logger.info('Headers added to Google Sheets');
      }
    } catch (error) {
      // Если лист не существует, создаем его с заголовками
      if (error.code === 400) {
        await this.sheets.spreadsheets.values.update({
          spreadsheetId: this.SPREADSHEET_ID,
          range: `${this.SHEET_NAME}!A1:K1`,
          valueInputOption: 'RAW',
          resource: {
            values: [[
              'Фильм',
              'Режиссер',
              'Жанр',
              'Страна',
              'Год',
              'Оценка',
              'Номер обсуждения',
              'Дата',
              'Постер URL',
              'В ролях',
              'Участников'
            ]],
          },
        });
        logger.info('Sheet created with headers');
      } else {
        throw error;
      }
    }
  }

  /**
   * Получает все фильмы из таблицы
   */
  async getAllFilms() {
    try {
      const response = await this.sheets.spreadsheets.values.get({
        spreadsheetId: this.SPREADSHEET_ID,
        range: `${this.SHEET_NAME}!A2:K`, // Пропускаем заголовки
      });

      return response.data.values || [];
    } catch (error) {
      logger.error('Error getting films from Google Sheets:', error);
      return [];
    }
  }
}

module.exports = new SheetsService();