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

  // tebmusic.com/store goes to the Fourthwall shop. Mirrors src/utilities/storeUrl.ts:
  // NEXT_PUBLIC_STORE_URL overrides the address; an empty value turns the redirect off.
  const storeAddress = (process.env.NEXT_PUBLIC_STORE_URL ?? 'https://tehrenstrom-shop.fourthwall.com').trim()
  const storeRedirects = /^https:\/\/[^\s]+$/.test(storeAddress)
    ? [{ source: '/store', destination: storeAddress, permanent: false }]
    : []

  const redirects = [internetExplorerRedirect, ...storeRedirects]

  return redirects
}

export default redirects
