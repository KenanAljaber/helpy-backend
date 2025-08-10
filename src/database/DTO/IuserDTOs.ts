export interface IUserRegisterDTO {
  name: string;
  email: string;
  phone?: string;
  helpWay: string;
  photoLink?: string;
  hashedPassword: string;
}

export interface IUserLoginDTO {
  email: string;
  password: string;
}

export interface IUserResponseDTO {
  id: string;
  name: string;
  email: string;
  phone?: string;
  helpWay: string;
  photoLink?: string;
  timesHelped: number;
  timesGotHelped: number;
  latitude?: number;
  longitude?: number;
  reputation: number; // Average rating (0.00 to 5.00)
  token: string;
}

export interface IUserUpdateDTO {
  name?: string;
  phone?: string;
  helpWay?: string;
  photoLink?: string;
  timesHelped?: number;
  timesGotHelped?: number;
  latitude?: number;
  longitude?: number;
  lastLogin?: Date;
}

export interface IReputationDTO {
  id?: string;
  userId: string;
  positive: number;
  negative: number;
  total: number;
}

export interface IFeedbackDTO {
  id?: string;
  comment: string;
  rating: number;
  authorId: string;
  authorName: string;
  authorPhotoLink?: string;
  recipientId: string;
  conversationId?: string;
  requestId?: string;
  isAnonymous?: boolean;
  status?: 'active' | 'hidden' | 'reported';
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IRequestDTO {
  id?: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
  requesterId: string;
  requesterName: string;
  requesterPhotoLink?: string;
  helperId: string;
  helperName: string;
  helperPhotoLink?: string;
  latitude?: number;
  longitude?: number;
  locationAddress?: string;
  createdAt?: Date;
  updatedAt?: Date;
  acceptedAt?: Date;
  completedAt?: Date;
  rejectedAt?: Date;
}

export interface IConversationDTO {
  id?: string;
  requestId: string;
  user1Id: string;
  user1Name: string;
  user1PhotoLink?: string;
  user2Id: string;
  user2Name: string;
  user2PhotoLink?: string;
  status: 'active' | 'archived' | 'blocked';
  lastMessageAt?: Date;
  unreadCount?: number;
  metadata?: any;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IMessageDTO {
  id?: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderPhotoLink?: string;
  type: 'text' | 'image' | 'location' | 'system';
  content: string;
  imageUrl?: string;
  latitude?: number;
  longitude?: number;
  isRead: boolean;
  readAt?: Date;
  metadata?: any;
  createdAt?: Date;
  updatedAt?: Date;
}