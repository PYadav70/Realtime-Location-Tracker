const express = require('express');
const app = express();
const http = require('http');
const path = require('path');
const socketIo = require('socket.io');

const server = http.createServer(app);
const io = socketIo(server);

app.set('view engine', 'ejs');
app.use(express.static(path.join(__dirname, 'public')));

io.on('connection', function (socket) {
  console.log('Socket connected:', socket.id);

  // When a client sends its location
  socket.on('send-location', function (data) {
   
    if (!data || typeof data.latitude !== 'number' || typeof data.longitude !== 'number') {
      console.warn('Invalid location payload from', socket.id, data);
      return;
    }

    const payload = {
      id: socket.id,
      latitude: data.latitude,
      longitude: data.longitude,
      ts: Date.now(),
    };

    // Option A: broadcast to ALL clients including the sender
    io.emit('location', payload);

    // Option B: broadcast to others only (uncomment if preferred)
    // socket.broadcast.emit('location', payload);

    // optional server-side log
    // console.log('Broadcasted location from', socket.id, payload);
  });

  // Handle disconnect for this socket
  socket.on('disconnect', function (reason) {
    console.log('Socket disconnected:', socket.id, 'reason:', reason);

    // Notify other clients to remove marker for this id
    socket.broadcast.emit('client-disconnected', { id: socket.id });
  });
});

app.get('/', function (req, res) {
  res.render('index'); // renders views/index.ejs
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
