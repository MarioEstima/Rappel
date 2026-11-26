export type ReminderAttachment = { uri: string; name?: string; type: 'image' | 'video' };
export type Reminder = {
  id: string;
  title: string;
  done: boolean;
  date: Date;
  description?: string;
  category?: string;
  color?: 'tertiary' | 'yellow' | 'white';
  priority?: 'Normal' | 'Importante' | 'Urgente';
  reminder?: string;
  repeat?: string;
  alarm?: boolean;
  tags?: string[];
  attachments?: ReminderAttachment[];
};
