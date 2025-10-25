const fs = require('fs');
const path = require('path');

class Logger {
  constructor() {
    this.logDir = path.join(__dirname, '../logs');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }

    // Создаем подпапки для каждого уровня логирования
    const levels = ['INFO', 'DEBUG', 'WARN', 'ERROR', 'OTHER'];
    levels.forEach(level => {
      const levelDir = path.join(this.logDir, level);
      if (!fs.existsSync(levelDir)) {
        fs.mkdirSync(levelDir, { recursive: true });
      }
    });
  }

  getLogFilePath(level) {
    const date = new Date().toISOString().split('T')[0];
    const levelDir = path.join(this.logDir, level.toUpperCase());

    // Для неизвестных уровней используем папку OTHER
    const validLevels = ['INFO', 'DEBUG', 'WARN', 'ERROR'];
    const finalLevelDir = validLevels.includes(level.toUpperCase())
      ? levelDir
      : path.join(this.logDir, 'OTHER');

    return path.join(finalLevelDir, `bot-${date}.log`);
  }

  getCombinedLogFilePath() {
    const date = new Date().toISOString().split('T')[0];
    return path.join(this.logDir, `combined-bot-${date}.log`);
  }

  formatMessage(level, message, meta = null) {
    const timestamp = new Date().toISOString();
    let logMessage = `[${timestamp}] [${level.toUpperCase()}] ${message}`;

    if (meta) {
      if (meta instanceof Error) {
        logMessage += `\n${meta.stack || meta.message}`;
      } else if (typeof meta === 'object') {
        logMessage += `\n${JSON.stringify(meta, null, 2)}`;
      } else {
        logMessage += ` | ${meta}`;
      }
    }

    return logMessage + '\n';
  }

  writeToFile(level, message) {
    try {
      // Запись в файл соответствующего уровня
      fs.appendFileSync(this.getLogFilePath(level), message, 'utf8');

      // Дополнительная запись в объединенный файл
      fs.appendFileSync(this.getCombinedLogFilePath(), message, 'utf8');
    } catch (error) {
      console.error('Ошибка записи в лог-файл:', error);
    }
  }

  log(level, message, meta = null) {
    const formattedMessage = this.formatMessage(level, message, meta);

    // Вывод в консоль
    if (level === 'error') {
      console.error(formattedMessage);
    } else if (level === 'warn') {
      console.warn(formattedMessage);
    } else {
      console.log(formattedMessage);
    }

    // Запись в файлы
    this.writeToFile(level, formattedMessage);
  }

  info(message, meta = null) {
    this.log('info', message, meta);
  }

  error(message, meta = null) {
    this.log('error', message, meta);
  }

  warn(message, meta = null) {
    this.log('warn', message, meta);
  }

  debug(message, meta = null) {
    this.log('debug', message, meta);
  }
}

module.exports = new Logger();