import { Server, Socket } from 'socket.io';
import http from 'http';
import { getGame } from '../app/api/gameStore';

const server = http.createServer();
const io = new Server(server, { cors: { origin: '*' } });

interface CustomSocket extends Socket {
  playerId?: string;
}

io.on('connection', (socket: CustomSocket) => {
  console.log('Client connected:', socket.id);

  // Define websocket events
  socket.on('joinGame', ({ gameId, playerId }) => {
    // Add the client to a group for the game room
    socket.join(gameId);
    socket.playerId = playerId;

    getGame(gameId).then((game) => {
      if (!game) {
        console.log('No game found.');
        return;
      }

      // Emit an event to notify other clients in the same game that another player has joined
      socket.to(gameId).emit('playerJoined', game);
      io.emit('gameUpdated', game);
    });
  });

  socket.on('playerUpdated', ({ gameId }) => {
    getGame(gameId).then((game) => {
      console.log(`Updating game ${gameId} for all players.`);
      io.emit('gameUpdated', game);
    });
  });

  socket.on('leaveGame', ({ gameId, playerId }) => {
    socket.leave(gameId);

    getGame(gameId).then((game) => {
      if (!game) {
        console.log('No game found.');
        return;
      }

      socket.to(gameId).emit('playerLeft', { playerId });
      io.emit('gameUpdated', game);
    });
  });
});

server.listen(3001, () => console.log('Socket.io server running on port 3001'));
