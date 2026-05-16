import { describe, it, expect } from 'vitest';
import { mapServiceRow } from '../services/mappers';

describe('Mappers', () => {
  it('should map service row correctly', () => {
    const raw = {
      id: '123',
      business_id: '456',
      name: 'Test Service',
      duration_minutes: 60,
      price: '150.00'
    };

    const mapped = mapServiceRow(raw);

    expect(mapped).toEqual({
      id: '123',
      businessId: '456',
      name: 'Test Service',
      durationMinutes: 60,
      price: 150
    });
    
    expect(typeof mapped.price).toBe('number');
  });
});
