export type SpaceCategory =
  | 'wood_metal'
  | 'digital_fab'
  | 'photo_finish'
  | 'critique_studio';

export type BookingStatus =
  | 'submitted'
  | 'ta_reviewed'
  | 'approved'
  | 'in_use'
  | 'completed'
  | 'rejected'
  | 'cancelled';

export interface EquipmentItem {
  id: string;
  name: string;
  spec: string;
  quantity: number;
  requiresCert: boolean;
}

export interface Space {
  id: string;
  code: string;
  name: string;
  building: string;
  floor: string;
  category: SpaceCategory;
  categoryLabel: string;
  capacity: number;
  areaSqm: number;
  requiresCert: boolean;
  certName?: string;
  supervisor: string;
  openHours: string;
  description: string;
  imageUrl?: string;
  blueprintType?: 'metal_workshop' | 'collab_studio';
  equipment: EquipmentItem[];
  safetyNotes: string[];
}

export interface ApprovalStep {
  stage: 'submit' | 'ta_review' | 'office_approval' | 'access_ready';
  label: string;
  status: 'completed' | 'current' | 'upcoming' | 'rejected';
  timestamp?: string;
  reviewer?: string;
  note?: string;
}

export interface Booking {
  id: string;
  spaceId: string;
  applicantName: string;
  studentId: string;
  applicantEmail: string;
  isOwnBooking: boolean;
  date: string; // YYYY-MM-DD
  startHour: number; // e.g., 9, 13.5 for 13:30
  endHour: number;
  attendees: number;
  purposeCategory: string;
  courseOrProject: string;
  advisor: string;
  selectedEquipment: string[];
  notes: string;
  status: BookingStatus;
  createdAt: string;
  updatedAt: string;
  accessCode?: string;
  returnCondition?: string;
  approvalSteps: ApprovalStep[];
  isMaintenanceBlock?: boolean;
}

export type ActiveView = 'spaces' | 'availability' | 'approvals' | 'my_bookings';

export interface UserProfile {
  name: string;
  studentId: string;
  email: string;
  grade: string;
  certifiedWorkshops: string[];
}
