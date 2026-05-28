import { useEffect, useRef, useState } from "react";
import "./App.css";
import { io } from "socket.io-client";
import { FiPlus, FiArrowUp, FiMessageSquare } from "react-icons/fi";

const socket = io("http://localhost:3000");

function App() {
  const [input, setInput] = useState("");

  const [chats, setChats] = useState([
    {
      id: Date.now(),
      title: "New Chat",
      messages: [],
    },
  ]);

  const [activeChatId, setActiveChatId] = useState(chats[0].id);

  const bottomRef = useRef(null);

  const activeChat = chats.find((chat) => chat.id === activeChatId);

  useEffect(() => {
    socket.on("ai-response-message", (response) => {
      setChats((prevChats) =>
        prevChats.map((chat) => {
          if (chat.id === activeChatId) {
            return {
              ...chat,
              messages: [
                ...chat.messages,
                {
                  sender: "ai",
                  text: response,
                },
              ],
            };
          }
          return chat;
        })
      );
    });
    return () => {
      socket.off("ai-response-message");
    };
  }, [activeChatId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [activeChat]);

  const sendMessage = () => {
    if (!input.trim()) return;

    const userMessage = {
      sender: "user",
      text: input,
    };

    setChats((prevChats) =>
      prevChats.map((chat) => {
        if (chat.id === activeChatId) {
          return {
            ...chat,
            title:
              chat.messages.length === 0
                ? input.slice(0, 22)
                : chat.title,
            messages: [...chat.messages, userMessage],
          };
        }
        return chat;
      })
    );

    socket.emit("ai-message", {
      message: input,
    });

    setInput("");
  };

  const createNewChat = () => {
    const newChat = {
      id: Date.now(),
      title: "New Chat",
      messages: [],
    };

    setChats((prev) => [newChat, ...prev]);
    setActiveChatId(newChat.id);
  };

  return (
    <div className="app">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon"></div>
          <div>
            <h2>Nova AI</h2>
            <p>smart assistant</p>
          </div>
        </div>
        <button className="new-chat-btn" onClick={createNewChat}>
          <FiPlus />
          New Chat
        </button>
        <div className="history">
          {chats.map((chat) => (
            <div
              key={chat.id}
              className={`history-card ${
                activeChatId === chat.id ? "active" : ""
              }`}
              onClick={() => setActiveChatId(chat.id)}
            >
              <FiMessageSquare />
              <span>{chat.title}</span>
            </div>
          ))}
        </div>
      </aside>

      {/* MAIN */}
      <main className="main">
        {/* TOP */}
        <div className="topbar">
          <div>
            <h1>AI Assistant</h1>
            <p>Elegant real-time conversations</p>
          </div>
          <div className="online-status">
            <div className="online-dot"></div>
            Online
          </div>
        </div>

        {/* CHAT */}
        <div className="chat-area">
          {activeChat.messages.length === 0 && (
            <div className="hero">
              <div className="hero-card">
                <div className="badge">AI Powered ✨</div>
                <h1>Beautiful AI conversations.</h1>
                <p>
                  Ask questions, generate ideas, learn concepts and enjoy a
                  premium chatbot experience.
                </p>
              </div>
            </div>
          )}
          {activeChat.messages.map((msg, index) => (
            <div key={index} className={`message-row ${msg.sender}`}>
              <div className={`message ${msg.sender}`}>
                <div className="message-tag">
                  {msg.sender === "user" ? "You" : "AI"}
                </div>
                {msg.text}
              </div>
            </div>
          ))}
          <div ref={bottomRef}></div>
        </div>

        {/* INPUT */}
        <div className="input-box">
          <input
            type="text"
            placeholder="Ask anything..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          />
          <button onClick={sendMessage}>
            <FiArrowUp />
          </button>
        </div>
      </main>
    </div>
  );
}

export default App;