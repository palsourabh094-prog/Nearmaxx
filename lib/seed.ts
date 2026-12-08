import { areas, categories, defaultSchedule } from './catalog';
import { dateKey } from './logic';
import type {
  Booking,
  Customer,
  DemoState,
  Professional,
  Review,
} from './types';

type SeedPerson = [
  name: string,
  skill: number,
  area: number,
  years: number,
  focus: string,
];
const people: SeedPerson[] = [
  [
    'Arjun Mehta',
    0,
    0,
    9,
    'I explain what needs fixing and what can wait, so you can make the call before work starts.',
  ],
  [
    'Neha Kulkarni',
    0,
    0,
    7,
    'I specialise in safer electrical setups for older Bengaluru apartments and work-from-home spaces.',
  ],
  [
    'Ramesh Gowda',
    1,
    1,
    18,
    'I trace pressure and drainage problems to their source and talk you through the fix.',
  ],
  [
    'Lakshmi Rao',
    2,
    2,
    12,
    'I restore well-loved furniture and make everyday storage work in compact homes.',
  ],
  [
    'Imran Khan',
    3,
    3,
    8,
    'I focus on preventive AC care for renters and small offices.',
  ],
  [
    'Venkat Reddy',
    4,
    5,
    21,
    'I repair washing machines and kitchen appliances, with clear parts and labour estimates.',
  ],
  [
    'Shobha Shetty',
    1,
    6,
    15,
    'I help apartment residents tackle leaks before they damage floors and cabinets.',
  ],
  [
    'Vikram Das',
    0,
    1,
    6,
    'I install lights, fans and practical charging points for growing households.',
  ],
  [
    'Prakash Naik',
    0,
    3,
    17,
    'I run thorough fault checks for circuits that trip repeatedly.',
  ],
  [
    'Divya Menon',
    4,
    4,
    8,
    'I diagnose appliance faults and show customers how to keep their machines running smoothly.',
  ],
  [
    'Kiran Patel',
    3,
    8,
    5,
    'I maintain split ACs and plan quick callouts for homes near the Outer Ring Road.',
  ],
  [
    'Suresh Babu',
    2,
    7,
    24,
    'I make cabinet hinges, doors and drawers feel like new again.',
  ],
  [
    'Priya Nair',
    0,
    0,
    8,
    'I specialise in textured cuts and styles that are easy to maintain at home.',
  ],
  [
    'Farhan Ali',
    1,
    1,
    6,
    'I blend traditional hot-towel grooming with precise modern fades.',
  ],
  [
    'Anjali Varma',
    2,
    2,
    11,
    'I build gentle, practical routines for clients with sensitive skin.',
  ],
  [
    'Rohan Fernandes',
    1,
    3,
    5,
    'I work with curls and longer men’s styles with an emphasis on effortless upkeep.',
  ],
  [
    'Sana Mirza',
    3,
    4,
    7,
    'I create camera-ready looks for engagements, portraits and small ceremonies.',
  ],
  [
    'Mathew George',
    4,
    5,
    20,
    'I bring a calm, traditional grooming service to clients who prefer an appointment at home.',
  ],
  [
    'Kabir Sethi',
    0,
    6,
    8,
    'I build everyday looks around individual face shapes and routines.',
  ],
  [
    'Meera Suresh',
    3,
    7,
    10,
    'I design long-wearing event looks with an eye for Bengaluru weather and natural light.',
  ],
  [
    'Dinesh Pai',
    1,
    8,
    16,
    'I specialise in careful scissor cuts and classic beard shaping.',
  ],
  [
    'Vidya Hegde',
    2,
    9,
    13,
    'I offer reliable, time-conscious beauty appointments for busy professionals.',
  ],
  [
    'Aditya Shah',
    0,
    3,
    5,
    'I work with creative colour and style changes, starting with a practical maintenance plan.',
  ],
  [
    'Nandini Iyer',
    4,
    4,
    14,
    'I provide unhurried at-home grooming and wellness appointments.',
  ],
  [
    'Rahul Sharma',
    0,
    1,
    8,
    'I help busy professionals build strength with simple, sustainable routines.',
  ],
  [
    'Aditi Desai',
    0,
    0,
    7,
    'I coach first-time lifters and people getting back into training after a break.',
  ],
  [
    'Manish Kapoor',
    3,
    2,
    12,
    'I teach progressive strength work with a focus on movement quality.',
  ],
  [
    'Tanvi Kulkarni',
    2,
    3,
    6,
    'I plan energetic small-group sessions around real schedules.',
  ],
  [
    'Dev Malhotra',
    0,
    4,
    4,
    'I help beginners gain confidence in the gym at their own pace.',
  ],
  [
    'Asha Kumar',
    1,
    5,
    16,
    'My yoga classes focus on flexibility, breath and steady, adaptable movement.',
  ],
  [
    'Ishita Joshi',
    1,
    6,
    9,
    'I teach accessible yoga for desk workers and people with tight hips or shoulders.',
  ],
  [
    'Arvind Pillai',
    2,
    7,
    11,
    'I build outdoor conditioning plans and mix in mobility for weekend athletes.',
  ],
  [
    'Leena Thomas',
    1,
    8,
    13,
    'I offer individual, calming yoga sessions with clear verbal guidance.',
  ],
  [
    'Satish Raju',
    3,
    9,
    18,
    'I help masters athletes and older beginners build a consistent strength practice.',
  ],
  [
    'Kavya Bhat',
    1,
    1,
    6,
    'I teach beginner-friendly flows in homes and neighbourhood studios.',
  ],
  [
    'Nikhil Saxena',
    3,
    4,
    10,
    'I coach technique for barbell lifts and build weekly plans around available equipment.',
  ],
];

const offerings: Record<string, [string, number, number, string][]> = {
  Electrician: [
    [
      'Electrical safety check',
      499,
      60,
      'A room-by-room check of outlets and common electrical faults.',
    ],
    [
      'Fan or light installation',
      699,
      60,
      'Installation of a customer-supplied ceiling fan or fixture.',
    ],
    [
      'Home wiring diagnosis',
      1000,
      90,
      'Investigate recurring faults or overloads and agree the next steps.',
    ],
  ],
  Plumber: [
    ['Leak diagnosis', 449, 45, 'Assess a dripping fitting or visible leak.'],
    [
      'Tap and fixture installation',
      749,
      60,
      'Install or replace a supplied sink fixture.',
    ],
  ],
  Carpenter: [
    ['Furniture repair', 649, 60, 'Repair a loose hinge, drawer or frame.'],
    [
      'Cabinet installation',
      1499,
      120,
      'Fit a supplied shelf or cabinet safely.',
    ],
  ],
  'AC Technician': [
    [
      'AC repair visit',
      549,
      60,
      'Inspect weak cooling, noise or drainage issues.',
    ],
    [
      'AC deep service',
      1199,
      90,
      'Clean filters and units and check cooling performance.',
    ],
  ],
  'Appliance Repair': [
    [
      'Appliance diagnostics',
      499,
      60,
      'Diagnose faults in one household appliance.',
    ],
    [
      'Washing machine service',
      899,
      90,
      'Inspect and service one washing machine.',
    ],
  ],
  Hairstylist: [
    ['Signature haircut', 699, 60, 'Consultation, cut and everyday styling.'],
    [
      'Hair and scalp consultation',
      899,
      60,
      'Discuss texture, scalp care and a manageable routine.',
    ],
  ],
  Barber: [
    ['Classic haircut', 449, 45, 'A cut shaped to your preferences.'],
    ['Cut and beard grooming', 699, 60, 'Haircut, trim and beard shaping.'],
  ],
  Beautician: [
    ['Everyday facial', 899, 60, 'A personalised facial routine.'],
    ['Full grooming visit', 1299, 90, 'A tailored grooming session.'],
  ],
  'Makeup Artist': [
    ['Event makeup', 1699, 90, 'Event makeup with a look consultation.'],
    ['Makeup trial', 999, 60, 'Trial a look ahead of your event.'],
  ],
  'Grooming Specialist': [
    ['Grooming consultation', 599, 45, 'Plan an at-home grooming routine.'],
    [
      'Complete grooming service',
      949,
      60,
      'A complete personal grooming appointment.',
    ],
  ],
  'Personal Trainer': [
    [
      'Fitness assessment',
      699,
      60,
      'Set goals and assess movement and training experience.',
    ],
    [
      'Personal training session',
      999,
      60,
      'One-on-one training suited to your goals.',
    ],
  ],
  'Yoga Instructor': [
    [
      'Private yoga class',
      699,
      60,
      'A class adapted to your experience and mobility.',
    ],
    [
      'Mobility and breathwork',
      499,
      45,
      'A guided practice for mobility and breathing.',
    ],
  ],
  'Fitness Coach': [
    ['Conditioning session', 749, 60, 'A guided conditioning workout.'],
    [
      'Fitness plan consultation',
      999,
      60,
      'A weekly plan based on your equipment and schedule.',
    ],
  ],
  'Strength Trainer': [
    [
      'Strength assessment',
      799,
      60,
      'Review lifting technique and setting goals.',
    ],
    [
      'Guided strength session',
      1099,
      60,
      'Work through a tailored strength session.',
    ],
  ],
};
const customerRows: [string, string, number][] = [
  ['Ananya Rao', 'ananya@example.test', 0],
  ['Riya Sen', 'riya@example.test', 1],
  ['Ishaan Bose', 'ishaan@example.test', 2],
  ['Zoya Khan', 'zoya@example.test', 3],
  ['Arun Nair', 'arun@example.test', 4],
  ['Maya Iyer', 'maya@example.test', 5],
];
const feedback = [
  'Arrived at the agreed time and explained everything clearly.',
  'Booking was easy and the appointment felt well organised.',
  'I appreciated having a clear price before confirming.',
  'Answered my questions and left me with practical advice.',
  'Good communication from the first message through the visit.',
  'The service was thorough and the timing worked well for me.',
  'A smooth experience. The instructions beforehand were helpful.',
  'The appointment started a little late, but the work was handled carefully.',
];
export function createSeed(): DemoState {
  const professionals: Professional[] = people.map(
    ([name, skillIndex, areaIndex, experience, bio], i) => {
      const category = categories[Math.floor(i / 12)];
      const occupation = category.skills[skillIndex];
      const area = areas[areaIndex];
      const id = `pro-${i + 1}`;
      const services = offerings[occupation].map(
        ([title, price, duration, description], j) => ({
          id: `${id}-s${j + 1}`,
          name: title,
          price: price + (i === 0 ? 0 : (i % 5) * 50),
          duration,
          enabled: true,
          description,
        }),
      );
      return {
        id,
        name,
        occupation,
        category: category.id,
        area: area.label,
        radius: 5 + (i % 4) * 2,
        lat: area.lat + 0.0035 + (i % 5) * 0.0009,
        lng: area.lng - 0.0041 - (i % 3) * 0.0012,
        image: `/images/${id}.webp`,
        bio,
        skills: [occupation, ...services.map((service) => service.name)],
        experience,
        verification: [5, 16, 27, 34].includes(i) ? 'pending' : 'verified',
        phoneVerified: i !== 27,
        qualificationVerified: i % 4 !== 3 && ![5, 16, 27, 34].includes(i),
        qualifications: [
          category.id === 'home-repair'
            ? `Vocational training · ${occupation}`
            : `Professional certificate · ${occupation}`,
        ],
        portfolio: [`/images/${category.id}.webp`],
        responseMinutes: 12 + ((i * 7) % 75),
        services,
        schedule: {
          ...defaultSchedule,
          days:
            i < 2
              ? defaultSchedule.days
              : defaultSchedule.days.filter((day) => day !== i % 7),
          start: i % 3 === 1 ? '10:00' : '09:00',
          end: i % 3 === 2 ? '17:00' : '18:00',
          immediate: i % 3 !== 2,
        },
        published: true,
      };
    },
  );
  const customers: Customer[] = customerRows.map(([name, email, i]) => ({
    id: `customer-${i + 1}`,
    name,
    email,
    area: areas[i].label,
    addresses: [`24, Demo Residency, ${areas[i].label}, Bengaluru`],
    preferences: ['home-repair'],
    saved: i === 0 ? ['pro-13'] : [],
    viewed: [],
  }));
  const bookings: Booking[] = [];
  const reviews: Review[] = [];
  function add(
    pro: Professional,
    customer: Customer,
    status: Booking['status'],
    offset: number,
    index: number,
  ): Booking {
    const service = pro.services[index % pro.services.length];
    const date = dateKey(offset);
    const at = date + 'T10:00:00+05:30';
    const row: Booking = {
      id: `NM-D${String(bookings.length + 1).padStart(4, '0')}`,
      professionalId: pro.id,
      customerId: customer.id,
      category: pro.category,
      serviceId: service.id,
      serviceName: service.name,
      price: service.price,
      duration: service.duration,
      commission: 10,
      date,
      time: index % 2 ? '15:00' : '11:00',
      address: customer.addresses[0],
      notes: 'Please message before arriving.',
      payment: 'Demo UPI',
      status,
      immediate: false,
      createdAt: dateKey(offset - 2) + 'T11:30:00+05:30',
      completedAt: status === 'Completed' ? at : undefined,
      history: [
        { status: 'Pending', at: dateKey(offset - 2) + 'T11:30:00+05:30' },
        { status, at },
      ],
    };
    bookings.push(row);
    return row;
  }
  professionals.forEach((pro, i) => {
    for (let j = 0; j < 2 + (i % 4); j++) {
      const customer = customers[(i + j) % customers.length];
      const row = add(
        pro,
        customer,
        'Completed',
        -(2 + ((i * 3 + j * 5) % 27)),
        j,
      );
      reviews.push({
        id: `rev-${row.id}`,
        bookingId: row.id,
        professionalId: pro.id,
        customerId: customer.id,
        rating: (i + j) % 8 === 7 ? 3 : (i + j) % 4 === 2 ? 4 : 5,
        comment: feedback[(i * 3 + j) % feedback.length],
        at: row.completedAt!,
      });
    }
  });
  const appointment = add(professionals[0], customers[1], 'Scheduled', 3, 0);
  add(professionals[12], customers[0], 'Scheduled', 4, 0);
  const pending = add(professionals[0], customers[2], 'Pending', 6, 0);
  add(professionals[26], customers[2], 'Cancelled', -3, 0);
  return {
    role: 'customer',
    customerId: customers[0].id,
    professionalId: professionals[0].id,
    area: areas[0].label,
    compare: [],
    customers,
    professionals,
    bookings: bookings.reverse(),
    reviews: reviews.reverse(),
    conversations: [
      {
        id: 'customer-1:pro-13',
        customerId: 'customer-1',
        professionalId: 'pro-13',
        unreadCustomer: true,
        unreadProfessional: false,
        messages: [
          {
            id: 'seed-message-1',
            sender: 'customer',
            text: 'Hi Priya! Can we talk about a low-maintenance cut during the appointment?',
            at: dateKey(-1) + 'T15:30:00+05:30',
          },
          {
            id: 'seed-message-2',
            sender: 'professional',
            text: 'Absolutely. We can start with a quick consultation about your routine and hair texture.',
            at: dateKey(-1) + 'T15:45:00+05:30',
          },
        ],
      },
    ],
    notices: [
      {
        id: 'seed-notice-1',
        recipient: 'customer-1',
        title: 'New message from Priya Nair',
        detail: 'Your haircut consultation',
        href: '/customer/messages?pro=pro-13',
        at: dateKey(-1) + 'T15:45:00+05:30',
        read: false,
      },
      {
        id: 'seed-notice-2',
        recipient: 'pro-1',
        title: 'Booking request received',
        detail: pending.serviceName,
        href: `/professional/bookings/${pending.id}`,
        at: pending.createdAt,
        read: false,
      },
    ],
    disputes: [
      {
        id: 'DIS-DEMO',
        professionalId: appointment.professionalId,
        customerId: appointment.customerId,
        description:
          'Customer asked for clarification about what materials are included in the visit.',
        bookingId: appointment.id,
        status: 'Open',
        at: pending.createdAt,
      },
    ],
    views: Object.fromEntries(
      professionals.map((pro, index) => [pro.id, 5 + ((index * 7) % 41)]),
    ),
    settings: {
      commission: 10,
      enabledCategories: [...categories.map((category) => category.id)],
      categoryNames: {},
      requestsOpen: true,
    },
  };
}
