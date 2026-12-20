import { CampusConfiguration, College, Hostel } from '../models/index.js';

const DEFAULT_CAMPUSES = [
  {
    name: 'IIT Delhi',
    code: 'IITD',
    city: 'New Delhi',
    state: 'Delhi',
    gates: ['Main Gate', 'Jia Sarai Gate', 'Hauz Khas Gate'],
    hostels: [
      { name: 'Nilgiri Hostel', code: 'NIL', blockType: 'BOYS', gateDistanceMeters: 350 },
      { name: 'Karakoram Hostel', code: 'KAR', blockType: 'BOYS', gateDistanceMeters: 420 },
      { name: 'Vindhyachal Hostel', code: 'VIN', blockType: 'BOYS', gateDistanceMeters: 500 },
    ],
  },
  {
    name: 'BITS Pilani',
    code: 'BITSP',
    city: 'Pilani',
    state: 'Rajasthan',
    gates: ['Main Gate', 'C-Not Gate'],
    hostels: [
      { name: 'Ram Bhawan', code: 'RAM', blockType: 'BOYS', gateDistanceMeters: 300 },
      { name: 'Budh Bhawan', code: 'BUD', blockType: 'BOYS', gateDistanceMeters: 340 },
    ],
  },
  {
    name: 'IIT Bombay',
    code: 'IITB',
    city: 'Mumbai',
    state: 'Maharashtra',
    gates: ['Main Gate', 'Y-Point Gate', 'Market Gate'],
    hostels: [
      { name: 'Hostel 2 (Wilderness)', code: 'H2', blockType: 'BOYS', gateDistanceMeters: 450 },
      { name: 'Hostel 5', code: 'H5', blockType: 'BOYS', gateDistanceMeters: 500 },
      { name: 'Tansa House', code: 'TAN', blockType: 'COED', gateDistanceMeters: 400 },
    ],
  },
  {
    name: 'IISc Bengaluru',
    code: 'IISC',
    city: 'Bengaluru',
    state: 'Karnataka',
    gates: ['Main Gate', 'Circle Gate', 'Malleswaram Gate'],
    hostels: [
      { name: 'Hostel Block A', code: 'BLKA', blockType: 'COED', gateDistanceMeters: 320 },
      { name: 'Hostel Block E', code: 'BLKE', blockType: 'GIRLS', gateDistanceMeters: 360 },
    ],
  },
  {
    name: 'IIIT Hyderabad',
    code: 'IIITH',
    city: 'Hyderabad',
    state: 'Telangana',
    gates: ['Main Gate', 'Gachibowli Gate'],
    hostels: [
      { name: 'Bakul Nivas', code: 'BAK', blockType: 'BOYS', gateDistanceMeters: 280 },
      { name: 'Parijat Nivas', code: 'PAR', blockType: 'GIRLS', gateDistanceMeters: 290 },
    ],
  },
  {
    name: 'IIT Madras',
    code: 'IITM',
    city: 'Chennai',
    state: 'Tamil Nadu',
    gates: ['Main Gate', 'Velachery Gate', 'Taramani Gate'],
    hostels: [
      { name: 'Cauvery Hostel', code: 'CAU', blockType: 'BOYS', gateDistanceMeters: 600 },
      { name: 'Ganga Hostel', code: 'GAN', blockType: 'BOYS', gateDistanceMeters: 550 },
    ],
  },
  {
    name: 'COEP Pune',
    code: 'COEP',
    city: 'Pune',
    state: 'Maharashtra',
    gates: ['Main Gate', 'Shivajinagar Gate'],
    hostels: [
      { name: 'Shivaji Hostel Block', code: 'SHV', blockType: 'BOYS', gateDistanceMeters: 250 },
      { name: 'Jijau Girls Hostel', code: 'JIJ', blockType: 'GIRLS', gateDistanceMeters: 260 },
    ],
  },
  {
    name: 'Jadavpur University',
    code: 'JU',
    city: 'Kolkata',
    state: 'West Bengal',
    gates: ['Gate 1', 'Gate 3', 'Gate 4'],
    hostels: [
      { name: 'JU Main Hostel', code: 'JUM', blockType: 'BOYS', gateDistanceMeters: 310 },
      { name: 'JU Ladies Hostel', code: 'JUL', blockType: 'GIRLS', gateDistanceMeters: 330 },
    ],
  },
];

let bootstrapPromise = null;

export const ensureCampusesExist = async () => {
  const count = await College.countDocuments();
  if (count > 0) return;

  if (!bootstrapPromise) {
    bootstrapPromise = (async () => {
      for (const item of DEFAULT_CAMPUSES) {
        const college = await College.create({
          name: item.name,
          code: item.code,
          city: item.city,
          state: item.state,
          gates: item.gates,
        });
        await CampusConfiguration.create({ collegeId: college._id });
        await Hostel.insertMany(
          item.hostels.map((h) => ({ ...h, collegeId: college._id }))
        );
      }
    })().finally(() => {
      bootstrapPromise = null;
    });
  }

  await bootstrapPromise;
};
