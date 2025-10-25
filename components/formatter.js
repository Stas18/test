const votingManager = require('../managers/votingManager.js');
const i18n = require('../locales');

const formatter = {
  formatMeetingInfo: (meeting, voting = null) => {
    let text = i18n.meeting.film.replace('{film}', meeting.film) + '\n\n';

    text += i18n.meeting.date.replace('{date}', meeting.date) + '\n';
    text += i18n.meeting.time.replace('{time}', meeting.time) + '\n';
    text += i18n.meeting.place.replace('{place}', meeting.place) + '\n\n';

    text += i18n.meeting.director.replace('{director}', meeting.director) + '\n';
    text += i18n.meeting.genre.replace('{genre}', meeting.genre) + '\n';
    text += i18n.meeting.country.replace('{country}', meeting.country) + '\n';
    text += i18n.meeting.year.replace('{year}', meeting.year) + '\n\n';

    text += i18n.meeting.cast.replace('{cast}', meeting.cast) + '\n\n';

    if (voting && voting.votersCount > 0) {
      text += i18n.meeting.rating.replace('{average}', voting.average) + '\n';
      text += i18n.meeting.votersCount.replace('{count}', voting.votersCount) + '\n';
    } else if (voting) {
      text += i18n.meeting.noRating + '\n';
    }

    if (meeting.discussionNumber && meeting.discussionNumber > 0) {
      text += '\n' + i18n.meeting.hashtag.replace('{number}', meeting.discussionNumber);
    }

    return text;
  },

  formatFilmHistory: (films) => {
    if (films.length === 0) {
      return i18n.history.empty;
    }

    let text = i18n.history.title + '\n\n';

    films.slice().reverse().forEach((film, index) => {
      const position = films.length - index;
      text += i18n.history.item.replace('{position}', position).replace('{film}', film.film) + '\n';
      text += i18n.history.details.replace('{director}', film.director).replace('{year}', film.year) + '\n';
      if (film.average) {
        text += i18n.history.rating.replace('{average}', film.average).replace('{count}', film.ratingsCount || 0) + '\n';
      }
      text += i18n.history.discussion.replace('{number}', film.discussionNumber) + '\n\n';
    });

    return text;
  },

  formatRatingStats: (voting) => {
    const stats = votingManager.getStats();
    if (stats.votersCount === 0) {
      return i18n.voting.stats.noRatings;
    }

    let text = i18n.voting.stats.rating.replace('{average}', stats.average) + '\n';
    text += i18n.voting.stats.votersCount.replace('{count}', stats.votersCount) + '\n\n';

    text += i18n.voting.stats.distribution + '\n';
    for (let i = 10; i >= 1; i--) {
      const count = stats.distribution[i] || 0;
      if (count > 0) {
        const percentage = ((count / stats.votersCount) * 100).toFixed(1);
        const stars = '⭐'.repeat(i);
        text += i18n.voting.stats.distributionItem
          .replace('{stars}', stars)
          .replace('{rating}', i)
          .replace('{count}', count)
          .replace('{percentage}', percentage) + '\n';
      }
    }

    text += `\n${i18n.voting.stats.allRatings}\n`;
    stats.ratings.forEach(rating => {
      const time = new Date(rating.timestamp).toLocaleTimeString('ru-RU');
      const stars = '⭐'.repeat(rating.rating);
      text += i18n.voting.stats.ratingItem
        .replace('{name}', rating.name)
        .replace('{stars}', stars)
        .replace('{rating}', rating.rating)
        .replace('{time}', time) + '\n';
    });

    return text;
  },

  formatVotingManagement: (meeting, voting) => {
    let text = i18n.voting.management.title + '\n\n';
    text += i18n.voting.management.film.replace('{film}', meeting.film) + '\n\n';

    if (voting.votersCount > 0) {
      text += i18n.meeting.rating.replace('{average}', voting.average) + '\n';
      text += i18n.meeting.votersCount.replace('{count}', voting.votersCount) + '\n\n';
      
      const stats = votingManager.getStats();
      text += i18n.voting.management.distribution + '\n';
      for (let i = 10; i >= 1; i--) {
        const count = stats.distribution[i] || 0;
        if (count > 0) {
          const stars = '⭐'.repeat(i);
          text += i18n.voting.management.distributionItem
            .replace('{stars}', stars)
            .replace('{rating}', i)
            .replace('{count}', count) + '\n';
        }
      }
      text += `\n`;
    } else {
      text += i18n.meeting.noRating + '\n\n';
    }

    text += i18n.voting.management.prompt;

    return text;
  }
};

module.exports = formatter;