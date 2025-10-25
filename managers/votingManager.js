const fileManager = require('../utils/fileManager.js');
const config = require('../config.js');
const logger = require('../utils/logger.js');

const votingManager = {
  getCurrent: () => {
    logger.debug('Получение текущего голосования');
    return fileManager.load(config.FILE_PATHS.VOTING, { ratings: {}, average: 0, votersCount: 0 });
  },

  save: (data) => {
    logger.debug('Сохранение данных голосования');
    return fileManager.save(config.FILE_PATHS.VOTING, data);
  },

  addRating: (voterName, rating) => {
    logger.info(`Добавление оценки ${rating}`);
    const voting = votingManager.getCurrent();

    // Создаем уникальный ID на основе времени
    const voterId = `voter_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    voting.ratings[voterId] = {
      name: 'Участник', // Всегда используем "Участник"
      rating: parseInt(rating),
      timestamp: new Date().toISOString()
    };

    // Пересчет средней оценки и количества голосующих
    const ratings = Object.values(voting.ratings).map(r => r.rating);
    voting.votersCount = ratings.length;
    voting.average = voting.votersCount > 0
      ? (ratings.reduce((a, b) => a + b, 0) / voting.votersCount).toFixed(1)
      : 0;

    votingManager.save(voting);
    logger.info(`Оценка добавлена. Участников: ${voting.votersCount}, средний рейтинг: ${voting.average}`);
    return voting;
  },

  removeLastRating: () => {
    logger.info('Удаление последней оценки');
    const voting = votingManager.getCurrent();
    const ratings = Object.entries(voting.ratings);

    if (ratings.length === 0) {
      logger.warn('Нет оценок для удаления');
      return voting;
    }

    // Находим последнюю добавленную оценку
    const lastRating = ratings.reduce((latest, current) => {
      return latest[1].timestamp > current[1].timestamp ? latest : current;
    });

    delete voting.ratings[lastRating[0]];

    // Пересчет после удаления
    const remainingRatings = Object.values(voting.ratings).map(r => r.rating);
    voting.votersCount = remainingRatings.length;
    voting.average = voting.votersCount > 0
      ? (remainingRatings.reduce((a, b) => a + b, 0) / voting.votersCount).toFixed(1)
      : 0;

    votingManager.save(voting);
    logger.info(`Последняя оценка удалена. Участников: ${voting.votersCount}, средний рейтинг: ${voting.average}`);
    return voting;
  },

  reset: () => {
    logger.info('Сброс голосования');
    votingManager.save({ ratings: {}, average: 0, votersCount: 0 });
    logger.info('Голосование сброшено');
  },

  getStats: () => {
    const voting = votingManager.getCurrent();
    const ratings = Object.values(voting.ratings);

    // Распределение оценок - инициализируем все значения от 1 до 10
    const distribution = {};
    for (let i = 1; i <= 10; i++) {
      distribution[i] = 0;
    }

    // Заполняем распределение
    ratings.forEach(rating => {
      if (rating.rating >= 1 && rating.rating <= 10) {
        distribution[rating.rating]++;
      }
    });

    // Сортируем оценки по времени (новые сверху)
    const sortedRatings = ratings.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));

    return {
      average: voting.average,
      votersCount: voting.votersCount,
      distribution,
      ratings: sortedRatings
    };
  }
};

module.exports = votingManager;