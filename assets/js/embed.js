// Embed mode (CLAUDE.md section 12, Dec 2026): the tracker shown in an iframe on the GNC website page
// https://www.nutritioncluster.net/gnc-assessment-tracker. That page is the public address of the tracker:
// shared links point to it, never to github.io. Outside an iframe nothing here changes the page.
//
// Messages sent to the GNC page (its script checks that they come from github.io):
//   { type: 'gnc-tracker:height', height }  height of this page in px, so the iframe never scrolls inside
//   { type: 'gnc-tracker:scroll', top }     scroll the GNC page to this point of the tracker (country profile)
//   { type: 'gnc-tracker:url', query }      "?view=planning&status=planned" / "?indicator=STUNT#country=MLI":
//                                            the GNC page puts it in its own address bar

export const PUBLIC_URL = 'https://www.nutritioncluster.net/gnc-assessment-tracker';

export const EMBEDDED = (() => {
  try { return window.self !== window.top; } catch { return true; }   // a cross-origin parent can throw
})();

const isPlanning = () => /planning\.html$/.test(window.location.pathname);

/** This view as the GNC page shows it: "?view=planning" on the Planning view, then the tracker's own state. */
function publicQuery() {
  const params = new URLSearchParams();
  if (isPlanning()) params.set('view', 'planning');
  for (const [key, value] of new URLSearchParams(window.location.search)) {
    if (key !== 'embed' && key !== 'view') params.append(key, value);
  }
  const query = params.toString();
  return `${query ? `?${query}` : ''}${window.location.hash}`;
}

/** The link to share ("Copy link"): the GNC page when embedded, this page otherwise. */
export function shareUrl() {
  return EMBEDDED ? PUBLIC_URL + publicQuery() : window.location.href;
}

// The messages carry no personal data (a height, a scroll position, the view), so they are posted to any parent.
function post(message) {
  if (EMBEDDED) window.parent.postMessage(message, '*');
}

/** Called after each change of the URL state (writeState in state.js). */
export function syncParentUrl() {
  post({ type: 'gnc-tracker:url', query: publicQuery() });
}

/** Scrolls to an element: inside the frame normally, the GNC page itself when embedded. */
export function scrollToElement(element) {
  if (!EMBEDDED) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  post({ type: 'gnc-tracker:scroll', top: element.getBoundingClientRect().top + window.scrollY });
}

// Sends the page height whenever it changes (data loaded, country profile opened or closed, window resized)
function watchHeight() {
  let last = 0;
  const send = () => {
    const height = Math.ceil(document.body.getBoundingClientRect().height);
    if (Math.abs(height - last) > 1) {
      last = height;
      post({ type: 'gnc-tracker:height', height });
    }
  };
  new ResizeObserver(send).observe(document.body);
  send();
}

if (EMBEDDED) {
  document.documentElement.classList.add('is-embed');   // also set by the inline script in <head>, before drawing
  watchHeight();
}
