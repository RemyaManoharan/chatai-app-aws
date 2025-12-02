import type { Request, Response } from 'express';
import z from 'zod';
import { chatService } from '../services/chat.service';

const chatSchema = z.object({
   prompt: z
      .string()
      .trim()
      .min(1, 'Prompt cannot be empty')
      .max(1000, 'Prompt is too long'),
   conversationId: z.string().uuid(),
});

export const chatController = {
   async sendMessage(req: Request, res: Response) {
      const parseResult = chatSchema.safeParse(req.body);
      if (!parseResult.success) {
         res.status(400).json({ error: parseResult.error.format() });
         return;
      }

      try {
         const { prompt, conversationId } = req.body;
         const response = await chatService.sendMessage(prompt, conversationId);

         res.json({ message: response.message });
      } catch (error) {
         res.status(500).json({
            error: 'Failed to fetch response from OpenAI',
         });
      }
   },

   async getConversationHistory(req: Request, res: Response) {
      try {
         const conversationId = req.params.conversationId;

         // Validate conversation ID exists
         if (!conversationId) {
            res.status(400).json({ error: 'Conversation ID is required' });
            return;
         }

         // Validate UUID format
         const uuidRegex =
            /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
         if (!uuidRegex.test(conversationId)) {
            res.status(400).json({ error: 'Invalid conversation ID format' });
            return;
         }

         const history =
            await chatService.getConversationHistory(conversationId);
         res.json({ history });
      } catch (error) {
         res.status(500).json({
            error: 'Failed to fetch conversation history',
         });
      }
   },
};
