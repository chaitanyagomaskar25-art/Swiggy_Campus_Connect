import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import {
  CampusConfiguration,
  CampusPool,
  CampusRunner,
  Cart,
  College,
  CompensationRecord,
  CraveMatchParticipant,
  CraveMatchRoom,
  CraveMatchSwipe,
  DelayEvent,
  DeliveryAssignment,
  DeliveryHandoff,
  EvidenceFile,
  FoodItem,
  Hostel,
  Notification,
  Order,
  OrderItem,
  Payment,
  PoolParticipant,
  Restaurant,
  RunnerEarning,
  SupportTicket,
  User,
  UserPreference,
} from '../models/index.js';

const seed = async () => {
  await connectDB();

  await Promise.all([
    Notification.deleteMany({}),
    CompensationRecord.deleteMany({}),
    SupportTicket.deleteMany({}),
    EvidenceFile.deleteMany({}),
    DelayEvent.deleteMany({}),
    RunnerEarning.deleteMany({}),
    DeliveryHandoff.deleteMany({}),
    DeliveryAssignment.deleteMany({}),
    CampusRunner.deleteMany({}),
    Payment.deleteMany({}),
    OrderItem.deleteMany({}),
    Order.deleteMany({}),
    Cart.deleteMany({}),
    PoolParticipant.deleteMany({}),
    CampusPool.deleteMany({}),
    CraveMatchSwipe.deleteMany({}),
    CraveMatchParticipant.deleteMany({}),
    CraveMatchRoom.deleteMany({}),
    UserPreference.deleteMany({}),
    FoodItem.deleteMany({}),
    Restaurant.deleteMany({}),
    CampusConfiguration.deleteMany({}),
    User.deleteMany({}),
    Hostel.deleteMany({}),
    College.deleteMany({}),
  ]);

  const [iitd, bits, iitb, iisc, iiith, iitm, coep, ju] = await College.create([
    {
      name: 'IIT Delhi',
      code: 'IITD',
      city: 'New Delhi',
      state: 'Delhi',
      gates: ['Main Gate', 'Jia Sarai Gate', 'Hauz Khas Gate'],
    },
    {
      name: 'BITS Pilani',
      code: 'BITSP',
      city: 'Pilani',
      state: 'Rajasthan',
      gates: ['Main Gate', 'C-Not Gate'],
    },
    {
      name: 'IIT Bombay',
      code: 'IITB',
      city: 'Mumbai',
      state: 'Maharashtra',
      gates: ['Main Gate', 'Y-Point Gate', 'Market Gate'],
    },
    {
      name: 'IISc Bengaluru',
      code: 'IISC',
      city: 'Bengaluru',
      state: 'Karnataka',
      gates: ['Main Gate', 'Circle Gate', 'Malleswaram Gate'],
    },
    {
      name: 'IIIT Hyderabad',
      code: 'IIITH',
      city: 'Hyderabad',
      state: 'Telangana',
      gates: ['Main Gate', 'Gachibowli Gate'],
    },
    {
      name: 'IIT Madras',
      code: 'IITM',
      city: 'Chennai',
      state: 'Tamil Nadu',
      gates: ['Main Gate', 'Velachery Gate', 'Taramani Gate'],
    },
    {
      name: 'COEP Pune',
      code: 'COEP',
      city: 'Pune',
      state: 'Maharashtra',
      gates: ['Main Gate', 'Shivajinagar Gate'],
    },
    {
      name: 'Jadavpur University',
      code: 'JU',
      city: 'Kolkata',
      state: 'West Bengal',
      gates: ['Gate 1', 'Gate 3', 'Gate 4'],
    },
  ]);

  const [nilgiri, karakoram, vindhyachal, ramBhawan] = await Hostel.create([
    { collegeId: iitd._id, name: 'Nilgiri Hostel', code: 'NIL', blockType: 'BOYS', gateDistanceMeters: 350 },
    { collegeId: iitd._id, name: 'Karakoram Hostel', code: 'KAR', blockType: 'BOYS', gateDistanceMeters: 420 },
    { collegeId: iitd._id, name: 'Vindhyachal Hostel', code: 'VIN', blockType: 'BOYS', gateDistanceMeters: 500 },
    { collegeId: bits._id, name: 'Ram Bhawan', code: 'RAM', blockType: 'BOYS', gateDistanceMeters: 300 },
    { collegeId: bits._id, name: 'Budh Bhawan', code: 'BUD', blockType: 'BOYS', gateDistanceMeters: 340 },
    { collegeId: iitb._id, name: 'Hostel 2 (Wilderness)', code: 'H2', blockType: 'BOYS', gateDistanceMeters: 450 },
    { collegeId: iitb._id, name: 'Hostel 5', code: 'H5', blockType: 'BOYS', gateDistanceMeters: 500 },
    { collegeId: iitb._id, name: 'Tansa House', code: 'TAN', blockType: 'COED', gateDistanceMeters: 400 },
    { collegeId: iisc._id, name: 'Hostel Block A', code: 'BLKA', blockType: 'COED', gateDistanceMeters: 320 },
    { collegeId: iisc._id, name: 'Hostel Block E', code: 'BLKE', blockType: 'GIRLS', gateDistanceMeters: 360 },
    { collegeId: iiith._id, name: 'Bakul Nivas', code: 'BAK', blockType: 'BOYS', gateDistanceMeters: 280 },
    { collegeId: iiith._id, name: 'Parijat Nivas', code: 'PAR', blockType: 'GIRLS', gateDistanceMeters: 290 },
    { collegeId: iitm._id, name: 'Cauvery Hostel', code: 'CAU', blockType: 'BOYS', gateDistanceMeters: 600 },
    { collegeId: iitm._id, name: 'Ganga Hostel', code: 'GAN', blockType: 'BOYS', gateDistanceMeters: 550 },
    { collegeId: coep._id, name: 'Shivaji Hostel Block', code: 'SHV', blockType: 'BOYS', gateDistanceMeters: 250 },
    { collegeId: coep._id, name: 'Jijau Girls Hostel', code: 'JIJ', blockType: 'GIRLS', gateDistanceMeters: 260 },
    { collegeId: ju._id, name: 'JU Main Hostel', code: 'JUM', blockType: 'BOYS', gateDistanceMeters: 310 },
    { collegeId: ju._id, name: 'JU Ladies Hostel', code: 'JUL', blockType: 'GIRLS', gateDistanceMeters: 330 },
  ]);

  await CampusConfiguration.create([
    { collegeId: iitd._id, poolWindowMinutes: 15, baseDeliveryFee: 40, discountedDeliveryFee: 15 },
    { collegeId: bits._id, poolWindowMinutes: 15, baseDeliveryFee: 40, discountedDeliveryFee: 15 },
    { collegeId: iitb._id, poolWindowMinutes: 15, baseDeliveryFee: 40, discountedDeliveryFee: 15 },
    { collegeId: iisc._id, poolWindowMinutes: 15, baseDeliveryFee: 40, discountedDeliveryFee: 15 },
    { collegeId: iiith._id, poolWindowMinutes: 15, baseDeliveryFee: 40, discountedDeliveryFee: 15 },
    { collegeId: iitm._id, poolWindowMinutes: 15, baseDeliveryFee: 40, discountedDeliveryFee: 15 },
    { collegeId: coep._id, poolWindowMinutes: 15, baseDeliveryFee: 40, discountedDeliveryFee: 15 },
    { collegeId: ju._id, poolWindowMinutes: 15, baseDeliveryFee: 40, discountedDeliveryFee: 15 },
  ]);

  const [student1, student2, runnerUser, adminUser] = await User.create([
    {
      name: 'Aarav Sharma',
      email: 'student@campus.edu',
      passwordHash: 'Password123!',
      role: 'STUDENT',
      collegeId: iitd._id,
      hostelId: nilgiri._id,
      roomNumber: '204',
      phone: '9876543210',
      walletBalance: 500,
      collegeVerificationStatus: 'VERIFIED',
    },
    {
      name: 'Diya Verma',
      email: 'student2@campus.edu',
      passwordHash: 'Password123!',
      role: 'STUDENT',
      collegeId: iitd._id,
      hostelId: nilgiri._id,
      roomNumber: '205',
      phone: '9876543211',
      walletBalance: 400,
      collegeVerificationStatus: 'UNVERIFIED',
    },
    {
      name: 'Rohan Mehta',
      email: 'runner@campus.edu',
      passwordHash: 'Password123!',
      role: 'RUNNER',
      collegeId: iitd._id,
      hostelId: karakoram._id,
      roomNumber: '112',
      phone: '9876543212',
      walletBalance: 320,
      collegeVerificationStatus: 'VERIFIED',
    },
    {
      name: 'Campus Ops Admin',
      email: 'admin@swiggy.com',
      passwordHash: 'Password123!',
      role: 'ADMIN',
      collegeId: iitd._id,
      hostelId: vindhyachal._id,
      roomNumber: 'Admin-01',
      phone: '9876543213',
      walletBalance: 1000,
      collegeVerificationStatus: 'VERIFIED',
    },
  ]);

  await UserPreference.create({
    userId: student1._id,
    defaultExclusions: ['No Maida'],
    maxBudget: 220,
    maxPrepTime: 30,
    savedMoods: [
      {
        name: 'Exam Night Light',
        exclusions: ['No Deep-Fried', 'No Heavy Gravy', 'No Maida'],
        maxPrice: 200,
        maxTime: 30,
      },
    ],
  });

  const [rest1, rest2] = await Restaurant.create([
    {
      collegeId: iitd._id,
      name: 'Bowl & Balance Kitchen',
      cuisineTags: ['Healthy Bowls', 'North Indian'],
      rating: 4.5,
      prepTimeMinutes: 18,
    },
    {
      collegeId: iitd._id,
      name: 'Midnight Hostel Canteen',
      cuisineTags: ['Rolls', 'Snacks'],
      rating: 4.1,
      prepTimeMinutes: 22,
    },
  ]);

  const [dish1, dish2, dish3] = await FoodItem.create([
    {
      restaurantId: rest1._id,
      name: 'Grilled Paneer Millet Bowl',
      description: 'Lightly spiced paneer over foxtail millet and sautéed greens.',
      price: 179,
      prepTimeMinutes: 18,
      isVeg: true,
      isDeepFried: false,
      isHeavyGravy: false,
      isExtraSpicy: false,
      containsMaida: false,
      ingredientsList: ['Paneer', 'Foxtail Millet', 'Spinach', 'Olive Oil'],
      dataCompleteness: 'VERIFIED',
    },
    {
      restaurantId: rest1._id,
      name: 'Classic Dal Khichdi Comfort',
      description: 'Homestyle moong dal khichdi with tempered ghee.',
      price: 149,
      prepTimeMinutes: 15,
      isVeg: true,
      isDeepFried: false,
      isHeavyGravy: false,
      isExtraSpicy: false,
      containsMaida: false,
      ingredientsList: ['Rice', 'Moong Dal', 'Ghee', 'Cumin'],
      dataCompleteness: 'VERIFIED',
    },
    {
      restaurantId: rest2._id,
      name: 'Mystery Hostel Midnight Wrap',
      description: 'Late-night wrap with unverified vendor ingredient breakdown.',
      price: 129,
      prepTimeMinutes: 20,
      isVeg: true,
      containsMaida: true,
      ingredientsList: [],
      dataCompleteness: 'INCOMPLETE',
    },
    {
      restaurantId: rest2._id,
      name: 'Crispy Fried Peri-Peri Fries',
      description: 'Deep-fried potato fries with spicy peri-peri seasoning.',
      price: 119,
      prepTimeMinutes: 12,
      isVeg: true,
      isDeepFried: true,
      isHeavyGravy: false,
      isExtraSpicy: true,
      containsMaida: false,
      ingredientsList: ['Potato', 'Refined Oil', 'Peri-Peri Spice'],
      dataCompleteness: 'VERIFIED',
    },
    {
      restaurantId: rest1._id,
      name: 'Rich Butter Paneer Masala',
      description: 'Creamy heavy-gravy paneer curry with tandoori naan.',
      price: 239,
      prepTimeMinutes: 25,
      isVeg: true,
      isDeepFried: false,
      isHeavyGravy: true,
      isExtraSpicy: false,
      containsMaida: true,
      ingredientsList: ['Paneer', 'Butter', 'Tomato Cream Gravy', 'Maida Naan'],
      dataCompleteness: 'VERIFIED',
    },
  ]);

  const pool = await CampusPool.create({
    poolCode: 'POOL-IITD-101',
    collegeId: iitd._id,
    hostelId: nilgiri._id,
    restaurantId: rest1._id,
    hostUserId: student1._id,
    status: 'OPEN',
    subtotal: 328,
    deliveryFee: 15,
    expiresAt: new Date(Date.now() + 15 * 60 * 1000),
  });

  await PoolParticipant.create([
    { poolId: pool._id, userId: student1._id, shareAmount: 179, deliveryFeeShare: 7.5, paymentStatus: 'PAID' },
    { poolId: pool._id, userId: student2._id, shareAmount: 149, deliveryFeeShare: 7.5, paymentStatus: 'PENDING' },
  ]);

  const room = await CraveMatchRoom.create({
    roomCode: 'CM-IITD-01',
    collegeId: iitd._id,
    hostelId: nilgiri._id,
    hostUserId: student1._id,
    status: 'OPEN',
    matchedFoodItemIds: [dish1._id],
    expiresAt: new Date(Date.now() + 30 * 60 * 1000),
  });

  await CraveMatchParticipant.create([
    {
      roomId: room._id,
      userId: student1._id,
      role: 'HOST',
      isConfirmed: true,
      selectedItems: [{ foodItemId: dish1._id, qty: 1 }],
    },
    {
      roomId: room._id,
      userId: student2._id,
      role: 'MEMBER',
      isConfirmed: false,
      selectedItems: [{ foodItemId: dish2._id, qty: 1 }],
    },
  ]);

  await CraveMatchSwipe.create([
    { roomId: room._id, userId: student1._id, foodItemId: dish1._id, direction: 'LIKE' },
    { roomId: room._id, userId: student2._id, foodItemId: dish1._id, direction: 'LIKE' },
    { roomId: room._id, userId: student1._id, foodItemId: dish3._id, direction: 'PASS' },
  ]);

  await Cart.create({
    userId: student1._id,
    restaurantId: rest1._id,
    items: [{ foodItemId: dish1._id, qty: 1 }],
  });

  const order = await Order.create({
    orderNumber: 'ORD-100201',
    userId: student1._id,
    collegeId: iitd._id,
    hostelId: nilgiri._id,
    roomNumber: '204',
    restaurantId: rest1._id,
    sourceType: 'DIRECT',
    subtotal: 179,
    deliveryFee: 15,
    totalAmount: 194,
    paymentStatus: 'PAID',
    status: 'DELIVERED',
    promisedETA: new Date(Date.now() - 25 * 60 * 1000),
    actualDeliveredAt: new Date(Date.now() - 5 * 60 * 1000),
    delayStatus: 'DELAYED',
  });

  await OrderItem.create({
    orderId: order._id,
    userId: student1._id,
    foodItemId: dish1._id,
    itemNameSnapshot: dish1.name,
    unitPriceSnapshot: dish1.price,
    quantity: 1,
    lineTotal: 179,
  });

  await Payment.create({
    userId: student1._id,
    orderId: order._id,
    amount: 194,
    method: 'SWIGGY_MONEY',
    purpose: 'ORDER_PAYMENT',
    status: 'SUCCESS',
    idempotencyKey: 'seed-pay-100201',
  });

  const runnerProfile = await CampusRunner.create({
    userId: runnerUser._id,
    collegeId: iitd._id,
    hostelId: karakoram._id,
    studentIdNumber: 'IITD-2024-RUN-01',
    idCardImageUrl: '/uploads/seed-runner-id.jpg',
    verificationStatus: 'VERIFIED',
    isOnline: true,
    totalDeliveries: 12,
    rating: 4.9,
  });

  const assignment = await DeliveryAssignment.create({
    orderId: order._id,
    collegeId: iitd._id,
    runnerId: runnerProfile._id,
    pickupGate: 'Main Gate',
    dropHostelId: nilgiri._id,
    status: 'DELIVERED',
    payoutAmount: 20,
    deliveredAt: new Date(Date.now() - 5 * 60 * 1000),
  });

  await DeliveryHandoff.create({
    assignmentId: assignment._id,
    orderId: order._id,
    gateHandoverOtp: '4821',
    gateHandoverVerifiedAt: new Date(Date.now() - 12 * 60 * 1000),
    foodSafetyChecked: true,
    studentDeliveryPin: '9104',
    studentDeliveryVerifiedAt: new Date(Date.now() - 5 * 60 * 1000),
  });

  await RunnerEarning.create({
    runnerId: runnerProfile._id,
    assignmentId: assignment._id,
    orderId: order._id,
    amount: 20,
    status: 'CREDITED',
  });

  const delayEvent = await DelayEvent.create({
    orderId: order._id,
    eventType: 'ETA_BREACH',
    delayMinutes: 20,
    approximateZone: 'Main Gate Traffic Bottleneck',
    isStationaryConfirmed: true,
    safetyConfirmed: true,
  });

  await EvidenceFile.create({
    uploadedBy: student1._id,
    entityType: 'DELAY_EVENT',
    entityId: delayEvent._id,
    fileUrl: '/uploads/seed-delay-proof.jpg',
    storageProvider: 'LOCAL',
    mimeType: 'image/jpeg',
  });

  const ticket = await SupportTicket.create({
    ticketNumber: 'TKT-100201',
    orderId: order._id,
    userId: student1._id,
    delayEventId: delayEvent._id,
    category: 'DELAY',
    description: 'Order delayed by 20 minutes at Main Gate.',
    status: 'RESOLVED',
    reviewedBy: adminUser._id,
    resolutionNote: 'Delivery fee refunded automatically via DelayShield.',
  });

  await CompensationRecord.create({
    ticketId: ticket._id,
    orderId: order._id,
    userId: student1._id,
    compensationType: 'FEE_REFUND',
    amount: 15,
    status: 'CREDITED',
    idempotencyKey: 'seed-comp-100201',
    auditHistory: [
      {
        action: 'COMPENSATION_CREDITED',
        actorId: adminUser._id,
        note: 'DelayShield verified 20 min ETA breach',
      },
    ],
  });

  await Notification.create({
    userId: student1._id,
    title: 'DelayShield Refund Credited',
    message: '₹15 delivery fee refund credited to your Swiggy Money wallet.',
    type: 'DELAY_SHIELD',
    isRead: false,
    metadata: { orderId: order._id.toString() },
  });

  console.log('Seed completed: All 25 collections populated.');
  await mongoose.disconnect();
};

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
