import { useEffect, useState } from 'react';
import { MessageSquare } from 'lucide-react';

type ConversationItem = {
   conversationId: string;
   title: string;
   lastMessageTime: number;
};

type Props = {
   currentConversationId: string;
   onSelectConversation: (conversationId: string) => void;
};

const ChatHistoryList = ({
   currentConversationId,
   onSelectConversation,
}: Props) => {
   const [conversations, setConversations] = useState<ConversationItem[]>([]);

   useEffect(() => {
      // Load conversations from localStorage
      const stored = localStorage.getItem('conversations');
      if (stored) {
         const parsed = JSON.parse(stored) as ConversationItem[];
         // Sort by most recent first
         parsed.sort((a, b) => b.lastMessageTime - a.lastMessageTime);
         setConversations(parsed);
      }
   }, [currentConversationId]);

   return (
      <div className="flex flex-col gap-1 px-2">
         {conversations.map((conv) => (
            <button
               key={conv.conversationId}
               onClick={() => onSelectConversation(conv.conversationId)}
               className={`flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ${
                  conv.conversationId === currentConversationId
                     ? 'bg-white border border-violet-200 text-gray-900'
                     : 'hover:bg-violet-100 text-gray-700'
               }`}
            >
               <MessageSquare size={16} className="flex-shrink-0" />
               <span className="text-sm truncate">{conv.title}</span>
            </button>
         ))}
         {conversations.length === 0 && (
            <div className="text-sm text-gray-400 px-3 py-2">
               No conversations yet
            </div>
         )}
      </div>
   );
};

export default ChatHistoryList;
