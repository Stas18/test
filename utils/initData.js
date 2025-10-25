const fileManager = require('./fileManager.js');
const config = require('../config.js');
const logger = require('./logger.js');

const initData = {
  initializeAll: () => {
    logger.info('Инициализация данных...');
    
    // Инициализация meeting.json
    const meeting = fileManager.load(config.FILE_PATHS.MEETING, config.DEFAULT_MEETING);
    logger.info('Данные встречи инициализированы');
    
    // Инициализация voting.json
    const voting = fileManager.load(config.FILE_PATHS.VOTING, { ratings: {}, average: 0 });
    logger.info('Данные голосования инициализированы');
    
    // Инициализация subscriptions.json
    const subscriptions = fileManager.load(config.FILE_PATHS.SUBSCRIPTIONS, []);
    logger.info('Данные подписок инициализированы');
    
    // Инициализация films.json
    const films = fileManager.load(config.FILE_PATHS.FILMS, []);
    logger.info('Данные фильмов инициализированы');
    
    logger.info('Все данные успешно инициализированы');
  }
};

module.exports = initData;