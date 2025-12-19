// AUTOMATICALLY GENERATED TYPES - DO NOT EDIT

export interface StaubsaugerProdukte {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    produktname?: string;
    modellnummer?: string;
    beschreibung?: string;
    merkmale?: string;
    preis?: number;
    produktbild?: string;
    verfuegbarkeitsdatum?: string; // Format: YYYY-MM-DD oder ISO String
    leistung?: number;
    fassungsvermoegen?: number;
    gewicht?: number;
    kabelloenge?: number;
    lautstaerke?: number;
  };
}

export interface Vorbestellungen {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    produkt?: string; // applookup -> URL zu 'StaubsaugerProdukte' Record
    menge?: number;
    vorname?: string;
    nachname?: string;
    email?: string;
    telefon?: string;
    strasse?: string;
    hausnummer?: string;
    postleitzahl?: string;
    stadt?: string;
    bestelldatum?: string; // Format: YYYY-MM-DD oder ISO String
    anmerkungen?: string;
  };
}

export interface SchnelleVorbestellung {
  record_id: string;
  createdat: string;
  updatedat: string | null;
  fields: {
    ausgewaehltes_produkt?: string; // applookup -> URL zu 'StaubsaugerProdukte' Record
    anzahl?: number;
    kunde_vorname?: string;
    kunde_nachname?: string;
    kunde_email?: string;
    kunde_telefon?: string;
    notizen?: string;
  };
}

export const APP_IDS = {
  STAUBSAUGER_PRODUKTE: '694562e2862af0ad363af8eb',
  VORBESTELLUNGEN: '694562e7515514d35b5d391f',
  SCHNELLE_VORBESTELLUNG: '694562e81d1baed48b503855',
} as const;

// Helper Types for creating new records
export type CreateStaubsaugerProdukte = StaubsaugerProdukte['fields'];
export type CreateVorbestellungen = Vorbestellungen['fields'];
export type CreateSchnelleVorbestellung = SchnelleVorbestellung['fields'];