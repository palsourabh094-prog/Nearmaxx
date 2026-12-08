import type { Area, Category, Schedule } from './types';

export const categories = [
  {
    id: 'home-repair',
    name: 'Home Repair',
    intro: 'Expert fixes for the place you call home.',
    skills: [
      'Electrician',
      'Plumber',
      'Carpenter',
      'AC Technician',
      'Appliance Repair',
    ],
    examples: 'Electricians · Plumbers · AC repair',
    color: 'orange',
  },
  {
    id: 'beauty-grooming',
    name: 'Beauty & Grooming',
    intro: 'Make time for a little everyday care.',
    skills: [
      'Hairstylist',
      'Barber',
      'Beautician',
      'Makeup Artist',
      'Grooming Specialist',
    ],
    examples: 'Hairstylists · Makeup artists · Barbers',
    color: 'pink',
  },
  {
    id: 'fitness',
    name: 'Fitness',
    intro: 'Train your way with personal guidance.',
    skills: [
      'Personal Trainer',
      'Yoga Instructor',
      'Fitness Coach',
      'Strength Trainer',
    ],
    examples: 'Personal trainers · Yoga · Strength',
    color: 'green',
  },
] as const satisfies readonly {
  id: Category;
  name: string;
  intro: string;
  skills: readonly string[];
  examples: string;
  color: string;
}[];

export const areas: Area[] = [
  { label: 'Indiranagar', lat: 12.9784, lng: 77.6408 },
  { label: 'Domlur', lat: 12.9619, lng: 77.6382 },
  { label: 'Koramangala', lat: 12.9352, lng: 77.6245 },
  { label: 'Ulsoor', lat: 12.9827, lng: 77.6244 },
  { label: 'HSR Layout', lat: 12.9116, lng: 77.6389 },
  { label: 'Jayanagar', lat: 12.9279, lng: 77.5833 },
  { label: 'Whitefield', lat: 12.9698, lng: 77.75 },
  { label: 'JP Nagar', lat: 12.9063, lng: 77.5857 },
  { label: 'Marathahalli', lat: 12.9569, lng: 77.7011 },
  { label: 'MG Road', lat: 12.9756, lng: 77.6069 },
];
export const defaultSchedule: Schedule = {
  days: [1, 2, 3, 4, 5, 6, 0],
  start: '09:00',
  end: '18:00',
  blocked: [],
  immediate: true,
};
export const statusNames = [
  'Pending',
  'Accepted',
  'Scheduled',
  'In Progress',
  'Completed',
  'Cancelled',
] as const;
export const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const portfolioImages = [
  '/images/home-repair.webp',
  '/images/beauty-grooming.webp',
  '/images/fitness.webp',
];
export const suggestions = [
  'Electrician',
  'Personal trainer',
  'Hairstylist',
  'AC repair',
  'Plumber',
  'Yoga instructor',
  'Makeup artist',
];
export const categoryName = (id: string) =>
  categories.find((category) => category.id === id)?.name ?? id;
