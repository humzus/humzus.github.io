/**
 * projects.js — the projects shown in the file explorer.
 * Add a project by adding an object.
 *
 * images: the first one is the thumbnail and the photo shown first; with
 * more than one, the project view shows a row of thumbnails to switch.
 * Images go in assets/images/projects/. Links with an empty url are hidden.
 */
const COURSE = 'SITE 1101';
const COURSE_NAME = 'SITE 1101 (Principles of Information Systems)';
const TEAM = 'Team 36';

export const projects = [
  {
    id: 'logic-gates',
    folder: 'Logic Gates',
    title: 'Project 1: Logic Gates',
    course: COURSE,
    team: TEAM,
    summary: 'AND, NOT, OR and XOR gates built from NPN transistors on a breadboard.',
    description: [
      'We built four logic gates, AND, NOT, OR and XOR, out of combinations of NPN transistors on a breadboard.',
      `A team project for ${COURSE_NAME}, done as ${TEAM}.`,
    ],
    tools: ['Breadboard', 'NPN transistors', 'Jumper wires'],
    images: [
      { src: 'assets/images/projects/logic-gates-1.jpg', alt: 'Team 36 at a lab bench, wiring the breadboard' },
      { src: 'assets/images/projects/logic-gates-2.jpg', alt: 'Close-up of the breadboard while wiring a gate' },
    ],
    links: [],
  },
  {
    id: 'hour-of-ai',
    folder: 'Hour of AI',
    title: 'Project 2: Hour of AI',
    course: COURSE,
    team: TEAM,
    summary: 'An Hour of AI class we taught at a village school in Lankaran.',
    description: [
      'We went to the school named after Rashid Dadashov in Sütəmurdov village, Lankaran, and taught the students an Hour of AI class on the Microsoft MakeCode platform.',
      'Everyone who finished the class got a certificate of completion.',
      `A team project for ${COURSE_NAME}, done as ${TEAM}.`,
    ],
    tools: ['Microsoft MakeCode'],
    images: [
      { src: 'assets/images/projects/hour-of-ai-class.jpg', alt: 'Selfie with the class, the students holding up their certificates' },
      { src: 'assets/images/projects/hour-of-ai-school.jpg', alt: 'Team 36 outside the school, next to its sign' },
    ],
    links: [],
  },
  {
    id: 'robotics',
    folder: 'Robotics',
    title: 'Project 3: Robotics',
    course: COURSE,
    team: TEAM,
    summary: 'A LEGO EV3 robot that follows a path, programmed in JavaScript.',
    description: [
      'We had a LEGO EV3 robot that had to follow a path, a rectangle of black tape on the floor, using code we wrote in JavaScript.',
      `A team project for ${COURSE_NAME}, done as ${TEAM}.`,
    ],
    tools: ['LEGO EV3', 'JavaScript'],
    images: [{ src: 'assets/images/projects/robotics-ev3.jpg', alt: 'The EV3 robot on its black tape path' }],
    links: [],
  },
];
