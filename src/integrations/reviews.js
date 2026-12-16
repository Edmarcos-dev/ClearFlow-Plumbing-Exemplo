import { integrationConfig } from './config.js';

const demoReviews = [
  {
    name: 'Example customer 01',
    comment:
      'Sample review text shown for layout preview. Replace this with real customer feedback.',
    rating: 5,
  },
  {
    name: 'Example customer 02',
    comment:
      'This placeholder demonstrates where a customer comment will appear after a real review source is connected.',
    rating: 4,
  },
  {
    name: 'Example customer 03',
    comment: 'Demonstration content only. This is not a review from a ClearFlow customer.',
    rating: 5,
  },
];
const maxReviewCount = 50;

function renderReviews(container, reviews, isDemo = false) {
  container.replaceChildren();

  reviews.forEach((review) => {
    const card = document.createElement('article');
    card.className = 'review-dialog-card';

    const stars = document.createElement('div');
    stars.className = 'review-dialog-stars';
    stars.setAttribute('aria-hidden', 'true');
    stars.textContent = `${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}`;

    const rating = document.createElement('p');
    rating.className = 'review-rating-text';
    rating.textContent = `${review.rating} out of 5 stars${isDemo ? ' · example only' : ''}`;

    const comment = document.createElement('p');
    comment.className = 'review-dialog-comment';
    // Treat remote review content as text so it cannot add executable HTML to the page.
    comment.textContent = review.comment;

    const author = document.createElement('p');
    author.className = 'review-dialog-author';
    author.textContent = review.name;

    card.append(stars, rating, comment, author);
    container.append(card);
  });
}

function validateReviews(value) {
  const reviews = Array.isArray(value) ? value : value?.reviews;
  if (!Array.isArray(reviews)) throw new Error('Review feed must return an array.');

  return reviews
    .filter(
      (review) =>
        typeof review?.name === 'string' &&
        review.name.trim() &&
        typeof review?.comment === 'string' &&
        review.comment.trim() &&
        Number.isInteger(review.rating) &&
        review.rating >= 1 &&
        review.rating <= 5,
    )
    .slice(0, maxReviewCount)
    .map((review) => ({
      name: review.name.trim().slice(0, 100),
      comment: review.comment.trim().slice(0, 1500),
      rating: review.rating,
    }));
}

export function initializeReviewsDialog() {
  const triggers = document.querySelectorAll('[data-open-reviews]');
  const dialog = document.querySelector('#reviews-dialog');
  const closeButton = dialog?.querySelector('[data-close-reviews]');
  const list = dialog?.querySelector('[data-review-list]');
  const notice = dialog?.querySelector('[data-review-demo-notice]');
  const status = dialog?.querySelector('[data-review-status]');
  if (!triggers.length || !dialog || !closeButton || !list || !notice || !status) return;

  let hasLoadedReviews = false;

  triggers.forEach((trigger) =>
    trigger.addEventListener('click', async () => {
      if (!dialog.open) {
        dialog.showModal();
        document.body.classList.add('reviews-open');
      }
      if (hasLoadedReviews) return;

      if (!integrationConfig.reviewFeedUrl) {
        notice.hidden = false;
        status.hidden = true;
        renderReviews(list, demoReviews, true);
        hasLoadedReviews = true;
        return;
      }

      notice.hidden = true;
      status.hidden = false;
      status.textContent = 'Loading reviews…';

      try {
        const feedUrl = new URL(integrationConfig.reviewFeedUrl);
        if (feedUrl.protocol !== 'https:') throw new Error('The review feed must use HTTPS.');

        const response = await fetch(feedUrl, {
          headers: { Accept: 'application/json' },
          credentials: 'omit',
          redirect: 'error',
          referrerPolicy: 'no-referrer',
          signal: AbortSignal.timeout(15000),
        });
        if (!response.ok) throw new Error(`Review feed returned ${response.status}.`);

        const reviews = validateReviews(await response.json());
        renderReviews(list, reviews);
        status.textContent = reviews.length ? '' : 'No reviews are available yet.';
        status.hidden = reviews.length > 0;
        hasLoadedReviews = true;
      } catch {
        status.textContent = 'Reviews could not be loaded right now. Please try again later.';
      }
    }),
  );

  dialog.addEventListener('close', () => document.body.classList.remove('reviews-open'));
  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
}
