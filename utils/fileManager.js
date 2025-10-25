const fs = require('fs');
const path = require('path');
const logger = require('../utils/logger.js');

const fileManager = {
  load: (filePath, defaultValue = {}) => {
    try {
      if (!fs.existsSync(filePath)) {
        const dir = path.dirname(filePath);
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
          logger.debug(`Создана директория: ${dir}`);
        }
        fileManager.save(filePath, defaultValue);
        logger.debug(`Создан файл с значениями по умолчанию: ${filePath}`);
        return defaultValue;
      }
      
      const data = fs.readFileSync(filePath, 'utf8').trim();
      
      // Проверяем, не пустой ли файл
      if (!data) {
        logger.warn(`Файл ${filePath} пустой, используются значения по умолчанию`);
        fileManager.save(filePath, defaultValue);
        return defaultValue;
      }
      
      // Пытаемся распарсить JSON
      try {
        const parsedData = JSON.parse(data);
        logger.debug(`Файл загружен: ${filePath}`);
        return parsedData;
      } catch (parseError) {
        logger.error(`Ошибка парсинга JSON в файле ${filePath}:`, parseError);
        logger.warn(`Файл ${filePath} поврежден, создается новый с значениями по умолчанию`);
        
        // Создаем backup поврежденного файла
        const backupPath = filePath + '.backup_' + Date.now();
        fs.copyFileSync(filePath, backupPath);
        logger.warn(`Создан backup поврежденного файла: ${backupPath}`);
        
        // Сохраняем корректные данные
        fileManager.save(filePath, defaultValue);
        return defaultValue;
      }
    } catch (error) {
      logger.error(`Ошибка загрузки файла ${filePath}:`, error);
      return defaultValue;
    }
  },

  save: (filePath, data) => {
    try {
      const dir = path.dirname(filePath);
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        logger.debug(`Создана директория: ${dir}`);
      }
      
      // Проверяем, что данные валидны для JSON
      const jsonData = JSON.stringify(data, null, 2);
      fs.writeFileSync(filePath, jsonData, 'utf8');
      logger.debug(`Файл сохранен: ${filePath}`);
      return true;
    } catch (error) {
      logger.error(`Ошибка сохранения файла ${filePath}:`, error);
      return false;
    }
  }
};

module.exports = fileManager;