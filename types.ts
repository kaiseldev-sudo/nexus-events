export interface Attendee {
  name: string;
  email: string;
  timestamp: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  onboardingCompleted?: boolean;
  preferences?: string[];
  role?: 'organizer' | 'attendee';
}

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  time: string;
  duration: string;
  location: string;
  category: EventCategory;
  imageUrl: string;
  organizer: string;
  price: number;
  attendees: number;
  tags: string[];
  attendeesList?: Attendee[];
  registrationDeadline: string;
  capacity: number;
  status: 'active' | 'cancelled' | 'draft' | 'archived';
}

export enum EventCategory {
  TECH = 'Technology',
  MUSIC = 'Music',
  ART = 'Art & Culture',
  BUSINESS = 'Business',
  SOCIAL = 'Social',
  GAMING = 'Gaming'
}

export interface AIPromptRequest {
  title: string;
  date: string;
  location: string;
  category: string;
  vibe: string;
}