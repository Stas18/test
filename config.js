require('dotenv').config();

module.exports = {
  BOT_TOKEN: process.env.BOT_TOKEN,
  ADMIN_IDS: process.env.ADMIN_IDS ? process.env.ADMIN_IDS.split(',') : [],

  FILE_PATHS: {
    SUBSCRIPTIONS: './data/subscriptions.json',
    VOTING: './data/voting.json',
    MEETING: './data/meeting.json',
    FILMS: './data/films.json'
  },

  DEFAULT_MEETING: {
    date: "Дата не указана",
    time: "Время не указано",
    place: "Место не указано",
    film: "Фильм ещё не выбран",
    director: "Режиссёр не указан",
    genre: "Жанр уточняется",
    country: "Страна не указана",
    year: "Год не указан",
    poster: "https://media.giphy.com/media/v1.Y2lkPWVjZjA1ZTQ3bXk0dDYwamltMmg4aGNsZGo1NDkwN3FmdnI5a3RjaGZ1aG54bHl2MyZlcD12MV9naWZzX3JlbGF0ZWQmY3Q9Zw/YAlhwn67KT76E/giphy.gif",
    discussionNumber: 0,
    cast: "Актерский состав не указан"
  }
};