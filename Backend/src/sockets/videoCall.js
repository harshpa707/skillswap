
export const initializeVideoCall = (io, socket) => {
  // Student or Teacher starts a call
  socket.on("video:call", ({ receiverId, receiverRole, offer, caller }) => {
    const room = `user:${receiverRole}:${receiverId}`;

    io.to(room).emit("video:incoming", {
      caller,
      offer,
      callerSocketId: socket.id,
    });
  });

  // Receiver accepts the call
  socket.on("video:accept", ({ callerSocketId, answer }) => {
    io.to(callerSocketId).emit("video:accepted", {
      answer,
    });
  });

  // Receiver rejects the call
  socket.on("video:reject", ({ callerSocketId }) => {
    io.to(callerSocketId).emit("video:rejected");
  });

  // Exchange ICE candidates
  socket.on("video:ice-candidate", ({ targetSocketId, candidate }) => {
    io.to(targetSocketId).emit("video:ice-candidate", {
      candidate,
      senderSocketId: socket.id,
    });
  });

  // End call
  socket.on("video:end", ({ targetSocketId }) => {
    io.to(targetSocketId).emit("video:ended");
  });
};
