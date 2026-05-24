import { createServer } from 'http';
import { parse } from 'url';
import next from 'next';
import { Server as SocketIOServer } from 'socket.io';
import { createAdapter } from '@socket.io/redis-adapter';
import { createClient } from 'redis';
import { jwtVerify } from 'jose';

const dev  = process.env.NODE_ENV !== 'production';
const port = parseInt(process.env.PORT ?? '3000', 10);
const app  = next({ dev });
const handle = app.getRequestHandler();

const JWTKey = new TextEncoder().encode(
  process.env.JWT_SECRET ?? 'dev-secret-change-me-in-production-must-be-32-chars',
);

app.prepare().then(async () => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url!, true);
    handle(req, res, parsedUrl);
  });

  const io = new SocketIOServer(httpServer, {
    cors: {
      origin: process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
      credentials: true,
    },
    transports: ['websocket', 'polling'],
  });

  // Optional Redis adapter for horizontal scaling
  if (process.env.REDIS_URL) {
    try {
      const pubClient = createClient({ url: process.env.REDIS_URL });
      const subClient = pubClient.duplicate();
      await Promise.all([pubClient.connect(), subClient.connect()]);
      io.adapter(createAdapter(pubClient, subClient));
      console.log('[Socket.IO] Redis adapter connected');
    } catch (err) {
      console.warn('[Socket.IO] Redis adapter failed, using in-memory:', err);
    }
  }

  // Auth middleware — verify JWT from cookie or handshake auth
  io.use(async (socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ??
        socket.handshake.headers?.cookie
          ?.split(';')
          .find((c: string) => c.trim().startsWith('slb_access='))
          ?.split('=')[1];

      if (!token) return next(new Error('Unauthorized'));
      const { payload } = await jwtVerify(token, JWTKey);
      socket.data.userId = payload.sub as string;
      socket.data.role   = payload['role'] as string;
      next();
    } catch {
      next(new Error('Unauthorized'));
    }
  });

  io.on('connection', (socket) => {
    const userId = socket.data.userId as string;
    console.log(`[Socket.IO] User connected: ${userId}`);

    // Join a personal room for direct notifications
    socket.join(`user:${userId}`);

    // Join conversation rooms
    socket.on('join_conversation', (conversationId: string) => {
      socket.join(`conv:${conversationId}`);
    });

    socket.on('leave_conversation', (conversationId: string) => {
      socket.leave(`conv:${conversationId}`);
    });

    // Message sent via Socket.IO (in addition to HTTP POST)
    socket.on('send_message', async (data: {
      conversation_id: string;
      body: string;
      attachment_url?: string;
    }) => {
      const { conversation_id, body, attachment_url } = data;
      if (!conversation_id || !body?.trim()) return;

      try {
        // Broadcast to all in conversation room
        const message = {
          id: crypto.randomUUID(),
          conversation_id,
          sender_id: userId,
          body,
          attachment_url: attachment_url ?? null,
          created_at: new Date().toISOString(),
          read_at: null,
        };

        // Emit to everyone in the conversation room
        io.to(`conv:${conversation_id}`).emit('new_message', message);

        // Notify other participants who may not be in the room
        io.to(`user:${userId}`).emit('conversation_updated', { conversation_id, last_message: body });
      } catch (err) {
        console.error('[Socket.IO] send_message error', err);
        socket.emit('error', { message: 'Failed to deliver message' });
      }
    });

    // Typing indicators
    socket.on('typing_start', ({ conversation_id }: { conversation_id: string }) => {
      socket.to(`conv:${conversation_id}`).emit('user_typing', { user_id: userId, conversation_id });
    });

    socket.on('typing_stop', ({ conversation_id }: { conversation_id: string }) => {
      socket.to(`conv:${conversation_id}`).emit('user_stopped_typing', { user_id: userId, conversation_id });
    });

    socket.on('disconnect', () => {
      console.log(`[Socket.IO] User disconnected: ${userId}`);
    });
  });

  // Expose io instance for API routes
  (global as Record<string, unknown>).io = io;

  httpServer.listen(port, () => {
    console.log(`> Ready on http://localhost:${port} [${dev ? 'dev' : 'prod'}]`);
  });
});
