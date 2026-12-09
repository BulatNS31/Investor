import { getIndustries, type Industry } from '../../companies/api/companies.api'

export async function listIndustries(): Promise<Industry[]> {
  const payload = await getIndustries()
  return Array.isArray(payload) ? payload : payload.results
}
