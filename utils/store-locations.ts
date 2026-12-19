import type { StoreLocation } from '~/types'

/** Mağazadan teslim hizmeti veren mağazaların `services` değeri */
export const PICKUP_SERVICE = 'Mağazadan teslim'

/** Kurmaca mağazalar: adres ve telefonlar gerçek değildir */
export const STORE_LOCATIONS: StoreLocation[] = [
  { id: 'istanbul', name: 'Sahaf Sokağı Mağazası', city: 'İstanbul', address: 'Örnek Mah. Sahaf Sok. No: 1', phone: '0 (212) 000 00 00', hours: 'Her gün 10:00–22:00', services: ['Mağazadan teslim', 'Çocuk köşesi', 'Kafe'] },
  { id: 'ankara', name: 'Meydan Mağazası', city: 'Ankara', address: 'Örnek Mah. Meydan Cad. No: 2', phone: '0 (312) 000 00 00', hours: 'Her gün 10:00–21:00', services: ['Mağazadan teslim', 'Sınav kitapları'] },
  { id: 'izmir', name: 'Kordon Mağazası', city: 'İzmir', address: 'Örnek Mah. Deniz Cad. No: 3', phone: '0 (232) 000 00 00', hours: 'Her gün 10:00–22:00', services: ['Mağazadan teslim', 'Kafe'] },
  { id: 'bursa', name: 'Çınar Mağazası', city: 'Bursa', address: 'Örnek Mah. Çınar Sok. No: 4', phone: '0 (224) 000 00 00', hours: 'Pazartesi–Cumartesi 09:30–20:00', services: ['Kırtasiye', 'Çocuk köşesi'] },
]
