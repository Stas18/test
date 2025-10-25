module.exports = {
  meeting: {
    film: '🎬 <b>{film}</b>',
    date: '📅 <b>Дата:</b> {date}',
    time: '⏰ <b>Время:</b> {time}',
    place: '📍 <b>Место:</b> {place}',
    director: '🎭 <b>Режиссёр:</b> {director}',
    genre: '🎞️ <b>Жанр:</b> {genre}',
    country: '🌍 <b>Страна:</b> {country}',
    year: '📀 <b>Год:</b> {year}',
    cast: '👥 <b>В ролях:</b> {cast}',
    rating: '⭐ <b>Текущий рейтинг:</b> {average}/10',
    noRating: '⭐ <b>Рейтинг:</b> пока нет оценок',
    votersCount: '👤 <b>Количество оценок:</b> {count}',
    hashtag: '#обсуждение{number}'
  },

  history: {
    title: '🎬 <b>История фильмов:</b>',
    empty: '📜 История фильмов пуста',
    item: '{position}. <b>{film}</b>',
    details: '   🎭 {director} | {year}',
    rating: '   ⭐ {average}/10 ({count} оценок)',
    discussion: '   📅 Обсуждение #{number}'
  },

  voting: {
    stats: {
      noRatings: '📊 Ещё никто не оценил текущий фильм',
      rating: '⭐ <b>Рейтинг фильма:</b> {average}/10',
      votersCount: '👥 <b>Количество оценок:</b> {count}',
      distribution: '<b>Распределение оценок:</b>',
      distributionItem: '{stars} {rating}/10: {count} ({percentage}%)',
      allRatings: '<b>Все оценки:</b>',
      ratingItem: '• {name}: {stars} ({rating}/10) [{time}]'
    },

    management: {
      title: '🗳️ <b>Управление голосованием</b>',
      film: '🎬 <b>Фильм:</b> {film}',
      distribution: '<b>Распределение оценок:</b>',
      distributionItem: '{stars} {rating}/10: {count}',
      prompt: 'Выберите оценку для добавления или управляйте голосованием:'
    }
  },

  buttons: {
    meetingInfo: '🎬 Информация о встрече',
    subscription: '📅 Моя подписка',
    filmHistory: '📜 История фильмов',
    filmRating: '⭐ Рейтинг фильма',
    adminPanel: '👑 Админ-панель',
    addFilm: '🎬 Добавить фильм',
    statistics: '📊 Статистика',
    broadcast: '📢 Сделать рассылку',
    votingManagement: '🗳️ Управление голосованием',
    saveToHistory: '💾 Сохранить в историю',
    mainMenu: '🔙 Главное меню',
    votingStats: '📊 Статистика голосования',
    deleteLastRating: '❌ Удалить последнюю оценку',
    resetVoting: '🔄 Сбросить голосование',
    backToAdmin: '🔙 Назад в админ-панель',
    subscribe: '✅ Подписаться',
    unsubscribe: '❌ Отписаться'
  },

  messages: {
    welcome: `🎬 Добро пожаловать в кино-клуб "Одиссея"!\n\nМы - сообщество любителей кино, где каждый найдет что-то по душе.\n\nИспользуйте меню ниже для навигации:`,
    
    subscription: {
      title: '📅 <b>Управление подпиской</b>',
      statusSubscribed: '✅ Подписан',
      statusUnsubscribed: '❌ Не подписан',
      description: 'Подписчики получают уведомления о новых встречах и фильмах.',
      subscribed: '✅ Вы подписались на уведомления',
      unsubscribed: '❌ Вы отписались от уведомлений'
    },

    admin: {
      panel: `👑 <b>Админ-панель</b>\n\n📊 <b>Статистика:</b>\n• Подписчиков: {subscribersCount}\n• Активных оценок: {votersCount}\n• Средний рейтинг: {average}/10`,
      accessDenied: '❌ Эта функция доступна только администраторам.'
    },

    film: {
      noActiveFilm: '❌ Сейчас нет активного фильма для оценки.',
      noFilmToSave: '❌ Нет активного фильма для сохранения в историю.',
      ratingInfo: `⭐ <b>Рейтинг фильма:</b> {film}\n\n📊 <b>Текущий рейтинг:</b> {average}/10\n👥 <b>Количество оценок:</b> {votersCount}\n\nРейтинг формируется на основе оценок участников киноклуба.`,
      savedToHistory: `✅ Фильм "{film}" сохранен в историю!\n📊 Средняя оценка: {average}/10\n👥 Количество оценок: {votersCount}\n\nГолосование сброшено, можно добавлять следующий фильм.`
    },

    broadcast: {
      prompt: '📢 <b>Рассылка сообщений</b>\n\nОтправьте сообщение для рассылки всем подписчикам:',
      newFilm: '🎬 <b>Новый фильм!</b>',
      adminMessage: '📢 <b>Важное сообщение от администратора:</b>'
    },

    addFilm: {
      prompt: `📝 <b>Добавление нового фильма</b>\n\nОтправьте данные в формате:\n\n<code>Дата|Время|Место|Название|Режиссер|Жанр|Страна|Год|Постер URL|Актерский состав</code>\n\nПример:\n<code>25.12.2024|20:00|Онлайн|Интерстеллар|Кристофер Нолан|Фантастика|США|2014|https://example.com/poster.jpg|Мэттью Макконахи, Энн Хэтэуэй</code>`
    },

    voting: {
      ratingAdded: '✅ Оценка {rating}⭐ добавлена!\n📊 Текущий рейтинг: {average}/10',
      lastRatingRemoved: '✅ Последняя оценка удалена!\n📊 Текущий рейтинг: {average}/10',
      votingReset: '✅ Голосование сброшено!',
      error: '❌ Произошла ошибка при добавлении оценки'
    },

    errors: {
      general: '❌ Произошла ошибка при получении информации',
      savingFilm: '❌ Произошла ошибка при сохранении фильма в историю'
    },

    navigation: {
      mainMenu: 'Возвращаемся в главное меню:'
    }
  }
};