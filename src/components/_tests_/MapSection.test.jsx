import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ToastProvider } from '../../context/ToastContext';
import CampusProvider from '../../context/CampusProvider';
import MapSection from '../MapSection';

// 3 small fake spots, so the test does not need the real JSON file
const FAKE_SPOTS = [
  {
    id: 'spot-1',
    rank: 1,
    mappingNo: 1,
    name: 'Robotics Lab',
    block: 'Tesla Block',
    category: 'academic',
    location: 'Ground Floor',
    description: 'A lab where students build robots and test ideas.',
    emoji: '🤖',
    facilities: ['Wi-Fi'],
  },
  {
    id: 'spot-2',
    rank: 2,
    mappingNo: 2,
    name: 'Food Court',
    block: 'Square One',
    category: 'social',
    location: 'Central Plaza',
    description: 'Students meet here for snacks and cold drinks.',
    emoji: '🍕',
    facilities: ['Seating'],
  },
  {
    id: 'spot-3',
    rank: 3,
    mappingNo: 3,
    name: 'Dispensary',
    block: 'Le Corbusier Block',
    category: 'admin',
    location: 'North Gate',
    description: 'First aid and basic medical help for students.',
    emoji: '🏥',
    facilities: ['First Aid'],
  },
];

describe('MapSection', () => {
  beforeEach(() => {
    localStorage.clear();
    // fake fetch: the provider asks for the spots JSON, we give it FAKE_SPOTS
    global.fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(FAKE_SPOTS) }));
  });

  it('shows only the spots of the category tab that was clicked', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter>
        <ToastProvider>
          <CampusProvider>
            <MapSection searchQuery="" />
          </CampusProvider>
        </ToastProvider>
      </MemoryRouter>
    );

    // all 3 spot cards are shown first (card titles are h3 headings)
    expect(await screen.findByRole('heading', { name: 'Robotics Lab', level: 3 })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Food Court', level: 3 })).toBeInTheDocument();
    expect(screen.getByText('3 places found')).toBeInTheDocument();

    // click the "Student Hangouts" tab
    await user.click(screen.getByRole('button', { name: /Student Hangouts/ }));

    // only the social spot is left
    expect(screen.getByRole('heading', { name: 'Food Court', level: 3 })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Robotics Lab', level: 3 })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Dispensary', level: 3 })).not.toBeInTheDocument();
    expect(screen.getByText('1 place found')).toBeInTheDocument();
  });
});
