import { Plus } from 'lucide-react';
import ChatHistoryList from './ChatHistoryList';

type Props = {
   onNewChat: () => void;
   currentConversationId: string;
   onSelectConversation: (conversationId: string) => void;
};

const Sidebar = ({
   onNewChat,
   currentConversationId,
   onSelectConversation,
}: Props) => {
   return (
      <div className="w-64 bg-violet-50 border-r border-violet-100 flex flex-col h-full">
         {/* App Name */}
         <div className="p-4 border-b border-violet-100">
            <h1 className="text-xl font-bold text-gray-800">YourChat App</h1>
         </div>

         {/* New Chat Button */}
         <div className="p-3">
            <button
               onClick={onNewChat}
               className="w-full flex items-center gap-2 px-4 py-2 bg-white hover:bg-violet-100 border border-violet-200 rounded-lg transition-colors text-gray-700"
            >
               <Plus size={18} />
               <span>New Chat</span>
            </button>
         </div>

         {/* Chat History */}
         <div className="flex-1 overflow-y-auto">
            <div className="px-3 py-2">
               <h2 className="text-sm font-semibold text-gray-500 uppercase">
                  Chats
               </h2>
            </div>
            <ChatHistoryList
               currentConversationId={currentConversationId}
               onSelectConversation={onSelectConversation}
            />
         </div>
      </div>
   );
};

export default Sidebar;
