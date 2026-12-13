export type LanguageCode = 'en' | 'hi' | 'kn';

export type ActiveMode = 'pregnancy' | 'menstrual';

export interface UserProfile {
  id: string;
  displayName: string;
  isDemoProfile: boolean;
  activeMode: ActiveMode;
  language: LanguageCode;
  lastSyncedAt: string;
}

export type BloodGroup =
  | ''
  | 'A+'
  | 'A-'
  | 'B+'
  | 'B-'
  | 'AB+'
  | 'AB-'
  | 'O+'
  | 'O-';

export interface PregnancyProfile {
  id: string;
  fullName: string;
  dateOfBirth: string;
  lmpDate: string;
  bloodGroup?: BloodGroup;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
  clinicianDueDate?: string;
  additionalNotes?: string;
  isDemoData: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MedicineFrequency =
  | 'once_daily'
  | 'twice_daily'
  | 'three_times_daily'
  | 'as_needed'
  | 'custom';

export type MedicineStatus = 'active' | 'discontinued';

export type DoseActionStatus = 'taken' | 'skipped' | 'missed';

export interface PrescribedMedicine {
  id: string;
  medicineName: string;
  dosageInstructions: string;
  frequency: MedicineFrequency;
  reminderTimes: string[];
  startDate: string;
  endDate?: string;
  prescribingClinician?: string;
  prescriptionNotes?: string;
  status: MedicineStatus;
  discontinuedAt?: string;
  isUserRecordedPrescription: true;
  createdAt: string;
  updatedAt: string;
}

export interface MedicineDoseLog {
  id: string;
  medicineId: string;
  medicineNameSnapshot: string;
  dosageSnapshot: string;
  scheduledDate: string;
  scheduledTime: string;
  action: DoseActionStatus;
  recordedAt: string;
  notes?: string;
}

export type AppointmentType =
  | 'routine_anc'
  | 'ultrasound_scan'
  | 'lab_visit'
  | 'consultation'
  | 'follow_up'
  | 'other';

export type AppointmentStatus = 'upcoming' | 'completed' | 'cancelled';

export interface DoctorQuestion {
  id: string;
  appointmentId: string;
  questionText: string;
  discussed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ConsultationNotes {
  summary: string;
  clinicianObservations: string;
  recommendations: string;
  followUpInstructions: string;
  nextAppointmentDate?: string;
  isUserEnteredNote: true;
  updatedAt: string;
}

export interface DoctorAppointment {
  id: string;
  title: string;
  clinicianName: string;
  clinicName: string;
  appointmentDate: string;
  appointmentTime: string;
  location: string;
  appointmentType: AppointmentType;
  contactInfo?: string;
  personalNotes?: string;
  status: AppointmentStatus;
  consultationNotes?: ConsultationNotes | null;
  isUserEnteredRecord: true;
  createdAt: string;
  updatedAt: string;
}

export interface PregnancySummary {
  id: string;
  currentWeek: number;
  trimester: 1 | 2 | 3;
  estimatedDueDate: string;
  daysRemaining: number;
  lastCheckupDate: string;
  nextVisitDate: string;
  dailyWaterGlasses: number;
  targetWaterGlasses: number;
  moodNote: string;
  milestoneNote: string;
}

export type CheckInMood =
  | 'happy'
  | 'calm'
  | 'anxious'
  | 'sad'
  | 'irritated'
  | 'other';

export type CheckInEnergyLevel = 'very_low' | 'low' | 'moderate' | 'high';

export type CheckInSleepQuality = 'poor' | 'fair' | 'good' | 'very_good';

export type CheckInSymptom =
  | 'nausea'
  | 'fatigue'
  | 'headache'
  | 'back_discomfort'
  | 'heartburn'
  | 'swelling'
  | 'other'
  | 'none';

export interface WeeklyCheckIn {
  id: string;
  pregnancyProfileId: string;
  checkInDate: string;
  pregnancyWeek: number;
  mood: CheckInMood;
  energyLevel: CheckInEnergyLevel;
  sleepQuality: CheckInSleepQuality;
  symptoms: CheckInSymptom[];
  symptomDescription: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface MenstrualSummary {
  id: string;
  cycleDay: number;
  averageCycleLength: number;
  averagePeriodLength: number;
  lastPeriodStart: string;
  estimatedNextStart: string;
  currentPhase: 'Menstrual' | 'Follicular' | 'Ovulatory' | 'Luteal';
  recentSymptoms: string[];
  flowIntensity: 'Light' | 'Moderate' | 'Heavy' | 'None';
}

export interface HealthReminder {
  id: string;
  title: string;
  category: 'pregnancy' | 'menstrual' | 'wellness';
  dueDateLabel: string;
  timeLabel: string;
  completed: boolean;
  notes?: string;
}

export interface HealthRecordItem {
  id: string;
  title: string;
  category: 'Checkup Note' | 'Personal Log' | 'Wellness Summary' | 'Measurement';
  date: string;
  summary: string;
  isDemoData: boolean;
  tags: string[];
}

export interface AssistantMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  topic?: string;
}

export interface SaheliDatabaseState {
  profile: UserProfile;
  pregnancy: PregnancySummary;
  pregnancyProfile: PregnancyProfile | null;
  menstrual: MenstrualSummary;
  reminders: HealthReminder[];
  records: HealthRecordItem[];
}

export interface SaheliBackupBundle {
  format: 'saheli-encrypted-backup';
  backupVersion: 1;
  exportedAtIso: string;
  recordCounts: {
    hasPregnancyProfile: boolean;
    weeklyCheckIns: number;
    prescribedMedicines: number;
    medicineDoseLogs: number;
    appointments: number;
    doctorQuestions: number;
    healthRecords: number;
  };
  data: {
    saheliState: SaheliDatabaseState;
    weeklyCheckIns: WeeklyCheckIn[];
    prescribedMedicines: PrescribedMedicine[];
    medicineDoseLogs: MedicineDoseLog[];
    appointments: DoctorAppointment[];
    doctorQuestions: DoctorQuestion[];
  };
}

export interface BackupImportPreview {
  bundle: SaheliBackupBundle;
  profileName: string | null;
}

