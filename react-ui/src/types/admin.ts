export interface AdminActivity {
  id: string;
  adminId: string;
  adminEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details: Record<string, any>;
  timestamp: string;
}

export interface ReportReviewRequest {
  action: 'accept' | 'reject';
  notes?: string;
}

export interface UserStatusUpdateRequest {
  status: 'active' | 'disabled';
  reason?: string;
}

export interface ContentDeleteRequest {
  reason?: string;
}