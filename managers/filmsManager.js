const fileManager = require('../utils/fileManager.js');
const config = require('../config.js');
const logger = require('../utils/logger.js');

const filmsManager = {
  getAll: () => {
    logger.debug('Получение всех фильмов');
    return fileManager.load(config.FILE_PATHS.FILMS, []);
  },
  
  save: (films) => {
    logger.debug('Сохранение фильмов');
    return fileManager.save(config.FILE_PATHS.FILMS, films);
  },
  
  add: (film) => {
    logger.info(`Добавление фильма в историю: ${film.film}`);
    const films = filmsManager.getAll();
    const newFilm = {
      ...film,
      id: films.length + 1,
      addedAt: new Date().toISOString()
    };
    films.push(newFilm);
    filmsManager.save(films);
    logger.info(`Фильм добавлен в историю. Всего фильмов: ${films.length}`);
    return newFilm;
  },
  
  getRecent: (count = 10) => {
    logger.debug(`Получение последних ${count} фильмов`);
    const films = filmsManager.getAll();
    const recent = films.slice(-count);
    logger.debug(`Получено ${recent.length} фильмов из ${films.length}`);
    return recent;
  },
  
  getByDiscussionNumber: (number) => {
    logger.debug(`Поиск фильма по номеру обсуждения: ${number}`);
    const films = filmsManager.getAll();
    const film = films.find(film => film.discussionNumber === number);
    logger.debug(`Результат поиска: ${film ? 'найден' : 'не найден'}`);
    return film;
  }
};

module.exports = filmsManager;