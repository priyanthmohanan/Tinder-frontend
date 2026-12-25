import React, { Fragment, useState, useEffect } from 'react'
import { useParams } from 'react-router-dom';
import { createSocketConnection } from './utils/socket'
import { useSelector } from "react-redux";
import axios from "axios";
import { BASE_URL } from './utils/constant';

const Chat = () => {

  const { targetUserId } = useParams();
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const user = useSelector(store => store.user);
  const userId = user?._id;

  const fetchChatMessages = async () => {
    const chat = await axios.get(BASE_URL + "/chat/" + targetUserId, {
      withCredentials: true
    })
    console.log(chat.data.messages);
    const chatMessages = chat?.data?.messages.map((msg) => {
      const {senderId, text} = msg;
      return {
        userId:senderId?._id,
        firstName: senderId.firstName,
        lastName: senderId.lastName,
        photoUrl:senderId.photoUrl,
        text
      }
    });

    setMessages(chatMessages || []);
  }

  useEffect(() => {
    fetchChatMessages();
  }, [])

  useEffect(() => {
    if (!userId) return;
    const socket = createSocketConnection();
    socket.emit("joinChat", { firstName: user.firstName, userId, targetUserId });

    socket.on("messageReceived", (msg) => {
      setMessages((prev) => [...prev, msg]);
    })

    return () => {
      socket.disconnect();
    }
  }, [userId, targetUserId]);

  const sendMessage = () => {
    const socket = createSocketConnection();
    socket.emit("sendMessage", {
      firstName: user.firstName,
      photoUrl: user.photoUrl,
      userId,
      targetUserId,
      text: newMessage
    })
    setNewMessage("")
  }

  return (
    <div className="mx-auto my-6 flex h-[calc(100vh-15rem)] min-h-[360px] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-neutral shadow-xl">
      {/* Header */}
      <div className="border-b border-base-content/10 px-5 py-3 text-neutral-content">
        <h1 className="text-lg font-semibold">Chat</h1>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto bg-base-300/40 p-5">
        {messages.map((msg, index) => {
          const own = msg.userId === userId;
          return (
            <div key={index} className={"chat " + (own ? "chat-end" : "chat-start")}>
              <div className="chat-image avatar">
                <div className="w-10 rounded-full">
                  <img alt="avatar"
                    src={msg.photoUrl || "https://img.daisyui.com/images/stock/photo-1534528741775-53994a69daeb.webp"}
                  />
                </div>
              </div>
              <div className="chat-header text-base-content">
                {msg.firstName}
                <time className="ml-2 text-xs opacity-60">{msg.time}</time>
              </div>
              <div className={"chat-bubble " + (own ? "chat-bubble-primary" : "")}>{msg.text}</div>
              <div className="chat-footer text-base-content opacity-60">{own ? "Sent" : "Delivered"}</div>
            </div>
          )
        })}
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 border-t border-base-content/10 p-3">
        <input
          value={newMessage}
          onChange={(e) => { setNewMessage(e.target.value) }}
          onKeyDown={(e) => e.key === "Enter" && sendMessage()}
          type="text"
          placeholder="Type a message..."
          className="input input-bordered flex-1"
        />
        <button onClick={sendMessage} className="btn btn-primary">Send</button>
      </div>
    </div>
  );
}

export default Chat
