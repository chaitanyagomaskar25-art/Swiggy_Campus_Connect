import { Server } from 'socket.io';
import env from '../config/env.js';
import {
  CampusPool,
  CraveMatchParticipant,
  CraveMatchRoom,
  DeliveryAssignment,
  Order,
  User,
} from '../models/index.js';
import { verifyAccessToken } from '../utils/token.js';

let io = null;

export const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientUrls,
      credentials: true,
    },
  });

  io.use((socket, next) => {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace('Bearer ', '');
    if (!token) {
      return next(new Error('Authentication required for Socket.IO'));
    }
    try {
      const decoded = verifyAccessToken(token);
      socket.userId = decoded.sub;
      socket.userRole = decoded.role;
      return next();
    } catch {
      return next(new Error('Invalid or expired Socket.IO token'));
    }
  });

  io.on('connection', async (socket) => {
    socket.join(`user:${socket.userId}`);
    const user = await User.findById(socket.userId).select('collegeId role');
    socket.collegeId = user?.collegeId?.toString() || null;

    socket.emit('connected', { socketId: socket.id, userId: socket.userId });

    const handleCraveJoin = async (roomCode, ack) => {
      try {
        if (!roomCode) throw new Error('roomCode required');
        const code = String(roomCode).toUpperCase();
        const room = await CraveMatchRoom.findOne({ roomCode: code });
        if (!room) throw new Error('Room not found');
        if (socket.userRole !== 'ADMIN') {
          const isMember = await CraveMatchParticipant.exists({
            roomId: room._id,
            userId: socket.userId,
          });
          if (!isMember) throw new Error('Forbidden: not a participant in this room');
        }
        socket.join(`crave:${code}`);
        ack?.({ ok: true, room: `crave:${code}` });
      } catch (err) {
        ack?.({ ok: false, error: err.message });
      }
    };

    const handlePoolJoin = async (poolCode, ack) => {
      try {
        if (!poolCode) throw new Error('poolCode required');
        const code = String(poolCode).toUpperCase();
        const pool = await CampusPool.findOne({ poolCode: code });
        if (!pool) throw new Error('Pool not found');
        if (
          socket.userRole !== 'ADMIN' &&
          pool.collegeId.toString() !== socket.collegeId
        ) {
          throw new Error('Forbidden: pool belongs to another college');
        }
        socket.join(`pool:${code}`);
        ack?.({ ok: true, room: `pool:${code}` });
      } catch (err) {
        ack?.({ ok: false, error: err.message });
      }
    };

    const handleOrderJoin = async (orderId, ack) => {
      try {
        if (!orderId) throw new Error('orderId required');
        const order = await Order.findById(orderId);
        if (!order) throw new Error('Order not found');
        const isOwner = order.userId.toString() === socket.userId;
        const isAdmin = socket.userRole === 'ADMIN';
        const isRunner =
          socket.userRole === 'RUNNER' &&
          Boolean(await DeliveryAssignment.exists({ orderId: order._id }));
        if (!isOwner && !isAdmin && !isRunner) {
          throw new Error('Forbidden: not authorized for this order');
        }
        socket.join(`order:${order._id}`);
        ack?.({ ok: true, room: `order:${order._id}` });
      } catch (err) {
        ack?.({ ok: false, error: err.message });
      }
    };

    const handleRunnerJoin = (ack) => {
      if (!['RUNNER', 'ADMIN'].includes(socket.userRole) || !socket.collegeId) {
        ack?.({ ok: false, error: 'Forbidden: runner role required' });
        return;
      }
      const room = `runner:college:${socket.collegeId}`;
      socket.join(room);
      ack?.({ ok: true, room });
    };

    socket.on('crave:subscribe', handleCraveJoin);
    socket.on('crave_match:join', handleCraveJoin);
    socket.on('crave:unsubscribe', (roomCode) => {
      if (roomCode) socket.leave(`crave:${String(roomCode).toUpperCase()}`);
    });
    socket.on('crave_match:leave', (roomCode) => {
      if (roomCode) socket.leave(`crave:${String(roomCode).toUpperCase()}`);
    });

    socket.on('pool:subscribe', handlePoolJoin);
    socket.on('pool:join', handlePoolJoin);
    socket.on('pool:unsubscribe', (poolCode) => {
      if (poolCode) socket.leave(`pool:${String(poolCode).toUpperCase()}`);
    });
    socket.on('pool:leave', (poolCode) => {
      if (poolCode) socket.leave(`pool:${String(poolCode).toUpperCase()}`);
    });

    socket.on('order:subscribe', handleOrderJoin);
    socket.on('order:join', handleOrderJoin);
    socket.on('order:unsubscribe', (orderId) => {
      if (orderId) socket.leave(`order:${String(orderId)}`);
    });
    socket.on('order:leave', (orderId) => {
      if (orderId) socket.leave(`order:${String(orderId)}`);
    });

    socket.on('runner:subscribe', handleRunnerJoin);

    socket.on('disconnect', () => {
      // Graceful disconnect cleanup handled by Socket.IO
    });
  });

  return io;
};

export const getIO = () => io;

export const emitToCraveRoom = (roomCode, event, payload) => {
  if (!io || !roomCode) return;
  io.to(`crave:${String(roomCode).toUpperCase()}`).emit(event, payload);
};

export const emitToPoolRoom = (poolCode, event, payload) => {
  if (!io || !poolCode) return;
  io.to(`pool:${String(poolCode).toUpperCase()}`).emit(event, payload);
};

export const emitOrderStatus = (orderId, userId, payload) => {
  if (!io) return;
  if (orderId) io.to(`order:${String(orderId)}`).emit('order:status_changed', payload);
  if (userId) io.to(`user:${String(userId)}`).emit('order:status_changed', payload);
};

export const emitRunnerAssignmentOffer = (collegeId, payload) => {
  if (!io || !collegeId) return;
  io.to(`runner:college:${String(collegeId)}`).emit('runner:assignment_offer', payload);
  io.emit('runner:task_updated', { collegeId: String(collegeId), ...payload });
};

export const emitRunnerUpdate = (collegeId, payload) => {
  if (!io) return;
  io.emit('runner:task_updated', { collegeId: String(collegeId), ...payload });
};

export const emitDelayShieldAlert = (orderId, userId, payload) => {
  if (!io) return;
  if (orderId) io.to(`order:${String(orderId)}`).emit('delayshield:alert', payload);
  if (userId) io.to(`user:${String(userId)}`).emit('delayshield:alert', payload);
};

export const emitNotificationToUser = (userId, notification) => {
  if (!io || !userId) return;
  io.to(`user:${String(userId)}`).emit('notification:new', notification);
};
