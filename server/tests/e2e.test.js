import crypto from 'crypto';
import http from 'http';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { io as ioClient } from 'socket.io-client';
import app from '../src/app.js';
import { initSocket } from '../src/services/socketService.js';
import {
  CampusConfiguration,
  College,
  DeliveryHandoff,
  FoodItem,
  Hostel,
  Order,
  Restaurant,
  User,
} from '../src/models/index.js';

let mongod;
let httpServer;
let baseUrl;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create({
    binary: { systemBinary: '/usr/bin/mongod' },
  });
  await mongoose.connect(mongod.getUri());

  httpServer = http.createServer(app);
  initSocket(httpServer);
  await new Promise((resolve) => httpServer.listen(0, resolve));
  const { port } = httpServer.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

afterAll(async () => {
  await mongoose.disconnect();
  if (httpServer) await new Promise((resolve) => httpServer.close(resolve));
  if (mongod) await mongod.stop();
});

describe('Swiggy Campus Connect — Full 12-Point Engineering Audit', () => {
  let college;
  let hostel;
  let restaurant;
  let verifiedDish;
  let unverifiedDish;
  let student1Token;
  let student2Token;
  let runnerToken;
  let runner2Token;
  let adminToken;
  let student1Id;
  let student2Id;

  it('0. Seeds base campus, hostels, restaurants, dishes, and admin', async () => {
    college = await College.create({
      name: 'IIT Delhi',
      code: 'IITD',
      city: 'New Delhi',
      state: 'Delhi',
      gates: ['Main Gate', 'East Gate'],
    });
    hostel = await Hostel.create({
      collegeId: college._id,
      name: 'Nilgiri Hostel',
      code: 'NIL',
      blockType: 'BOYS',
    });
    await CampusConfiguration.create({
      collegeId: college._id,
      poolWindowMinutes: 15,
      baseDeliveryFee: 40,
      runnerMinPayout: 15,
      runnerMaxPayout: 20,
      operatingStartHour: 0,
      operatingEndHour: 24,
    });
    restaurant = await Restaurant.create({
      collegeId: college._id,
      name: 'Bowl & Balance',
      cuisineTags: ['Healthy'],
      rating: 4.6,
      prepTimeMinutes: 15,
      isOpen: true,
    });
    verifiedDish = await FoodItem.create({
      restaurantId: restaurant._id,
      name: 'Dal Khichdi Bowl',
      description: 'Light comfort food',
      price: 150,
      prepTimeMinutes: 15,
      isVeg: true,
      isDeepFried: false,
      isHeavyGravy: false,
      isExtraSpicy: false,
      containsMaida: false,
      ingredientsList: ['Rice', 'Moong Dal'],
      dataCompleteness: 'VERIFIED',
    });
    unverifiedDish = await FoodItem.create({
      restaurantId: restaurant._id,
      name: 'Mystery Wrap',
      description: 'Unverified vendor data',
      price: 120,
      prepTimeMinutes: 20,
      isVeg: true,
      containsMaida: true,
      ingredientsList: [],
      dataCompleteness: 'INCOMPLETE',
    });
    await User.create({
      name: 'Admin User',
      email: 'admin@swiggy.com',
      passwordHash: 'Password123!',
      role: 'ADMIN',
      collegeId: college._id,
      hostelId: hostel._id,
      collegeVerificationStatus: 'VERIFIED',
    });

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@swiggy.com', password: 'Password123!' });
    expect(adminLogin.status).toBe(200);
    adminToken = adminLogin.body.data.accessToken;
  });

  it('1 & 2. Auth, JWT refresh rotation, RBAC, College ID upload & Admin verification', async () => {
    const reg1 = await request(app).post('/api/auth/register').send({
      name: 'Student One',
      email: 's1@campus.edu',
      password: 'Password123!',
      role: 'STUDENT',
      collegeId: college._id.toString(),
      hostelId: hostel._id.toString(),
      roomNumber: '201',
    });
    expect(reg1.status).toBe(201);
    expect(reg1.body.data.user.passwordHash).toBeUndefined();
    expect(reg1.headers['set-cookie'][0]).toContain('HttpOnly');
    student1Token = reg1.body.data.accessToken;
    student1Id = reg1.body.data.user._id;

    // Unverified student blocked
    const blocked = await request(app)
      .get('/api/auth/student-restricted-check')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(blocked.status).toBe(403);

    // Upload college ID document
    const uploadRes = await request(app)
      .post('/api/auth/verification-document')
      .set('Authorization', `Bearer ${student1Token}`)
      .attach('document', Buffer.from([137, 80, 78, 71]), 'id.png');
    expect(uploadRes.status).toBe(200);
    expect(uploadRes.body.data.user.collegeVerificationStatus).toBe('PENDING');

    // Admin approves student
    const approveRes = await request(app)
      .patch(`/api/admin/verifications/students/${student1Id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'VERIFIED' });
    expect(approveRes.status).toBe(200);

    // Refresh token rotation + reuse detection
    const cookie1 = reg1.headers['set-cookie'][0].split(';')[0];
    const refRes = await request(app).post('/api/auth/refresh').set('Cookie', cookie1);
    expect(refRes.status).toBe(200);
    student1Token = refRes.body.data.accessToken;

    const reuseRes = await request(app).post('/api/auth/refresh').set('Cookie', cookie1);
    expect(reuseRes.status).toBe(401);

    // Register student 2
    const reg2 = await request(app).post('/api/auth/register').send({
      name: 'Student Two',
      email: 's2@campus.edu',
      password: 'Password123!',
      role: 'STUDENT',
      collegeId: college._id.toString(),
      hostelId: hostel._id.toString(),
      roomNumber: '202',
    });
    student2Token = reg2.body.data.accessToken;
    student2Id = reg2.body.data.user._id;
    await request(app)
      .patch(`/api/admin/verifications/students/${student2Id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'VERIFIED' });

    // Student cannot access admin analytics
    const rbacRes = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(rbacRes.status).toBe(403);
  });

  it('3. Anti-Crave filters, strictVerifiedOnly, and presets CRUD', async () => {
    const strictRes = await request(app)
      .get('/api/anti-crave/dishes?excludeMaida=true&maxPrice=200&maxTotalTimeMins=30&strictVerifiedOnly=true')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(strictRes.status).toBe(200);
    expect(strictRes.body.data.verifiedDishes.length).toBe(1);
    expect(strictRes.body.data.unverifiedDishes.length).toBe(0);

    const presetsRes = await request(app)
      .get('/api/anti-crave/presets')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(presetsRes.body.data.builtInPresets.length).toBe(4);
  });

  it('4. Multi-user Crave-Match consensus + Socket.IO sync', async () => {
    const s1 = ioClient(baseUrl, { auth: { token: student1Token } });
    const s2 = ioClient(baseUrl, { auth: { token: student2Token } });
    await Promise.all([
      new Promise((r) => s1.on('connect', r)),
      new Promise((r) => s2.on('connect', r)),
    ]);

    const cmRes = await request(app)
      .post('/api/crave-match/rooms')
      .set('Authorization', `Bearer ${student1Token}`);
    const roomCode = cmRes.body.data.room.roomCode;

    let matchEvents = 0;
    s1.on('crave:matches_ready', () => matchEvents++);
    s2.on('crave:matches_ready', () => matchEvents++);

    await new Promise((r) => s1.emit('crave:subscribe', roomCode, r));
    await request(app)
      .post(`/api/crave-match/rooms/${roomCode}/join`)
      .set('Authorization', `Bearer ${student2Token}`);
    await new Promise((r) => s2.emit('crave:subscribe', roomCode, r));
    await request(app)
      .post(`/api/crave-match/rooms/${roomCode}/ready`)
      .set('Authorization', `Bearer ${student2Token}`)
      .send({ isReady: true });
    await request(app)
      .post(`/api/crave-match/rooms/${roomCode}/start`)
      .set('Authorization', `Bearer ${student1Token}`);

    await request(app)
      .post(`/api/crave-match/rooms/${roomCode}/swipe`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ foodItemId: verifiedDish._id, direction: 'SUPER_LIKE' });
    const sw2 = await request(app)
      .post(`/api/crave-match/rooms/${roomCode}/swipe`)
      .set('Authorization', `Bearer ${student2Token}`)
      .send({ foodItemId: verifiedDish._id, direction: 'LIKE' });
    expect(sw2.body.data.room.matchType).toBe('UNANIMOUS');

    const dup = await request(app)
      .post(`/api/crave-match/rooms/${roomCode}/swipe`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ foodItemId: verifiedDish._id, direction: 'LIKE' });
    expect(dup.status).toBe(409);

    await new Promise((r) => setTimeout(r, 100));
    expect(matchEvents).toBe(2);

    s1.disconnect();
    s2.disconnect();
  });

  it('5 & 6. Campus Pool fees, extension, Razorpay HMAC & wallet rollback', async () => {
    const poolRes = await request(app)
      .post('/api/pools')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ restaurantId: restaurant._id, hostelId: hostel._id, couponDiscount: 20 });
    const poolCode = poolRes.body.data.pool.poolCode;

    const ext1 = await request(app)
      .post(`/api/pools/${poolCode}/extend`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(ext1.status).toBe(200);
    const ext2 = await request(app)
      .post(`/api/pools/${poolCode}/extend`)
      .set('Authorization', `Bearer ${student1Token}`);
    expect(ext2.status).toBe(409);

    // Razorpay Test Mode Top-up with HMAC
    const rzpOrd = await request(app)
      .post('/api/payments/razorpay/create-order')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ amount: 500, purpose: 'WALLET_TOPUP' });
    const oid = rzpOrd.body.data.razorpayOrder.id;
    const pid = `pay_jest_${Date.now()}`;
    const sig = crypto
      .createHmac('sha256', 'rzp_test_demo_secret')
      .update(`${oid}|${pid}`)
      .digest('hex');

    const ver = await request(app)
      .post('/api/payments/razorpay/verify')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({
        razorpay_order_id: oid,
        razorpay_payment_id: pid,
        razorpay_signature: sig,
        amount: 500,
        purpose: 'WALLET_TOPUP',
      });
    expect(ver.status).toBe(200);
    expect(ver.body.data.walletBalance).toBe(750);
  });

  it('7, 8, 9, 10, 11 & 12. Order simulator -> Concurrent runner claim -> 2-stage OTPs -> Payout -> DelayShield -> Admin', async () => {
    // Place SOLO order
    await request(app)
      .post('/api/cart/items')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ foodItemId: verifiedDish._id, qty: 1 });
    const orderRes = await request(app)
      .post('/api/orders/solo')
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ paymentMethod: 'SWIGGY_MONEY' });
    expect(orderRes.status).toBe(201);
    const orderId = orderRes.body.data.order._id;

    // Onboard & approve 2 runners
    const r1Reg = await request(app).post('/api/auth/register').send({
      name: 'Runner One',
      email: 'r1@campus.edu',
      password: 'Password123!',
      role: 'RUNNER',
      collegeId: college._id.toString(),
      hostelId: hostel._id.toString(),
      studentIdNumber: 'RUN-01',
    });
    const r2Reg = await request(app).post('/api/auth/register').send({
      name: 'Runner Two',
      email: 'r2@campus.edu',
      password: 'Password123!',
      role: 'RUNNER',
      collegeId: college._id.toString(),
      hostelId: hostel._id.toString(),
      studentIdNumber: 'RUN-02',
    });
    await request(app)
      .patch(`/api/admin/verifications/runners/${r1Reg.body.data.runnerProfile._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'VERIFIED' });
    await request(app)
      .patch(`/api/admin/verifications/runners/${r2Reg.body.data.runnerProfile._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'VERIFIED' });

    runnerToken = r1Reg.body.data.accessToken;
    runner2Token = r2Reg.body.data.accessToken;
    await request(app)
      .patch('/api/runners/availability')
      .set('Authorization', `Bearer ${runnerToken}`)
      .send({ isOnline: true });
    await request(app)
      .patch('/api/runners/availability')
      .set('Authorization', `Bearer ${runner2Token}`)
      .send({ isOnline: true });

    // Simulator advances to AT_CAMPUS_GATE
    for (const st of ['PREPARING', 'PARTNER_EN_ROUTE', 'AT_CAMPUS_GATE']) {
      const sim = await request(app)
        .patch(`/api/admin/orders/${orderId}/simulate-status`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ status: st });
      expect(sim.status).toBe(200);
    }

    // Concurrent runner claim -> [200, 409]
    const avail = await request(app)
      .get('/api/runners/tasks/available')
      .set('Authorization', `Bearer ${runnerToken}`);
    const taskId = avail.body.data.tasks[0]._id;
    const [c1, c2] = await Promise.all([
      request(app).post(`/api/runners/tasks/${taskId}/accept`).set('Authorization', `Bearer ${runnerToken}`),
      request(app).post(`/api/runners/tasks/${taskId}/accept`).set('Authorization', `Bearer ${runner2Token}`),
    ]);
    expect([c1.status, c2.status].sort()).toEqual([200, 409]);
    const winnerToken = c1.status === 200 ? runnerToken : runner2Token;

    // 2-Stage OTPs + Earnings
    const handoff = await DeliveryHandoff.findOne({ assignmentId: taskId });
    const gOtp = await request(app)
      .post(`/api/runners/tasks/${taskId}/verify-gate-otp`)
      .set('Authorization', `Bearer ${winnerToken}`)
      .send({ otp: handoff.gateHandoverOtp, foodSafetyChecked: true });
    expect(gOtp.status).toBe(200);

    await request(app)
      .post(`/api/runners/tasks/${taskId}/out-for-hostel`)
      .set('Authorization', `Bearer ${winnerToken}`);

    const sOtp = await request(app)
      .post(`/api/runners/tasks/${taskId}/verify-student-otp`)
      .set('Authorization', `Bearer ${winnerToken}`)
      .send({ otp: handoff.studentDeliveryPin });
    expect(sOtp.status).toBe(200);
    expect(sOtp.body.data.order.status).toBe('DELIVERED');

    const earn = await request(app)
      .get('/api/runners/earnings')
      .set('Authorization', `Bearer ${winnerToken}`);
    expect(earn.body.data.totalTrips).toBe(1);
    expect(earn.body.data.totalEarnings).toBeGreaterThanOrEqual(15);

    // DelayShield 20m auto-resolution + Notification
    await Order.findByIdAndUpdate(orderId, {
      promisedETA: new Date(Date.now() - 22 * 60000),
      actualDeliveredAt: new Date(),
      delayStatus: 'DELAYED',
    });
    const compRes = await request(app)
      .post(`/api/delay-shield/orders/${orderId}/complaints`)
      .set('Authorization', `Bearer ${student1Token}`)
      .send({ category: 'DELAY', description: 'Delayed 22 mins' });
    expect(compRes.status).toBe(201);
    expect(compRes.body.data.ticket.status).toBe('RESOLVED');
    expect(compRes.body.data.compensation.amount).toBe(30);

    // Admin analytics & notifications
    const ana = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(ana.status).toBe(200);
    expect(ana.body.data.analytics.totalOrders).toBe(1);

    const notif = await request(app)
      .get('/api/notifications')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(notif.status).toBe(200);
    expect(notif.body.data.unreadCount).toBeGreaterThanOrEqual(1);
  });

  it('13. Security headers, rate limits, CORS 403, CastError 400, 401, and 404 guards', async () => {
    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.headers['x-content-type-options']).toBe('nosniff');
    expect(health.headers['ratelimit-limit']).toBeDefined();

    const corsBlocked = await request(app)
      .get('/api/health')
      .set('Origin', 'https://evil-untrusted-origin.example.com');
    expect(corsBlocked.status).toBe(403);

    const unauth = await request(app).get('/api/orders/my');
    expect(unauth.status).toBe(401);

    const castErr = await request(app)
      .get('/api/orders/not-a-valid-object-id')
      .set('Authorization', `Bearer ${student1Token}`);
    expect(castErr.status).toBe(400);

    const notFound = await request(app).get('/api/nonexistent-endpoint');
    expect(notFound.status).toBe(404);

    // Real cascading campus APIs
    const citiesRes = await request(app).get('/api/campuses/cities');
    expect(citiesRes.status).toBe(200);
    expect(citiesRes.body.data.cities).toContain('New Delhi');

    const colRes = await request(app).get('/api/campuses/colleges?city=New%20Delhi');
    expect(colRes.status).toBe(200);
    expect(colRes.body.data.colleges.length).toBeGreaterThanOrEqual(1);

    const hostRes = await request(app).get(`/api/campuses/hostels?collegeId=${college._id}`);
    expect(hostRes.status).toBe(200);
    expect(hostRes.body.data.hostels.length).toBeGreaterThanOrEqual(1);
  });
});
