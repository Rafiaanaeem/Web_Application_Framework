function initializeSocket(io) {
    io.on('connection', (socket) => {
        console.log('A user connected:', socket.id);

        socket.on('joinMatch', (matchId) => {
            if (
                typeof matchId !== 'string' ||
                !/^[0-9a-fA-F]{24}$/.test(matchId)
            ) {
                return;
            }

            const roomName = `match:${matchId}`;

            socket.join(roomName);

            console.log(
                `Socket ${socket.id} joined room ${roomName}`
            );
        });

        socket.on('disconnect', () => {
            console.log('A user disconnected:', socket.id);
        });
    });
}

module.exports = initializeSocket;