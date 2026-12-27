// Number formatting used across the views.
export const money = (n) => (n == null ? '' : '$' + (n < 1 || n % 1 ? n.toFixed(2) : n.toFixed(0)));

// Cost of a single request: keep enough decimals to stay readable.
export const small = (n) => '$' + n.toFixed(n < 0.001 ? 5 : n < 0.01 ? 4 : n < 1 ? 3 : 2);

export const big = (n) => (n >= 100 ? '$' + Math.round(n).toLocaleString('en-US') : '$' + n.toFixed(2));

export const int = (n) => Math.round(n).toLocaleString('en-US');

export const ratio = (r) => r.toFixed(r < 10 ? 1 : 0) + '×';

export const WEIGHTS = { open: 'Open', closed: 'Closed', unconfirmed: 'Not confirmed' };

export const WEIGHTS_HINT = {
  open: 'Open weights: the model can be downloaded and run on your own hardware, so no data leaves it.',
  closed: 'Closed weights: reachable only through the vendor or a cloud platform.',
  unconfirmed: 'The vendor has not confirmed whether the weights are released.',
};
