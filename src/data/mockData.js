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