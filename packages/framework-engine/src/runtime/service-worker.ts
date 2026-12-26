/** The Trusted Types policy the service worker is registered under. */
export const SERVICE_WORKER_POLICY = 'k8ordo-service-worker';

type TrustedTypes = {
  readonly createPolicy: (
    name: string,
    rules: { readonly createScriptURL: (url: string) => string },
  ) => { readonly createScriptURL: (url: string) => string };
};

/**
 * Registers the application's service worker once the page has loaded, so
 * that fetching it takes nothing from the page the visitor waits for. The
 * browser reports a registration that fails, as it does any rejection
 * nothing handles.
 */
export const registerServiceWorker = async (url: string): Promise<void> => {
  // http で配った手元のサイトを別の端末で開いたときのように、安全でない文脈には無い
  if (!('serviceWorker' in navigator)) return;
  if (document.readyState !== 'complete') {
    await new Promise((resolve) => {
      window.addEventListener('load', resolve, { once: true });
    });
  }
  // lib.dom.d.ts がまだ trustedTypes を持たない
  const { trustedTypes } = window as unknown as {
    readonly trustedTypes: TrustedTypes;
  };
  const policy = trustedTypes.createPolicy(SERVICE_WORKER_POLICY, {
    createScriptURL: (value) => value,
  });
  await navigator.serviceWorker.register(policy.createScriptURL(url), {
    type: 'module',
  });
};
