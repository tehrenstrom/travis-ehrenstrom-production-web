import PageTemplate, { generateMetadata } from './[slug]/page'

// The home page lists upcoming shows, so re-render it on the same timer as /shows.
export const revalidate = 600

export default PageTemplate

export { generateMetadata }
