import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
   DynamoDBDocumentClient,
   PutCommand,
   QueryCommand,
} from '@aws-sdk/lib-dynamodb';

// DynamoDB client setup
const client = new DynamoDBClient({
   region: process.env.AWS_REGION,
   credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
   },
});

const docClient = DynamoDBDocumentClient.from(client);
const tableName = process.env.DYNAMODB_TABLE_NAME!;

type Message = {
   conversationId: string;
   timestamp: number;
   role: 'user' | 'assistant';
   content: string;
   responseId?: string;
   userId?: string;
};

export const conversationRepository = {
   async saveMessage(message: Message) {
      await docClient.send(
         new PutCommand({
            TableName: tableName,
            Item: message,
         })
      );
   },

   async getConversationHistory(conversationId: string): Promise<Message[]> {
      const result = await docClient.send(
         new QueryCommand({
            TableName: tableName,
            KeyConditionExpression: 'conversationId = :conversationId',
            ExpressionAttributeValues: {
               ':conversationId': conversationId,
            },
            ScanIndexForward: true, // Sort by timestamp ascending (oldest first)
         })
      );

      return (result.Items as Message[]) || [];
   },

   async getLastResponseId(
      conversationId: string
   ): Promise<string | undefined> {
      const result = await docClient.send(
         new QueryCommand({
            TableName: tableName,
            KeyConditionExpression: 'conversationId = :conversationId',
            ExpressionAttributeValues: {
               ':conversationId': conversationId,
            },
            ScanIndexForward: false, // Sort descending (newest first)
            Limit: 1,
            FilterExpression: 'attribute_exists(responseId)',
         })
      );

      const lastMessage = result.Items?.[0] as Message | undefined;
      return lastMessage?.responseId;
   },
};
