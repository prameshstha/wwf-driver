// Mock data for development
export const mockDriver = {
  id: 'driver_123',
  name: 'John Driver',
  email: 'john@delivery.com',
  phone: '+1 (555) 123-4567',
  vehicle: 'Toyota Corolla - ABC 123'
};

export const mockRuns = [
  {
    id: 'run_001',
    date: '2025-01-09',
    status: 'active',
    startTime: null,
    endTime: null,
    totalDeliveries: 5,
    completedDeliveries: 0,
    deliveries: [
      {
        id: 'del_001',
        orderId: 'ORD-2025-001',
        customerName: 'Sarah Johnson',
        address: '123 Oak Street, Downtown',
        fullAddress: '123 Oak Street, Downtown, City, ST 12345',
        latitude: 37.7749,
        longitude: -122.4194,
        phone: '+1 (555) 987-6543',
        status: 'pending',
        notes: 'Ring doorbell twice. Leave at front door if no answer.',
        items: [
          { name: 'Pizza Margherita (Large)', quantity: 1, price: 18.99 },
          { name: 'Garlic Bread', quantity: 2, price: 6.50 }
        ],
        total: 25.49,
        estimatedTime: '20-30 min',
        startTime: null,
        completedTime: null,
        location: null,
        signature: null,
        photos: []
      },
      {
        id: 'del_002',
        orderId: 'ORD-2025-002',
        customerName: 'Mike Chen',
        address: '456 Pine Avenue, Midtown',
        fullAddress: '456 Pine Avenue, Midtown, City, ST 12345',
        latitude: 37.7849,
        longitude: -122.4094,
        phone: '+1 (555) 876-5432',
        status: 'pending',
        notes: 'Apartment 3B. Call when arrived.',
        items: [
          { name: 'Chicken Teriyaki Bowl', quantity: 1, price: 12.99 },
          { name: 'Miso Soup', quantity: 1, price: 3.99 }
        ],
        total: 16.98,
        estimatedTime: '25-35 min',
        startTime: null,
        completedTime: null,
        location: null,
        signature: null,
        photos: []
      },
      {
        id: 'del_003',
        orderId: 'ORD-2025-003',
        customerName: 'Emily Rodriguez',
        address: '789 Elm Street, Uptown',
        fullAddress: '789 Elm Street, Uptown, City, ST 12345',
        latitude: 37.7949,
        longitude: -122.3994,
        phone: '+1 (555) 765-4321',
        status: 'pending',
        notes: 'Business delivery. Ask for Emily at reception.',
        items: [
          { name: 'Caesar Salad', quantity: 3, price: 32.97 },
          { name: 'Iced Coffee', quantity: 3, price: 11.97 }
        ],
        total: 44.94,
        estimatedTime: '15-25 min',
        startTime: null,
        completedTime: null,
        location: null,
        signature: null,
        photos: []
      },
      {
        id: 'del_004',
        orderId: 'ORD-2025-004',
        customerName: 'David Wilson',
        address: '321 Maple Drive, Westside',
        fullAddress: '321 Maple Drive, Westside, City, ST 12345',
        latitude: 37.7649,
        longitude: -122.4294,
        phone: '+1 (555) 654-3210',
        status: 'pending',
        notes: 'Gate code: 1234. House with red door.',
        items: [
          { name: 'BBQ Burger', quantity: 2, price: 31.98 },
          { name: 'Fries', quantity: 2, price: 9.98 }
        ],
        total: 41.96,
        estimatedTime: '30-40 min',
        startTime: null,
        completedTime: null,
        location: null,
        signature: null,
        photos: []
      },
      {
        id: 'del_005',
        orderId: 'ORD-2025-005',
        customerName: 'Lisa Park',
        address: '654 Cedar Lane, Eastside',
        fullAddress: '654 Cedar Lane, Eastside, City, ST 12345',
        latitude: 37.7549,
        longitude: -122.3894,
        phone: '+1 (555) 543-2109',
        status: 'pending',
        notes: 'Please be gentle with the flowers. Birthday surprise!',
        items: [
          { name: 'Birthday Cake (Chocolate)', quantity: 1, price: 45.00 },
          { name: 'Flower Bouquet', quantity: 1, price: 35.00 }
        ],
        total: 80.00,
        estimatedTime: '20-30 min',
        startTime: null,
        completedTime: null,
        location: null,
        signature: null,
        photos: []
      }
    ]
  },
  {
    id: 'run_002',
    date: '2025-01-08',
    status: 'completed',
    startTime: '2025-01-08T09:15:00Z',
    endTime: '2025-01-08T14:30:00Z',
    totalDeliveries: 3,
    completedDeliveries: 3,
    deliveries: [
      {
        id: 'del_006',
        orderId: 'ORD-2025-006',
        customerName: 'Robert Taylor',
        address: '987 Broadway, Center City',
        fullAddress: '987 Broadway, Center City, City, ST 12345',
        latitude: 37.7851,
        longitude: -122.4051,
        phone: '+1 (555) 432-1098',
        status: 'completed',
        notes: 'Office building, 5th floor.',
        items: [
          { name: 'Club Sandwich', quantity: 1, price: 14.99 }
        ],
        total: 14.99,
        estimatedTime: '15-20 min',
        startTime: '2025-01-08T09:30:00Z',
        completedTime: '2025-01-08T10:15:00Z',
        location: { latitude: 37.7851, longitude: -122.4051 },
        signature: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
        photos: ['photo_001.jpg']
      }
    ]
  }
];

export const mapboxConfig = {
  accessToken: 'pk.eyJ1IjoiZGVsaXZlcnktZHJpdmVyIiwiYSI6ImNscXZ4eXptYzBkZmYya3A3ZGVlcmJpdGsifQ.example_token',
  style: 'mapbox://styles/mapbox/streets-v12',
  center: [-122.4194, 37.7749],
  zoom: 12
};