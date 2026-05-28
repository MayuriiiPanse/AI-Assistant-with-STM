require('dotenv').config();
const app = require('./src/app')
const generateResponse = require('./src/service/ai.service')
const { createServer } = require("http");
const { Server } = require("socket.io");

const httpServer = createServer(app);
const io = new Server(httpServer, { 
   cors:{
      origin:"http://localhost:5173",
   }
 });

const chatHistory = [];

io.on("connection", (socket) => {
   console.log("A user is connected!");

   socket.on("disconnect", ()=>{
    console.log("A user is disconnected!");
   })

   //data from client
   socket.on("ai-message",async(data)=>{
    console.log("Received AI message: ", data.message);
    
      // Save user message
      chatHistory.push({
         role: "user",
         content: data.message
      });

      // Generate AI response
      const response = await generateResponse(chatHistory);

      // Save AI response
      chatHistory.push({
         role: "assistant",
         content: response
      });


    console.log("AI Response: ", response);
    socket.emit('ai-response-message',response )
   })
});

httpServer.listen(3000,()=>{
    console.log("Server is running on port 3000")
})