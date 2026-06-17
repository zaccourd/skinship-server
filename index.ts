import express from "express"
import http from "http"
import { Server } from "socket.io"

const app = express()
const server = http.createServer(app)

app.get("/health", (_, res) => {
  res.status(200).json({ status: "ok" })
})

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
})

io.on("connection", socket => {
  console.log("Connected:", socket.id)

  socket.on("join_pair", ({ pairId }) => {
    socket.join(pairId)
  })

  socket.on("request_sync_start", ({ pairId }) => {
    const startAt = Date.now() + 3000
    io.to(pairId).emit("sync_start", { startAt, serverTime: Date.now() })
  })

  socket.on("ping_time", (_, cb) => {
    cb(Date.now())
  })

  socket.on("step_complete", ({ pairId }) => {
    io.to(pairId).emit("step_flash")
  })

  socket.on("finish_routine", ({ pairId }) => {
    io.to(pairId).emit("routine_complete")
