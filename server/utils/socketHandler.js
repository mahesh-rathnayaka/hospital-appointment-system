module.exports = (io) => {
  io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);
    socket.on('join-room', (userId) => socket.join(userId));
    socket.on('disconnect', () => console.log('Client disconnected:', socket.id));
  });
};