import React from 'react';
import { UserMessage } from '../../types';
import { MessageCard } from './MessageCard';

interface ReplyCardProps {
  reply: UserMessage;
  onEdit?: (message: UserMessage) => void;
  onDelete?: (messageId: string) => void;
}

export const ReplyCard: React.FC<ReplyCardProps> = ({
  reply,
  onEdit,
  onDelete,
}) => {
  return (
    <MessageCard
      message={reply}
      onEdit={onEdit}
      onDelete={onDelete}
      isReply={true}
      showReplies={false}
    />
  );
};