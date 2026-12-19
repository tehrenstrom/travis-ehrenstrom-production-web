import { STORE_URL } from './src/utilities/storeUrl.ts'

const redirects = async () => {
  const internetExplorerRedirect = {
    destination: '/ie-incompatible.html',
    has: [
      {
        type: 'header',
        key: 'user-agent',
        value: '(.*Trident.*)', // all ie browsers
      },
    ],
    permanent: false,
    source: '/:path((?!ie-incompatible.html$).*)', // all pages except the incompatibility page
  }

  const redirects = [internetExplorerRedirect]

  // /store goes to the online store; off when NEXT_PUBLIC_STORE_URL is set to ''.
  // Temporary (307), so turning it off later is not undone by browser caches.
  if (STORE_URL) {
    redirects.push({ source: '/store', destination: STORE_URL, permanent: false })
  }

  return redirects
}

export default redirects
