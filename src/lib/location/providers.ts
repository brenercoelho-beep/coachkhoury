/*
 * Geometria simples, sem rede. A distância cobrada é a de CARRO, pré-calculada pelo script `npm run academias`
 * (openrouteservice) e gravada na base; Haversine (linha reta) só serve ao script, para juntar duplicados e achar
 * o bairro mais próximo, nunca para preço.
 */

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

const EARTH_RADIUS_KM = 6371.0088;
const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

/** Distância de grande círculo (Haversine), em km. É a distância em linha reta, não por estrada. */
export function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLng = toRadians(b.longitude - a.longitude);
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRadians(a.latitude)) * Math.cos(toRadians(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(h)));
}

/** Distância exibida e cobrada com 1 casa decimal (o que a pessoa vê é o que entra no preço). */
export const roundKm = (km: number) => Math.round(km * 10) / 10;
