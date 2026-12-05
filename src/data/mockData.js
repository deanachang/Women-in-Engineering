// Sample data used when VITE_SHEETS_API_URL is empty.
// Once your Google Sheet is connected, the real data replaces this.
// The keys here match the column headers in the Content spreadsheet.

export const mockData = {
  activities: [
    {
      id: 'welcome-drinks',
      title: 'Welcome Drinks',
      category: 'Social',
      date: '2026-11-20',
      time: '17:30 – 20:00',
      location: 'Atlas, ground floor',
      description: 'Meet the board and other members over drinks and snacks. Everyone is welcome, first-years especially.',
      image: '',
    },
    {
      id: 'company-visit',
      title: 'Company Visit',
      category: 'Career',
      date: '2026-12-05',
      time: '13:00 – 17:00',
      location: 'Eindhoven',
      description: 'A tour of a local tech company, a talk by their engineers and time to ask questions.',
      image: '',
    },
    {
      id: 'cv-workshop',
      title: 'CV Workshop',
      category: 'Workshop',
      date: '2026-12-12',
      time: '12:30 – 13:30',
      location: 'Flux 1.02',
      description: 'Bring your CV and get feedback from recruiters. Lunch included.',
      image: '',
    },
  ],
  board: [
    { id: 'b1', name: 'Anna de Vries', role: 'Chair', bio: 'Short bio.', photo: '' },
    { id: 'b2', name: 'Deana Chang', role: 'Treasurer', bio: 'Short bio.', photo: '' },
  ],
  partners: [
    // { name: 'Company name', logo: 'https://…/logo.png', url: 'https://…' },
  ],
  albums: [
    { id: 'welcome-drinks', title: 'Welcome Drinks', date: '2026-11-20', location: 'Atlas', intro: 'Our very first drinks of the year! So many new faces, thank you all for coming.', by: 'the WiE board', color: 'lilac', cover: '', share: 'welcome-drinks' },
    { id: 'soldering-workshop', title: 'Soldering Workshop', date: '2026-10-08', location: 'Innovation Space', intro: 'Nobody burned their fingers (almost).', by: 'Deana', color: 'yellow', cover: '', share: '' },
  ],
  photos: [
    { album: 'welcome-drinks', image: 'https://picsum.photos/seed/wie1/800/1000', note: 'The moment we ran out of bitterballen in 10 minutes', by: 'Anna', color: 'yellow' },
    { album: 'welcome-drinks', image: 'https://picsum.photos/seed/wie2/800/800', note: 'Met my future lab partner here!', by: 'Sofia, 1st year EE', color: 'pink' },
    { album: 'welcome-drinks', image: 'https://picsum.photos/seed/wie3/800/600', note: '', by: '', color: '' },
    { album: 'welcome-drinks', image: 'https://picsum.photos/seed/wie4/800/1000', note: 'Board photo, attempt number 7', by: 'Deana', color: 'mint' },
    { album: 'welcome-drinks', image: '', note: 'Around 60 people showed up, way more than we planned for. Next time we order double the snacks and book the bigger room.', by: 'Anna', color: '' },
    { album: 'soldering-workshop', image: '', note: 'Everyone built a small blinking circuit. Big thanks to the volunteers who helped at every table!', by: 'Deana', color: '' },
    { album: 'soldering-workshop', image: 'https://picsum.photos/seed/wie5/800/1000', note: 'First blinking LED of the night', by: 'Lotte', color: 'blue' },
    { album: 'soldering-workshop', image: 'https://picsum.photos/seed/wie6/800/800', note: 'Thank you Innovation Space for hosting us', by: 'the WiE board', color: 'peach' },
  ],
  forms: [
    {
      id: 'welcome-drinks',
      title: 'Welcome Drinks sign-up',
      description: 'Sign up for the welcome drinks.',
      open: true,
      fields: [
        { name: 'Name', type: 'text', required: true },
        { name: 'Email', type: 'email', required: true },
        { name: 'Study programme', type: 'text', required: false },
        { name: 'Dietary requirements', type: 'textarea', required: false },
      ],
    },
  ],
}