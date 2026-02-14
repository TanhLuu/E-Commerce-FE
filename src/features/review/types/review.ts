export interface ReviewResponse {
  id: string;
  customerName: string;
  rating: number;
  comment?: string | null;
  adminReply?: string | null;
  createdAt: string;
  repliedAt?: string | null;
}

