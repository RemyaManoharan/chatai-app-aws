import axios from 'axios';
import { useEffect, useRef, useState } from 'react';
import TypingIndicator from './TypingIndicator';
import type { Message } from './ChatMessages';
import ChatMessages from './ChatMessages';
import ChatInput, { type ChatFormData } from './ChatInput';

type ChatResponse = {
   message: string;
};

type ConversationItem = {
   conversationId: string;
   title: string;
   lastMessageTime: number;
};

type Props = {
   conversationId: string;
};

const ChatBot = ({ conversationId }: Props) => {
   const [messages, setMessages] = useState<Message[]>([]);
   const [isBotTyping, setIsBotTyping] = useState(false);
   const [error, setError] = useState('');

   const isInitialLoad = useRef(true);

   // Load messages when conversation changes
   useEffect(() => {
      const loadMessages = () => {
         const stored = localStorage.getItem(`chat_${conversationId}`);
         if (stored) {
            setMessages(JSON.parse(stored));
         } else {
            setMessages([]);
         }
      };

      loadMessages();
      isInitialLoad.current = false;
   }, [conversationId]);

   // Save messages to localStorage
   useEffect(() => {
      if (!isInitialLoad.current && messages.length > 0) {
         localStorage.setItem(
            `chat_${conversationId}`,
            JSON.stringify(messages)
         );

         // Update conversation list
         const conversationsKey = 'conversations';
         const stored = localStorage.getItem(conversationsKey);
         const conversations: ConversationItem[] = stored
            ? JSON.parse(stored)
            : [];

         const existingIndex = conversations.findIndex(
            (c) => c.conversationId === conversationId
         );

         const title =
            messages[0]?.content.length > 30
               ? messages[0].content.substring(0, 30) + '...'
               : messages[0]?.content || 'New Conversation';

         const conversationItem: ConversationItem = {
            conversationId,
            title,
            lastMessageTime: Date.now(),
         };

         if (existingIndex >= 0) {
            conversations[existingIndex] = conversationItem;
         } else {
            conversations.push(conversationItem);
         }

         localStorage.setItem(conversationsKey, JSON.stringify(conversations));
      }
   }, [messages, conversationId]);

   const onSubmit = async ({ prompt }: ChatFormData) => {
      try {
         const newUserMessage: Message = { content: prompt, role: 'user' };
         setMessages((prev) => [...prev, newUserMessage]);
         setIsBotTyping(true);
         setError('');

         const { data } = await axios.post<ChatResponse>('/api/chat', {
            prompt,
            conversationId: conversationId,
         });

         const newBotMessage: Message = { content: data.message, role: 'bot' };
         setMessages((prev) => [...prev, newBotMessage]);
      } catch (error) {
         console.error('Error sending message:', error);
         setError('Failed to send message. Please try again.');
      } finally {
         setIsBotTyping(false);
      }
   };

   return (
      <div className="flex flex-col h-full">
         {/* Heading */}
         {messages.length === 0 && (
            <div className="flex items-center justify-center flex-1">
               <h2 className="text-4xl font-bold text-violet-600">
                  Hello, Ask me!!
               </h2>
            </div>
         )}

         {/* Messages */}
         {messages.length > 0 && (
            <div className="flex flex-col flex-1 gap-3 mb-10 overflow-y-auto">
               <ChatMessages messages={messages} />
               {isBotTyping && <TypingIndicator />}
               {error && <div className="text-red-500">{error}</div>}
            </div>
         )}

         {/* Input always at bottom */}
         <ChatInput onSubmit={onSubmit} />
      </div>
   );
};

export default ChatBot;
