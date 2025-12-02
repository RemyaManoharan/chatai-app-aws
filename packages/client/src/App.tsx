import { useState } from 'react';
import ChatBot from './components/chat/ChatBot';
import Sidebar from './components/chat/Sidebar';

function App() {
   const [currentConversationId, setCurrentConversationId] = useState<string>(
      crypto.randomUUID()
   );

   const handleNewChat = () => {
      setCurrentConversationId(crypto.randomUUID());
   };

   const handleSelectConversation = (conversationId: string) => {
      setCurrentConversationId(conversationId);
   };

   return (
      <div className="flex h-screen bg-violet-50">
         <Sidebar
            onNewChat={handleNewChat}
            currentConversationId={currentConversationId}
            onSelectConversation={handleSelectConversation}
         />
         <div className="flex-1 p-4 bg-white">
            <ChatBot conversationId={currentConversationId} />
         </div>
      </div>
   );
}

export default App;
