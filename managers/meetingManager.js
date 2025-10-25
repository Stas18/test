const fileManager = require('../utils/fileManager.js');
const config = require('../config.js');
const logger = require('../utils/logger.js');

const meetingManager = {
  getCurrent: () => {
    logger.debug('Получение текущей встречи');
    const meeting = fileManager.load(config.FILE_PATHS.MEETING, config.DEFAULT_MEETING);
    
    // Гарантируем, что discussionNumber всегда число
    if (meeting.discussionNumber === null || meeting.discussionNumber === undefined) {
      meeting.discussionNumber = config.DEFAULT_MEETING.discussionNumber;
    }
    
    return meeting;
  },
  
  save: (data) => {
    logger.debug('Сохранение данных встречи');
    return fileManager.save(config.FILE_PATHS.MEETING, data);
  },
  
  update: (updates) => {
    logger.info('Обновление данных встречи', updates);
    const current = meetingManager.getCurrent();
    const updated = { ...current, ...updates };
    meetingManager.save(updated);
    logger.info('Данные встречи успешно обновлены');
    return updated;
  }
};

module.exports = meetingManager;