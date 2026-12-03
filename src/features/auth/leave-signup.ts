type SignupRouter = {
  back: () => void;
  push: (href: string) => void;
};

type NavigationLike = {
  entries: () => { url: string }[];
  currentEntry: { index: number };
};

// Return to the page that opened this screen, but never to a blank or external tab.
// Browsers without the Navigation API fall back to the provided entry page.
export function backToPreviousPage(router: SignupRouter, fallbackHref: string) {
  let previousIsInApp = false;

  try {
    const navigation = (window as Window & { navigation?: NavigationLike }).navigation;
    const index = navigation?.currentEntry?.index ?? 0;
    const previous = index > 0 ? navigation?.entries()?.[index - 1] : undefined;
    previousIsInApp = previous ? new URL(previous.url).origin === window.location.origin : false;
  } catch {
    previousIsInApp = false;
  }

  if (previousIsInApp) router.back();
  else router.push(fallbackHref);
}
