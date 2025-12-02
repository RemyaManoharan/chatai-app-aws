import OpenAI from 'openai';
import { conversationRepository } from '../repositories/conversation.reposotory';

//Implemenation details
const client = new OpenAI({
   apiKey: process.env.OPENAI_API_KEY,
});
type ChatResponse = {
   id: string;
   message: string;
};

// Public interface
// Leaky abstraction
export const chatService = {
   async sendMessage(
      prompt: string,
      conversationId: string
   ): Promise<ChatResponse> {
      // Save user message to DynamoDB
      await conversationRepository.saveMessage({
         conversationId,
         timestamp: Date.now(),
         role: 'user',
         content: prompt,
      });

      // Get last response ID for conversation continuity
      const lastResponseId =
         await conversationRepository.getLastResponseId(conversationId);

      // Call OpenAI API
      const response = await client.responses.create({
         model: 'gpt-4o-mini',
         input: prompt,
         temperature: 0.2,
         max_output_tokens: 100,
         previous_response_id: lastResponseId,
      });

      // Save assistant response to DynamoDB
      await conversationRepository.saveMessage({
         conversationId,
         timestamp: Date.now(),
         role: 'assistant',
         content: response.output_text,
         responseId: response.id,
      });

      return {
         id: response.id,
         message: response.output_text,
      };
   },

   async getConversationHistory(conversationId: string) {
      return await conversationRepository.getConversationHistory(
         conversationId
      );
   },
};
