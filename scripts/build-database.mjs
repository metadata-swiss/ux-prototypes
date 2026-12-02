// Builds server/data/catalogue.db from the curated mock data and the opendata.swiss snapshot.
// Run with: npm run db:build
import { buildDatabase } from '../server/utils/database.ts'

await buildDatabase({ verbose: true })
