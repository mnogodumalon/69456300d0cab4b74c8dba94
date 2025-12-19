// AUTOMATICALLY GENERATED SERVICE
import { APP_IDS } from '@/types/app';
import type { StaubsaugerProdukte, Vorbestellungen, SchnelleVorbestellung } from '@/types/app';

// Base Configuration
const API_BASE_URL = 'https://my.living-apps.de/rest';

// --- HELPER FUNCTIONS ---
export function extractRecordId(url: string | null | undefined): string | null {
  if (!url) return null;
  // Extrahiere die letzten 24 Hex-Zeichen mit Regex
  const match = url.match(/([a-f0-9]{24})$/i);
  return match ? match[1] : null;
}

export function createRecordUrl(appId: string, recordId: string): string {
  return `https://my.living-apps.de/rest/apps/${appId}/records/${recordId}`;
}

async function callApi(method: string, endpoint: string, data?: any) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    credentials: 'include',  // Nutze Session Cookies für Auth
    body: data ? JSON.stringify(data) : undefined
  });
  if (!response.ok) throw new Error(await response.text());
  // DELETE returns often empty body or simple status
  if (method === 'DELETE') return true;
  return response.json();
}

export class LivingAppsService {
  // --- STAUBSAUGER_PRODUKTE ---
  static async getStaubsaugerProdukte(): Promise<StaubsaugerProdukte[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.STAUBSAUGER_PRODUKTE}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getStaubsaugerProdukteEntry(id: string): Promise<StaubsaugerProdukte | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.STAUBSAUGER_PRODUKTE}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createStaubsaugerProdukteEntry(fields: StaubsaugerProdukte['fields']) {
    return callApi('POST', `/apps/${APP_IDS.STAUBSAUGER_PRODUKTE}/records`, { fields });
  }
  static async updateStaubsaugerProdukteEntry(id: string, fields: Partial<StaubsaugerProdukte['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.STAUBSAUGER_PRODUKTE}/records/${id}`, { fields });
  }
  static async deleteStaubsaugerProdukteEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.STAUBSAUGER_PRODUKTE}/records/${id}`);
  }

  // --- VORBESTELLUNGEN ---
  static async getVorbestellungen(): Promise<Vorbestellungen[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.VORBESTELLUNGEN}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getVorbestellungenEntry(id: string): Promise<Vorbestellungen | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.VORBESTELLUNGEN}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createVorbestellungenEntry(fields: Vorbestellungen['fields']) {
    return callApi('POST', `/apps/${APP_IDS.VORBESTELLUNGEN}/records`, { fields });
  }
  static async updateVorbestellungenEntry(id: string, fields: Partial<Vorbestellungen['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.VORBESTELLUNGEN}/records/${id}`, { fields });
  }
  static async deleteVorbestellungenEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.VORBESTELLUNGEN}/records/${id}`);
  }

  // --- SCHNELLE_VORBESTELLUNG ---
  static async getSchnelleVorbestellung(): Promise<SchnelleVorbestellung[]> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHNELLE_VORBESTELLUNG}/records`);
    return Object.entries(data).map(([id, rec]: [string, any]) => ({
      record_id: id, ...rec
    }));
  }
  static async getSchnelleVorbestellungEntry(id: string): Promise<SchnelleVorbestellung | undefined> {
    const data = await callApi('GET', `/apps/${APP_IDS.SCHNELLE_VORBESTELLUNG}/records/${id}`);
    return { record_id: data.id, ...data };
  }
  static async createSchnelleVorbestellungEntry(fields: SchnelleVorbestellung['fields']) {
    return callApi('POST', `/apps/${APP_IDS.SCHNELLE_VORBESTELLUNG}/records`, { fields });
  }
  static async updateSchnelleVorbestellungEntry(id: string, fields: Partial<SchnelleVorbestellung['fields']>) {
    return callApi('PATCH', `/apps/${APP_IDS.SCHNELLE_VORBESTELLUNG}/records/${id}`, { fields });
  }
  static async deleteSchnelleVorbestellungEntry(id: string) {
    return callApi('DELETE', `/apps/${APP_IDS.SCHNELLE_VORBESTELLUNG}/records/${id}`);
  }

}