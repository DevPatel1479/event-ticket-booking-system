import { z } from 'zod';

export const createEventSchema = z.object({
  eventCode: z
    .string({ required_error: 'Event code is required' })
    .trim()
    .min(1, 'Event code is required'),
  name: z
    .string({ required_error: 'Event name is required' })
    .trim()
    .min(1, 'Event name is required'),
  venue: z
    .string({ required_error: 'Venue is required' })
    .trim()
    .min(1, 'Venue is required'),
  category: z
    .string({ required_error: 'Category is required' })
    .trim()
    .min(1, 'Category is required'),
  dateTime: z.coerce.date({
    required_error: 'A valid event date and time is required',
    invalid_type_error: 'A valid event date and time is required',
  }),
  ticketPrice: z
    .number({ required_error: 'Ticket price is required' })
    .finite('Ticket price must be a non-negative number')
    .min(0, 'Ticket price must be a non-negative number'),
  seatsAvailable: z
    .number({ required_error: 'Seats available is required' })
    .int('Seats available must be a non-negative whole number')
    .min(0, 'Seats available must be a non-negative whole number'),
});
