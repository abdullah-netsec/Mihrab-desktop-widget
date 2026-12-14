import {
  BackdropId,
  CalculationMethodId,
  CityLocation,
  IqamaVoiceId,
  MuadhinProfileId,
} from '../types/prayer';

export interface BackdropOption {
  id: BackdropId;
  name: string;
  arabicName: string;
  location: string;
  imageUrl: string | null;
  accentHex: string;
  fallbackGradient: string;
}

export const BACKDROP_OPTIONS: BackdropOption[] = [
  {
    id: 'makkah',
    name: 'Masjid al-Haram',
    arabicName: 'المسجد الحرام',
    location: 'Makkah al-Mukarramah',
    imageUrl: '/src/assets/images/bg_makkah_haram_1797240900891.jpg',
    accentHex: '#d4af37',
    fallbackGradient: 'radial-gradient(circle at 50% 35%, #1e293b 0%, #0b1120 65%, #060911 100%)',
  },
  {
    id: 'madinah',
    name: 'Al-Masjid an-Nabawi',
    arabicName: 'المسجد النبوي',
    location: 'Al-Madinah al-Munawwarah',
    imageUrl: '/src/assets/images/bg_madinah_nabawi_1797240901274.jpg',
    accentHex: '#10b981',
    fallbackGradient: 'radial-gradient(circle at 50% 30%, #064e3b 0%, #0b1320 60%, #060a12 100%)',
  },
  {
    id: 'quds',
    name: 'Al-Aqsa Sanctuary',
    arabicName: 'المسجد الأقصى',
    location: 'Al-Quds, Jerusalem',
    imageUrl: '/src/assets/images/bg_quds_sanctuary_1797240900619.jpg',
    accentHex: '#eab308',
    fallbackGradient: 'radial-gradient(circle at 45% 35%, #172554 0%, #0b1120 62%, #050811 100%)',
  },
  {
    id: 'grand_mosque',
    name: 'Grand Marble Sanctuary',
    arabicName: 'جامع الرخام الكبير',
    location: 'Abu Dhabi Courtyard',
    imageUrl: '/src/assets/images/bg_grand_mosque_1797240900897.jpg',
    accentHex: '#34d399',
    fallbackGradient: 'radial-gradient(circle at 50% 40%, #0f292e 0%, #0a101d 65%, #050810 100%)',
  },
  {
    id: 'midnight_geometric',
    name: 'Midnight Lattice',
    arabicName: 'الزخرفة الليلية',
    location: 'Minimal Obsidian',
    imageUrl: null,
    accentHex: '#d4af37',
    fallbackGradient: 'radial-gradient(circle at 50% 18%, #132238 0%, #090f1c 58%, #050811 100%)',
  },
];

export interface CalculationMethodOption {
  id: CalculationMethodId;
  label: string;
  region: string;
  angles: string;
}

export const CALCULATION_METHODS: CalculationMethodOption[] = [
  { id: 'UmmAlQura', label: 'Umm al-Qura University', region: 'Makkah & Arabian Peninsula', angles: '18.5° / 90m' },
  { id: 'MuslimWorldLeague', label: 'Muslim World League (MWL)', region: 'Europe, Far East & Global', angles: '18° / 17°' },
  { id: 'NorthAmerica', label: 'ISNA (North America)', region: 'USA & Canada', angles: '15° / 15°' },
  { id: 'Egyptian', label: 'Egyptian General Authority', region: 'Africa, Syria & Lebanon', angles: '19.5° / 17.5°' },
  { id: 'Karachi', label: 'University of Islamic Sciences, Karachi', region: 'Pakistan, India & Bangladesh', angles: '18° / 18°' },
  { id: 'MoonsightingCommittee', label: 'Moonsighting Committee', region: 'Global High-Latitude Adjusted', angles: '18° / 18°' },
  { id: 'Dubai', label: 'Dubai / UAE', region: 'United Arab Emirates', angles: '18.2° / 18.2°' },
  { id: 'Qatar', label: 'Qatar', region: 'State of Qatar', angles: '18° / 90m' },
  { id: 'Kuwait', label: 'Kuwait', region: 'State of Kuwait', angles: '18° / 17.5°' },
  { id: 'Turkey', label: 'Diyanet (Turkey)', region: 'Republic of Türkiye', angles: '18° / 17°' },
  { id: 'Singapore', label: 'MUIS (Singapore)', region: 'Singapore, Malaysia & Brunei', angles: '20° / 18°' },
];

export interface MuadhinOption {
  id: MuadhinProfileId;
  name: string;
  origin: string;
  audioUrl: string | null;
  description: string;
}

export const MUADHIN_OPTIONS: MuadhinOption[] = [
  {
    id: 'makkah',
    name: 'Masjid al-Haram (Makkah)',
    origin: 'Full Haram Adhan',
    audioUrl: '/audio/adhan-makkah.mp3',
    description: 'Authentic full call to prayer from Masjid al-Haram in Makkah.',
  },
  {
    id: 'madinah',
    name: 'Al-Masjid an-Nabawi (Madinah)',
    origin: 'Full Nabawi Adhan',
    audioUrl: '/audio/adhan-madinah.mp3',
    description: 'Authentic full call to prayer from Al-Masjid an-Nabawi in Madinah.',
  },
  {
    id: 'mishary',
    name: 'Sheikh Mishary Rashid Alafasy',
    origin: 'Kuwait · Full Adhan',
    audioUrl: '/audio/adhan-mishary.mp3',
    description: 'Renowned full vocal Adhan recitation by Sheikh Mishary Alafasy.',
  },
  {
    id: 'qatami',
    name: 'Sheikh Nasser Al-Qatami',
    origin: 'Riyadh · Full Adhan',
    audioUrl: '/audio/adhan-qatami.mp3',
    description: 'Heartfelt full vocal Adhan recitation by Sheikh Nasser Al-Qatami.',
  },
  {
    id: 'custom',
    name: 'Custom Local Adhan',
    origin: 'MP3 / WAV / OGG',
    audioUrl: null,
    description: 'Load any recorded Mu’adhin recitation directly from your device.',
  },
];

export interface IqamaVoiceOption {
  id: IqamaVoiceId;
  name: string;
  arabicSample: string;
  origin: string;
  audioUrl: string;
  description: string;
}

export const IQAMA_VOICE_OPTIONS: IqamaVoiceOption[] = [
  {
    id: 'iqama_makkah',
    name: 'Makkah Haram Iqama',
    arabicSample: 'قَدْ قَامَتِ الصَّلَاةُ',
    origin: 'Sheikh Farouk Hadrawi · Full',
    audioUrl: '/audio/iqama-makkah.mp3',
    description: 'Full Masjid al-Haram Iqama reciting "Qad Qamatis Salah" twice.',
  },
  {
    id: 'iqama_madinah',
    name: 'Classic Masjid Iqama',
    arabicSample: 'قَدْ قَامَتِ الصَّلَاةُ',
    origin: 'Full Vocal Iqama',
    audioUrl: '/audio/iqama-madinah.mp3',
    description: 'Melodic full congregation Iqama recitation with "Qad Qamatis Salah".',
  },
  {
    id: 'iqama_short',
    name: 'Madinah Concise Iqama',
    arabicSample: 'قَدْ قَامَتِ الصَّلَاةُ',
    origin: 'Short Vocal Call · 10s',
    audioUrl: '/audio/iqama-short.mp3',
    description: 'Direct short vocal Iqama call ideal for quick desktop alerts.',
  },
];

export const CURATED_CITIES: CityLocation[] = [
  { name: 'Makkah', country: 'Saudi Arabia', latitude: 21.4225, longitude: 39.8262, method: 'UmmAlQura' },
  { name: 'Madinah', country: 'Saudi Arabia', latitude: 24.4672, longitude: 39.6112, method: 'UmmAlQura' },
  { name: 'Riyadh', country: 'Saudi Arabia', latitude: 24.7136, longitude: 46.6753, method: 'UmmAlQura' },
  { name: 'Jeddah', country: 'Saudi Arabia', latitude: 21.4858, longitude: 39.1925, method: 'UmmAlQura' },
  { name: 'Jerusalem', country: 'Palestine', latitude: 31.7767, longitude: 35.2345, method: 'Egyptian' },
  { name: 'Dubai', country: 'United Arab Emirates', latitude: 25.2048, longitude: 55.2708, method: 'Dubai' },
  { name: 'Abu Dhabi', country: 'United Arab Emirates', latitude: 24.4539, longitude: 54.3773, method: 'Dubai' },
  { name: 'Doha', country: 'Qatar', latitude: 25.2854, longitude: 51.531, method: 'Qatar' },
  { name: 'Kuwait City', country: 'Kuwait', latitude: 29.3759, longitude: 47.9774, method: 'Kuwait' },
  { name: 'Cairo', country: 'Egypt', latitude: 30.0444, longitude: 31.2357, method: 'Egyptian' },
  { name: 'Istanbul', country: 'Türkiye', latitude: 41.0082, longitude: 28.9784, method: 'Turkey' },
  { name: 'Ankara', country: 'Türkiye', latitude: 39.9334, longitude: 32.8597, method: 'Turkey' },
  { name: 'Amman', country: 'Jordan', latitude: 31.9454, longitude: 35.9284, method: 'Egyptian' },
  { name: 'Casablanca', country: 'Morocco', latitude: 33.5731, longitude: -7.5898, method: 'MuslimWorldLeague' },
  { name: 'Tunis', country: 'Tunisia', latitude: 36.8065, longitude: 10.1815, method: 'MuslimWorldLeague' },
  { name: 'Algiers', country: 'Algeria', latitude: 36.7538, longitude: 3.0588, method: 'MuslimWorldLeague' },
  { name: 'London', country: 'United Kingdom', latitude: 51.5074, longitude: -0.1278, method: 'MuslimWorldLeague' },
  { name: 'Birmingham', country: 'United Kingdom', latitude: 52.4862, longitude: -1.8904, method: 'MuslimWorldLeague' },
  { name: 'Paris', country: 'France', latitude: 48.8566, longitude: 2.3522, method: 'MuslimWorldLeague' },
  { name: 'Berlin', country: 'Germany', latitude: 52.52, longitude: 13.405, method: 'MuslimWorldLeague' },
  { name: 'Amsterdam', country: 'Netherlands', latitude: 52.3676, longitude: 4.9041, method: 'MuslimWorldLeague' },
  { name: 'New York', country: 'United States', latitude: 40.7128, longitude: -74.006, method: 'NorthAmerica' },
  { name: 'Chicago', country: 'United States', latitude: 41.8781, longitude: -87.6298, method: 'NorthAmerica' },
  { name: 'Los Angeles', country: 'United States', latitude: 34.0522, longitude: -118.2437, method: 'NorthAmerica' },
  { name: 'Houston', country: 'United States', latitude: 29.7604, longitude: -95.3698, method: 'NorthAmerica' },
  { name: 'Dearborn', country: 'United States', latitude: 42.3223, longitude: -83.1763, method: 'NorthAmerica' },
  { name: 'Toronto', country: 'Canada', latitude: 43.6532, longitude: -79.3832, method: 'NorthAmerica' },
  { name: 'Montreal', country: 'Canada', latitude: 45.5017, longitude: -73.5673, method: 'NorthAmerica' },
  { name: 'Karachi', country: 'Pakistan', latitude: 24.8607, longitude: 67.0011, method: 'Karachi' },
  { name: 'Lahore', country: 'Pakistan', latitude: 31.5204, longitude: 74.3587, method: 'Karachi' },
  { name: 'Islamabad', country: 'Pakistan', latitude: 33.6844, longitude: 73.0479, method: 'Karachi' },
  { name: 'Dhaka', country: 'Bangladesh', latitude: 23.8103, longitude: 90.4125, method: 'Karachi' },
  { name: 'New Delhi', country: 'India', latitude: 28.6139, longitude: 77.209, method: 'Karachi' },
  { name: 'Hyderabad', country: 'India', latitude: 17.385, longitude: 78.4867, method: 'Karachi' },
  { name: 'Kuala Lumpur', country: 'Malaysia', latitude: 3.139, longitude: 101.6869, method: 'Singapore' },
  { name: 'Singapore', country: 'Singapore', latitude: 1.3521, longitude: 103.8198, method: 'Singapore' },
  { name: 'Jakarta', country: 'Indonesia', latitude: -6.2088, longitude: 106.8456, method: 'Singapore' },
  { name: 'Sydney', country: 'Australia', latitude: -33.8688, longitude: 151.2093, method: 'MuslimWorldLeague' },
  { name: 'Melbourne', country: 'Australia', latitude: -37.8136, longitude: 144.9631, method: 'MuslimWorldLeague' },
  { name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503, method: 'MuslimWorldLeague' },
  { name: 'Lagos', country: 'Nigeria', latitude: 6.5244, longitude: 3.3792, method: 'Egyptian' },
  { name: 'Johannesburg', country: 'South Africa', latitude: -26.2041, longitude: 28.0473, method: 'MuslimWorldLeague' },
];
