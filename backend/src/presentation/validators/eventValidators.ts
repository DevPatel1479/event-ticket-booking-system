import { z } from 'zod';

const emptyStringToUndefined = (value: unknown) =>
  typeof value === 'string' && value.trim() === '' ? undefined : value;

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

export const searchEventsQuerySchema = z.object({
  name: z.preprocess(emptyStringToUndefined, z.string().trim().optional()),
  venue: z.preprocess(emptyStringToUndefined, z.string().trim().optional()),
  category: z.preprocess(emptyStringToUndefined, z.string().trim().optional()),
  startDate: z.preprocess(
    emptyStringToUndefined,
    z.coerce.date({ invalid_type_error: 'Invalid startDate' }).optional()
  ),
  endDate: z.preprocess(
    emptyStringToUndefined,
    z.coerce.date({ invalid_type_error: 'Invalid endDate' }).optional()
  ),
  minPrice: z.preprocess(
    emptyStringToUndefined,
    z.coerce.number({ invalid_type_error: 'Invalid minPrice' }).min(0).optional()
  ),
  maxPrice: z.preprocess(
    emptyStringToUndefined,
    z.coerce.number({ invalid_type_error: 'Invalid maxPrice' }).min(0).optional()
  ),
});

export const eventIdParamSchema = z.object({
  id: z.string().uuid('Invalid event ID format'),
});

export const updateEventSchema = createEventSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  });

export const addSeatsSchema = z.object({
  seats: z
    .number({ required_error: 'Seats must be a whole number of at least 1' })
    .int('Seats must be a whole number of at least 1')
    .min(1, 'Seats must be a whole number of at least 1'),
});
